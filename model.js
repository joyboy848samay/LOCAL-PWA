export const CATEGORIES=['definition','purpose','mechanism','technical_detail','command','artifact','comparison','sequence','practical_application','misconception','interpretation'];
export const INTERACTIONS=['active_recall','short_answer','command','mcq_single','mcq_multi','fill_blank','sequence','matching','diagram','scenario','artifact'];
const text=(x,max=20000)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const arr=(x)=>Array.isArray(x)&&x.length>0&&x.every(v=>text(v,2000));
export function validateImport(value){
 const errors=[];if(!value||typeof value!=='object'||Array.isArray(value))return{errors:['Top-level JSON must be an object.']};
 if(value.schemaVersion!==1)errors.push('schemaVersion must be 1.');if(!Array.isArray(value.concepts)||!value.concepts.length)errors.push('concepts must be a non-empty array.');if(value.concepts?.length>500)errors.push('An import can contain at most 500 concepts.');const total=(value.concepts||[]).reduce((n,c)=>n+(Array.isArray(c?.cards)?c.cards.length:0),0);if(total>2000)errors.push('An import can contain at most 2,000 cards.');
 (value.concepts??[]).forEach((c,i)=>{const at=`Concept ${i+1}`;if(!c||typeof c!=='object'||Array.isArray(c)){errors.push(`${at} must be an object.`);return;}
  for(const k of ['domain','topic','name','explanation'])if(!text(c[k],k==='explanation'?20000:200))errors.push(`${at}: ${k} must be non-empty text (maximum ${k==='explanation'?20000:200} characters).`);
  if(c.relatedConcepts!==undefined&&(!Array.isArray(c.relatedConcepts)||!c.relatedConcepts.every(x=>text(x,200))))errors.push(`${at}: relatedConcepts must be an array of names.`);
  if(!Array.isArray(c.cards)||!c.cards.length)errors.push(`${at}: cards must be a non-empty array.`);if(c.cards?.length>100)errors.push(`${at}: at most 100 cards are allowed.`);
  (c.cards??[]).forEach((card,j)=>{const label=`${at}, card ${j+1}`;if(!card||typeof card!=='object'||Array.isArray(card)){errors.push(`${label} must be an object.`);return;}
   if(!CATEGORIES.includes(card.category))errors.push(`${label}: unsupported category.`);if(!INTERACTIONS.includes(card.interaction))errors.push(`${label}: unsupported interaction.`);
   if(!text(card.prompt,10000)||!text(card.answer,20000))errors.push(`${label}: prompt and answer must be non-empty text.`);
   if(card.explanation!==undefined&&!text(card.explanation,20000))errors.push(`${label}: explanation must be text.`);
   if(card.code!==undefined&&!text(card.code,20000))errors.push(label+': code must be non-empty text.');if(card.acceptedAnswers!==undefined&&(!Array.isArray(card.acceptedAnswers)||!card.acceptedAnswers.every(x=>text(x,2000))))errors.push(label+': acceptedAnswers must be an array of text.');if(card.options!==undefined&&(!Array.isArray(card.options)||card.options.length<2||!card.options.every(x=>text(x,1000))))errors.push(`${label}: options must contain at least two text choices.`);
   if(['mcq_single','mcq_multi'].includes(card.interaction)){if(!Array.isArray(card.correct)||!card.correct.length||!card.correct.every(x=>card.options?.includes(x)))errors.push(`${label}: correct must name one or more options.`);if(card.interaction==='mcq_single'&&card.correct?.length!==1)errors.push(`${label}: mcq_single needs exactly one correct answer.`);}
   if(card.interaction==='sequence'&&!arr(card.steps))errors.push(`${label}: sequence needs a steps array.`);
   if(card.interaction==='matching'&&(!Array.isArray(card.pairs)||card.pairs.length<2||!card.pairs.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>text(x,1000)))))errors.push(`${label}: matching needs at least two [left, right] pairs.`);
   if(card.interaction==='diagram'&&(!Array.isArray(card.nodes)||card.nodes.length<2||!card.nodes.every(n=>n&&text(n.id,80)&&text(n.label,300))||!Array.isArray(card.edges)||!card.edges.length||!card.edges.every(e=>e&&text(e.from,80)&&text(e.to,80)&&card.nodes?.some(n=>n.id===e.from)&&card.nodes?.some(n=>n.id===e.to))))errors.push(`${label}: diagram needs nodes and valid edges.`);
   if(card.acceptedAnswers!==undefined&&!Array.isArray(card.acceptedAnswers))errors.push(`${label}: acceptedAnswers must be an array.`);
   if(card.recallSeconds!==undefined&&(!Number.isFinite(card.recallSeconds)||card.recallSeconds<5||card.recallSeconds>600))errors.push(`${label}: recallSeconds must be between 5 and 600.`);
  });
 });return{errors};
}
export function normalize(s=''){return String(s).normalize('NFKC').trim().toLowerCase().replace(/[“”]/g,'"').replace(/[’]/g,"'").replace(/\s+/g,' ').replace(/[\s.,;:!?]+$/,'');}
export function cardFingerprint(c,concept){return [concept.domain,concept.topic,concept.name,c.category,c.interaction,c.prompt].map(normalize).join('|');}
export function previewImport(data,existingConcepts,existingCards){const errors=validateImport(data).errors;if(errors.length)return{errors,newCards:[],duplicates:[],conflicts:[],concepts:[]};const index=new Map();for(const card of existingCards){const concept=existingConcepts.find(x=>x.id===card.conceptId);if(concept)index.set(cardFingerprint(card,concept),card);}const seen=new Set(),newCards=[],duplicates=[],conflicts=[],concepts=[];
 for(const raw of data.concepts){let concept=existingConcepts.find(x=>normalize(x.domain)===normalize(raw.domain)&&normalize(x.topic)===normalize(raw.topic)&&normalize(x.name)===normalize(raw.name));concept={...(concept??{}),id:concept?.id??crypto.randomUUID(),domain:raw.domain.trim(),topic:raw.topic.trim(),name:raw.name.trim(),explanation:raw.explanation.trim(),relatedConcepts:raw.relatedConcepts??[],updatedAt:Date.now()};concepts.push(concept);
  for(const card of raw.cards){const incoming={...card,id:crypto.randomUUID(),conceptId:concept.id,domain:concept.domain,topic:concept.topic,conceptName:concept.name,createdAt:Date.now(),schedule:{repetitions:0,interval:0,ease:2.5,dueAt:Date.now(),lapses:0,lastReviewedAt:null}};const fp=cardFingerprint(incoming,concept);if(seen.has(fp)){duplicates.push(incoming);continue;}seen.add(fp);const old=index.get(fp);if(!old)newCards.push(incoming);else if(normalize(old.answer)===normalize(incoming.answer))duplicates.push(incoming);else conflicts.push({existing:old,incoming});}}
 return{errors:[],newCards,duplicates,conflicts,concepts};}
export function gradeSchedule(schedule,grade,now=Date.now()) {const s={repetitions:0,interval:0,ease:2.5,dueAt:now,lapses:0,lastReviewedAt:null,...schedule};const quality={again:1,hard:3,good:4,easy:5}[grade];if(!quality)throw new Error('Unknown recall grade');let interval,rep=s.repetitions,ease=s.ease,lapses=s.lapses;if(quality<3){rep=0;lapses++;interval=10/1440;}else{rep++;if(rep===1)interval=1;else if(rep===2)interval=6;else interval=Math.max(1,Math.round(s.interval*ease));ease=Math.max(1.3,ease+0.1-(5-quality)*(0.08+(5-quality)*0.02));if(grade==='easy')interval=Math.max(interval+1,Math.round(interval*1.3));if(grade==='hard')interval=Math.max(1,Math.round(interval*1.2));}return{repetitions:rep,interval,ease,dueAt:now+interval*86400000,lapses,lastReviewedAt:now};}
export function isNewCard(c){return (c.schedule?.repetitions||0)===0&&(c.schedule?.lapses||0)===0;}
export function isDueCard(c,now=Date.now()){return !isNewCard(c)&&(c.schedule?.dueAt||0)<=now;}
export function selectSession(cards,mode='mixed',minutes=10,now=Date.now()){let candidates=cards.filter(c=>mode==='new'?isNewCard(c):mode==='weak'?c.schedule.lapses>0||c.schedule.ease<2.2:mode==='due'?isDueCard(c,now):true);candidates.sort((a,b)=>{const rank=x=>isDueCard(x,now)?0:(x.schedule.lapses>0||x.schedule.ease<2.2)?1:isNewCard(x)?2:3;return rank(a)-rank(b)||a.schedule.dueAt-b.schedule.dueAt;});const result=[],seenTopics=new Set();while(candidates.length&&result.length<Math.max(1,Math.ceil(minutes*60/35))){let i=candidates.findIndex(x=>!seenTopics.has(x.topic));if(i<0)i=0;const c=candidates.splice(i,1)[0];result.push(c);seenTopics.add(c.topic);}return result;}

export function validateBackup(backup){
 const errors=[],d=backup?.data;
 if(backup?.format!=='recall-backup'||backup.schemaVersion!==1)errors.push('Backup format/version is unsupported.');
 if(!d||!Array.isArray(d.concepts)||!Array.isArray(d.cards)||!Array.isArray(d.reviews)||!Array.isArray(d.sessions)||!d.settings||typeof d.settings!=='object')return{errors:[...errors,'Backup collections are malformed.']};
 const ids=new Set();
 for(const c of d.concepts){if(!c||!text(c.id,200)||!text(c.name,200)||!text(c.domain,200)||!text(c.topic,200)||!text(c.explanation,20000))errors.push('Backup has a malformed concept.');else if(ids.has(c.id))errors.push('Backup has duplicate concept identifiers.');else ids.add(c.id);}
 const cardIds=new Set();
 for(const c of d.cards){if(!c||!text(c.id,200)||!text(c.conceptId,200)||!ids.has(c.conceptId)||!INTERACTIONS.includes(c.interaction)||!CATEGORIES.includes(c.category)||!text(c.prompt,10000)||!text(c.answer,20000)||!c.schedule||!Number.isFinite(c.schedule.dueAt))errors.push('Backup has a malformed revision card.');else if(cardIds.has(c.id))errors.push('Backup has duplicate card identifiers.');else cardIds.add(c.id);}
 for(const r of d.reviews)if(!r||!cardIds.has(r.cardId)||!['again','hard','good','easy'].includes(r.grade)||!Number.isFinite(r.at))errors.push('Backup has a malformed review record.');
 for(const s of d.sessions)if(!s||!Array.isArray(s.cardIds)||!s.cardIds.every(id=>cardIds.has(id))||!Number.isInteger(s.index)||s.index<0||s.index>s.cardIds.length)errors.push('Backup has a malformed session.');
 if(d.settings.recallSeconds!==undefined&&(!Number.isFinite(d.settings.recallSeconds)||d.settings.recallSeconds<10||d.settings.recallSeconds>180))errors.push('Backup recall timer setting is invalid.');
 return{errors};
}

export function sessionRemaining(session,now=Date.now()){return session.paused?Math.max(0,session.remainingMs||0):Math.max(0,session.endsAt-now);}
export function recallSecondsLeft(deadline,now=Date.now()){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function exactSetEqual(a,b){const left=[...new Set(a.map(normalize))].sort(),right=[...new Set(b.map(normalize))].sort();return left.length===right.length&&left.every((x,i)=>x===right[i]);}
