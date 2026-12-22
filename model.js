export const CATEGORIES=['definition','purpose','mechanism','technical_detail','command','artifact','comparison','sequence','practical_application','misconception','interpretation'];
export const INTERACTIONS=['active_recall','short_answer','command','mcq_single','mcq_multi','fill_blank','sequence','matching','diagram','scenario','artifact'];
const text=(x,max=20000)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const arr=(x)=>Array.isArray(x)&&x.length>0&&x.every(v=>text(v,2000));
function validateImportV1(value){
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
const isObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const boundedList=(x,max)=>Array.isArray(x)&&x.length>0&&x.length<=max;
const uniqIds=(items,label,errors,optional=false)=>{const ids=new Set();for(const item of items||[]){if(item?.id===undefined&&optional)continue;if(!text(item?.id,200))errors.push(`${label}: each item needs a non-empty id.`);else if(ids.has(item.id))errors.push(`${label}: duplicate id ${item.id}.`);else ids.add(item.id);}return ids;};
function validatePoints(card,label,errors){
 if(card.knowledgePoints!==undefined){if(!Array.isArray(card.knowledgePoints)||card.knowledgePoints.length>100)errors.push(`${label}: knowledgePoints must be an array of at most 100 items.`);else{uniqIds(card.knowledgePoints,label+' knowledgePoints',errors,true);card.knowledgePoints.forEach(p=>{if(!text(p.text,2000)||typeof p.essential!=='boolean')errors.push(`${label}: each knowledge point needs text and an essential boolean.`);});if(card.knowledgePoints.length&&!card.knowledgePoints.some(p=>p.essential===true))errors.push(`${label}: at least one knowledge point must be essential.`);}}
 if(card.misconceptions!==undefined){if(!Array.isArray(card.misconceptions)||card.misconceptions.length>50)errors.push(`${label}: misconceptions must be an array of at most 50 items.`);else{uniqIds(card.misconceptions,label+' misconceptions',errors,true);card.misconceptions.forEach(m=>{if(!text(m.text,2000)||typeof m.critical!=='boolean')errors.push(`${label}: each misconception needs text and a critical boolean.`);});}}
}
function validateImportV2(value){
 const errors=[];
 if(!isObject(value))return{errors:['Top-level JSON must be an object.']};
 if(value.schemaVersion!==2)errors.push('schemaVersion must be 2.');
 if(!Array.isArray(value.concepts)||!value.concepts.length)errors.push('concepts must be a non-empty array.');
 if(value.concepts?.length>500)errors.push('An import can contain at most 500 concepts.');
 const total=(value.concepts||[]).reduce((n,c)=>n+(Array.isArray(c?.cards)?c.cards.length:0),0);
 if(total>2000)errors.push('An import can contain at most 2,000 cards.');
 const conceptIds=new Set();
 (value.concepts||[]).forEach((c,i)=>{
  const at=`Concept ${i+1}`;
  if(!isObject(c)){errors.push(`${at} must be an object.`);return;}
  if(c.id!==undefined){if(!text(c.id,200))errors.push(`${at}: id must be non-empty text.`);else if(conceptIds.has(c.id))errors.push(`${at}: duplicate concept id.`);else conceptIds.add(c.id);}
  for(const key of ['domain','topic','name','explanation'])if(!text(c[key],key==='explanation'?20000:200))errors.push(`${at}: ${key} must be non-empty text.`);
  if(c.relatedConcepts!==undefined&&(!Array.isArray(c.relatedConcepts)||c.relatedConcepts.length>100||!c.relatedConcepts.every(x=>text(x,200))))errors.push(`${at}: relatedConcepts must be at most 100 names.`);
  if(!Array.isArray(c.cards)||!c.cards.length)errors.push(`${at}: cards must be a non-empty array.`);
  if(c.cards?.length>100)errors.push(`${at}: at most 100 cards are allowed.`);
  const cardIds=new Set();
  (c.cards||[]).forEach((card,j)=>{
   const label=`${at}, card ${j+1}`;
   if(!isObject(card)){errors.push(`${label} must be an object.`);return;}
   if(card.id!==undefined){if(!text(card.id,200))errors.push(`${label}: id must be non-empty text.`);else if(cardIds.has(card.id))errors.push(`${label}: duplicate card id.`);else cardIds.add(card.id);}
   if(card.contentVersion!==undefined&&(!Number.isInteger(card.contentVersion)||card.contentVersion<1))errors.push(`${label}: contentVersion must be a positive integer.`);
   if(!CATEGORIES.includes(card.category))errors.push(`${label}: unsupported category.`);
   if(!INTERACTIONS.includes(card.interaction))errors.push(`${label}: unsupported interaction.`);
   if(!text(card.prompt,10000)||!text(card.answer,20000))errors.push(`${label}: prompt and answer must be non-empty text.`);
   if(card.explanation!==undefined&&!text(card.explanation,20000))errors.push(`${label}: explanation must be text.`);
   if(card.recallSeconds!==undefined&&(!Number.isInteger(card.recallSeconds)||card.recallSeconds<5||card.recallSeconds>600))errors.push(`${label}: recallSeconds must be an integer between 5 and 600.`);
   validatePoints(card,label,errors);
   const points=new Set((card.knowledgePoints||[]).map(x=>x?.id).filter(Boolean));
   if(card.interaction==='active_recall'&&(!Array.isArray(card.knowledgePoints)||!card.knowledgePoints.length||!card.knowledgePoints.some(p=>p.essential===true)))errors.push(`${label}: active_recall needs knowledgePoints.`);
   if(card.interaction==='command'){
    const d=card.command;
    if(!isObject(d)||!text(d.reference,10000)||!Array.isArray(d.components)||!d.components.length)errors.push(`${label}: command needs reference and components.`);else if(normalize(card.answer)!==normalize(d.reference))errors.push(`${label}: answer must match the reference command.`);
    else{uniqIds(d.components,label+' command components',errors);d.components.forEach(x=>{if(!text(x.token,200)||!text(x.meaning,1000)||typeof x.essential!=='boolean')errors.push(`${label}: command component needs token, meaning, and essential boolean.`);});
     if(d.alternatives!==undefined&&(!Array.isArray(d.alternatives)||d.alternatives.length>50||!d.alternatives.every(x=>isObject(x)&&text(x.text,10000)&&(x.note===undefined||text(x.note,1000)))))errors.push(`${label}: command alternatives must contain valid text.`);
     if(d.notes!==undefined&&(!Array.isArray(d.notes)||d.notes.length>100||!d.notes.every(x=>text(x,2000))))errors.push(`${label}: command notes must be text.`);}
    if(!Array.isArray(card.knowledgePoints)||!card.knowledgePoints.length||!card.knowledgePoints.some(p=>p.essential===true))errors.push(`${label}: command needs essential assessable knowledgePoints.`);if(Array.isArray(d?.components)&&!d.components.some(p=>p.essential===true))errors.push(`${label}: command needs at least one essential component.`);
   }
   if(['mcq_single','mcq_multi'].includes(card.interaction)){
    const options=card.options;
    if(!boundedList(options,50)||options.length<2)errors.push(`${label}: options must contain 2–50 items.`);
    else{uniqIds(options,label+' options',errors);options.forEach(x=>{if(!text(x.text,1000)||(x.explanation!==undefined&&!text(x.explanation,2000)))errors.push(`${label}: each option needs text and optional text explanation.`);});}
    if(!Array.isArray(card.correctOptionIds)||!card.correctOptionIds.length||card.correctOptionIds.some(id=>!options?.some(o=>o.id===id)))errors.push(`${label}: correctOptionIds must reference options.`);
    if(card.interaction==='mcq_single'&&card.correctOptionIds?.length!==1)errors.push(`${label}: mcq_single needs exactly one correct option.`);
   }
   if(card.interaction==='fill_blank'){
    const blanks=card.blanks,bank=card.wordBank;
    if(!boundedList(blanks,100))errors.push(`${label}: blanks must contain 1–100 items.`);
    else{uniqIds(blanks,label+' blanks',errors);blanks.forEach(b=>{if(!Array.isArray(b.acceptedAnswers)||!b.acceptedAnswers.length||!b.acceptedAnswers.every(x=>text(x,500)))errors.push(`${label}: each blank needs acceptedAnswers.`);if(!Array.isArray(b.wordItemIds)||!b.wordItemIds.length)errors.push(`${label}: each blank needs wordItemIds.`);});}
    if(!boundedList(bank,200))errors.push(`${label}: wordBank must contain 1–200 items.`);
    else{const ids=uniqIds(bank,label+' wordBank',errors);bank.forEach(w=>{if(!text(w.text,500)||(w.distractor!==undefined&&typeof w.distractor!=='boolean'))errors.push(`${label}: each word-bank item needs text.`);});for(const b of blanks||[])for(const id of b.wordItemIds||[])if(!ids.has(id))errors.push(`${label}: blank references an unknown word-bank item.`);if(!bank.some(w=>w.distractor===true))errors.push(`${label}: wordBank needs at least one plausible distractor.`);for(const b of blanks||[])for(const id of b.wordItemIds||[]){const item=bank.find(w=>w.id===id);if(item&&!b.acceptedAnswers?.some(answer=>normalize(answer)===normalize(item.text)))errors.push(`${label}: word-bank item does not match its blank accepted answer.`);}}
   }
   if(card.interaction==='sequence'){
    const steps=card.steps;
    if(!boundedList(steps,100)||steps.length<2)errors.push(`${label}: sequence needs 2–100 steps.`);
    else{const ids=uniqIds(steps,label+' steps',errors);steps.forEach(x=>{if(!text(x.text,2000))errors.push(`${label}: each step needs text.`);});if(!Array.isArray(card.orderingConstraints)||!card.orderingConstraints.length)errors.push(`${label}: sequence needs orderingConstraints.`);else{const graph=new Map([...ids].map(id=>[id,[]]));card.orderingConstraints.forEach(x=>{if(!ids.has(x.beforeId)||!ids.has(x.afterId)||x.beforeId===x.afterId)errors.push(`${label}: ordering constraint references invalid steps.`);else graph.get(x.beforeId).push(x.afterId);});const visiting=new Set(),visited=new Set();const visit=id=>{if(visiting.has(id))return true;if(visited.has(id))return false;visiting.add(id);for(const next of graph.get(id)||[])if(visit(next))return true;visiting.delete(id);visited.add(id);return false;};if([...ids].some(visit))errors.push(`${label}: orderingConstraints cannot contain cycles.`);}}
   }
   if(card.interaction==='matching'){
    const pairs=card.pairs;
    if(!boundedList(pairs,20)||pairs.length<2)errors.push(`${label}: matching needs 2–20 pairs.`);
    else{uniqIds(pairs,label+' pairs',errors);const left=new Set(),right=new Set();for(const p of pairs){if(!isObject(p.left)||!isObject(p.right)||!text(p.left.id,200)||!text(p.right.id,200)||!text(p.left.label,1000)||!text(p.right.label,1000))errors.push(`${label}: each pair needs stable left and right labels.`);if(p.left?.id&&left.has(p.left.id))errors.push(`${label}: left endpoints must be unique.`);if(p.right?.id&&right.has(p.right.id))errors.push(`${label}: right endpoints must be unique.`);left.add(p.left?.id);right.add(p.right?.id);}}
   }
   if(card.interaction==='scenario'){
    if(!boundedList(card.scenarioContext,100)||!card.scenarioContext.every(x=>isObject(x)&&text(x.id,200)&&text(x.label,500)&&text(x.value,5000)))errors.push(`${label}: scenarioContext needs structured id/label/value entries.`);
    if(!Array.isArray(card.knowledgePoints)||!card.knowledgePoints.length||!card.knowledgePoints.some(p=>p.essential===true))errors.push(`${label}: scenario needs essential knowledgePoints.`);
   }
   if(card.interaction==='artifact'){
    const a=card.artifact;
    if(!isObject(a)||!text(a.name,500)||!text(a.source,1000)||!text(a.content,200000))errors.push(`${label}: artifact needs name, source, and bounded content.`);
    else{
     if(a.format!==undefined&&!['text','log','json','xml','ini','shell','network','unknown'].includes(a.format))errors.push(`${label}: unsupported artifact format hint.`);
     if(a.evidence!==undefined&&(!Array.isArray(a.evidence)||a.evidence.length>200))errors.push(`${label}: artifact evidence must be at most 200 items.`);
     for(const e of a.evidence||[]){const loc=e?.locator;if(!text(e?.id,200)||!text(e?.observation,3000)||!isObject(loc)||(!(Number.isInteger(loc.line)&&loc.line>0)&&!text(loc.jsonPointer,1000))|| (e.knowledgePointIds!==undefined&&(!Array.isArray(e.knowledgePointIds)||e.knowledgePointIds.some(id=>!points.has(id)))))errors.push(`${label}: artifact evidence needs a stable line or JSON-pointer locator and valid point references.`);}
     if(a.facts!==undefined&&(!Array.isArray(a.facts)||a.facts.length>100||!a.facts.every(x=>isObject(x)&&text(x.key,500)&&text(x.value,3000))))errors.push(`${label}: artifact facts must be key/value text.`);
    }
    if(!Array.isArray(card.knowledgePoints)||!card.knowledgePoints.length||!card.knowledgePoints.some(p=>p.essential===true))errors.push(`${label}: artifact needs essential knowledgePoints.`);
   }
   if(card.interaction==='short_answer'){
    if(card.acceptedAnswers!==undefined&&(!Array.isArray(card.acceptedAnswers)||!card.acceptedAnswers.every(x=>text(x,2000))))errors.push(`${label}: acceptedAnswers must be text.`);
   }
   if(card.interaction==='diagram'){
    if(!Array.isArray(card.nodes)||card.nodes.length<2||!card.nodes.every(n=>isObject(n)&&text(n.id,80)&&text(n.label,300))||!Array.isArray(card.edges)||!card.edges.length||!card.edges.every(e=>isObject(e)&&text(e.from,80)&&text(e.to,80)&&card.nodes.some(n=>n.id===e.from)&&card.nodes.some(n=>n.id===e.to)))errors.push(`${label}: legacy diagram needs nodes and valid edges.`);
   }
  });
 });
 return{errors};
}
export function validateImport(value){
 if(!isObject(value))return{errors:['Top-level JSON must be an object.']};
 try{if(JSON.stringify(value).length>2_000_000)return{errors:['Import exceeds the 2 MB size limit.']};}catch{return{errors:['Import must contain JSON-compatible data only.']};}
 if(value.schemaVersion===1)return validateImportV1(value);
 if(value.schemaVersion===2)return validateImportV2(value);
 return{errors:['schemaVersion must be 1 or 2.']};
}

export function normalize(s=''){return String(s).normalize('NFKC').trim().toLowerCase().replace(/[“”]/g,'"').replace(/[’]/g,"'").replace(/\s+/g,' ').replace(/[\s.,;:!?]+$/,'');}
export function cardFingerprint(c,concept){return [concept.domain,concept.topic,concept.name,c.category,c.interaction,c.prompt].map(normalize).join('|');}
function stableJson(value){
 if(Array.isArray(value))return '['+value.map(stableJson).join(',')+']';
 if(isObject(value))return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stableJson(value[k])).join(',')+'}';
 return JSON.stringify(value);
}
function contentForComparison(card){
 if(card.v2Content){const {id,contentVersion,...content}=card.v2Content;return stableJson(content);}
 const excluded=new Set(['id','sourceId','conceptId','domain','topic','conceptName','createdAt','updatedAt','schedule']);
 return stableJson(Object.fromEntries(Object.entries(card).filter(([k])=>!excluded.has(k))));
}
function prepareIncomingCard(raw,concept,existing,schemaVersion=1,usedIds=new Set()){
 const now=Date.now();
 const source=raw;
 const incoming={...source,id:existing?.id??(source.id&&!usedIds.has(source.id)?source.id:crypto.randomUUID()),sourceId:source.id??existing?.sourceId,conceptId:concept.id,domain:concept.domain,topic:concept.topic,conceptName:concept.name,createdAt:existing?.createdAt??now,sourceSchemaVersion:schemaVersion,schedule:existing?.schedule??{repetitions:0,interval:0,ease:2.5,dueAt:now,lapses:0,lastReviewedAt:null}};
 if(schemaVersion===2)incoming.contentVersion=source.contentVersion??1;else if(source.contentVersion!==undefined)incoming.contentVersion=source.contentVersion;
 if(schemaVersion===2){incoming.v2Content=structuredClone(source);incoming.knowledgePoints=(source.knowledgePoints||[]).map(x=>({...x,id:x.id||crypto.randomUUID()}));incoming.misconceptions=(source.misconceptions||[]).map(x=>({...x,id:x.id||crypto.randomUUID()}));}
 if(schemaVersion===2&&source.options?.every?.(x=>isObject(x))){
  incoming.v2Content=structuredClone(source);
  incoming.options=source.options.map(x=>x.text);
  incoming.optionRecords=structuredClone(source.options);
  incoming.correct=(source.correctOptionIds||[]).map(id=>source.options.find(x=>x.id===id)?.text).filter(Boolean);
 }
 if(schemaVersion===2&&source.steps?.every?.(x=>isObject(x))){
  incoming.v2Content=structuredClone(source);incoming.orderedSteps=structuredClone(source.steps);incoming.steps=source.steps.map(x=>x.text);
 }
 if(schemaVersion===2&&source.pairs?.every?.(x=>isObject(x))){
  incoming.v2Content=structuredClone(source);incoming.matchPairs=structuredClone(source.pairs);incoming.pairs=source.pairs.map(x=>[x.left.label,x.right.label]);
 }
 if(source.artifact){incoming.v2Content=structuredClone(source);incoming.artifactData=structuredClone(source.artifact);incoming.code=source.artifact.content;}
 if(source.command){incoming.v2Content=structuredClone(source);incoming.commandData=structuredClone(source.command);incoming.answer=source.command.reference;incoming.acceptedAnswers=[...(source.command.alternatives||[]).map(x=>x.text)];}
 if(source.scenarioContext){incoming.v2Content=structuredClone(source);incoming.scenarioContext=structuredClone(source.scenarioContext);}
 return incoming;
}
export function previewImport(data,existingConcepts,existingCards){
 const errors=validateImport(data).errors;
 if(errors.length)return{errors,newCards:[],duplicates:[],conflicts:[],conceptConflicts:[],concepts:[],newConcepts:[],existingConcepts:[]};
 const index=new Map(),sourceIndex=new Map(),existingById=new Map();
 for(const card of existingCards){
  existingById.set(card.id,card);
  const concept=existingConcepts.find(x=>x.id===card.conceptId);
  if(concept){index.set(cardFingerprint(card,concept),card);if(card.sourceId)sourceIndex.set(concept.id+'|'+card.sourceId,card);}
 }
 const seen=new Set(),seenSource=new Set(),allocatedIds=new Set(existingById.keys()),newCards=[],duplicates=[],conflicts=[],conceptConflicts=[],concepts=[],newConcepts=[],matchedConcepts=[];
 for(const raw of data.concepts){
  const pathMatch=existingConcepts.find(x=>normalize(x.domain)===normalize(raw.domain)&&normalize(x.topic)===normalize(raw.topic)&&normalize(x.name)===normalize(raw.name));
  const idMatch=raw.id?existingConcepts.find(x=>x.id===raw.id||x.sourceId===raw.id):null;
  const conceptExisting=idMatch&&normalize(idMatch.domain)===normalize(raw.domain)&&normalize(idMatch.topic)===normalize(raw.topic)&&normalize(idMatch.name)===normalize(raw.name)?idMatch:pathMatch;
  if(conceptExisting&&(normalize(conceptExisting.explanation)!==normalize(raw.explanation)||JSON.stringify(conceptExisting.relatedConcepts||[])!==JSON.stringify(raw.relatedConcepts||[])))conceptConflicts.push({existing:conceptExisting,incoming:raw});
  const collidingId=raw.id?existingConcepts.find(x=>x.id===raw.id&&!conceptExisting):null;
  const concept={...(conceptExisting??{}),id:conceptExisting?.id??(raw.id&&!collidingId?raw.id:crypto.randomUUID()),sourceId:raw.id??conceptExisting?.sourceId,domain:raw.domain.trim(),topic:raw.topic.trim(),name:raw.name.trim(),explanation:raw.explanation.trim(),relatedConcepts:raw.relatedConcepts??[],updatedAt:Date.now()};
  concepts.push(concept);if(conceptExisting)matchedConcepts.push(concept);else newConcepts.push(concept);
  for(const source of raw.cards){
   const fp=cardFingerprint(source,concept),sourceKey=source.id?concept.id+'|'+source.id:null;
   if(sourceKey&&seenSource.has(sourceKey)){duplicates.push(source);continue;}
   if(seen.has(fp)&&!sourceKey){duplicates.push(source);continue;}
   if(sourceKey)seenSource.add(sourceKey);seen.add(fp);
   const old=(sourceKey&&sourceIndex.get(sourceKey))||(source.id&&existingById.get(source.id)?.conceptId===concept.id?existingById.get(source.id):null)||index.get(fp);
   const incoming=prepareIncomingCard(source,concept,old,data.schemaVersion,allocatedIds);allocatedIds.add(incoming.id);
   if(!old)newCards.push(incoming);
   else if(data.schemaVersion===2?contentForComparison(old)===contentForComparison(incoming):normalize(old.answer)===normalize(incoming.answer))duplicates.push(incoming);
   else conflicts.push({existing:old,incoming});
  }
 }
 return{errors:[],newCards,duplicates,conflicts,conceptConflicts,concepts,newConcepts,existingConcepts:matchedConcepts};
}
export function gradeSchedule(schedule,grade,now=Date.now()) {const s={repetitions:0,interval:0,ease:2.5,dueAt:now,lapses:0,lastReviewedAt:null,...schedule};const quality={again:1,hard:3,good:4,easy:5}[grade];if(!quality)throw new Error('Unknown recall grade');let interval,rep=s.repetitions,ease=s.ease,lapses=s.lapses;if(quality<3){rep=0;lapses++;interval=10/1440;}else{rep++;if(rep===1)interval=1;else if(rep===2)interval=6;else interval=Math.max(1,Math.round(s.interval*ease));ease=Math.max(1.3,ease+0.1-(5-quality)*(0.08+(5-quality)*0.02));if(grade==='easy')interval=Math.max(interval+1,Math.round(interval*1.3));if(grade==='hard')interval=Math.max(1,Math.round(interval*1.2));}return{repetitions:rep,interval,ease,dueAt:now+interval*86400000,lapses,lastReviewedAt:now};}
export function applyCardEdit(card,changes,now=Date.now()){
 const next={...card,...changes},substantive=['prompt','answer','interaction','knowledgePoints'].some(key=>changes[key]!==undefined&&JSON.stringify(changes[key])!==JSON.stringify(card[key]));
 if(substantive){next.contentVersion=(card.contentVersion||1)+1;next.schedule={repetitions:0,interval:0,ease:2.5,dueAt:now,lapses:0,lastReviewedAt:null};}
 else next.schedule=card.schedule;
 if(next.v2Content){next.v2Content={...next.v2Content,...changes,contentVersion:next.contentVersion||next.v2Content.contentVersion};}
 return{card:next,substantive};
}
export function isNewCard(c){return (c.schedule?.repetitions||0)===0&&(c.schedule?.lapses||0)===0;}
export function isDueCard(c,now=Date.now()){return !isNewCard(c)&&(c.schedule?.dueAt||0)<=now;}
export function isOverdueCard(c,now=Date.now()){return isDueCard(c,now)&&(now-(c.schedule?.dueAt||0))>=86400000;}
export const ADAPTIVE_RECALL_SECONDS={active_recall:30,command:45,mcq_single:20,mcq_multi:40,fill_blank:40,sequence:45,matching:60,scenario:90,artifact:120,short_answer:45,diagram:60};
export function getRecallSeconds(card,settings={}){
 if(settings.timerEnabled===false)return null;
 if(Number.isFinite(card?.recallSeconds))return Math.min(600,Math.max(5,Math.floor(card.recallSeconds)));
 if(settings.timerMode==='fixed')return Math.min(600,Math.max(5,Math.floor(Number(settings.fixedRecallSeconds)||30)));
 return ADAPTIVE_RECALL_SECONDS[card?.interaction]??30;
}
function reviewKind(review){return review.reviewKind??'scheduled';}
export function classifyKnowledgeState(card,reviews=[]){
 const history=reviews.filter(r=>r.cardId===card.id&&reviewKind(r)==='scheduled').sort((a,b)=>a.at-b.at);
 if(!history.length)return'new';
 const recent=history.slice(-3),hardOrAgain=recent.filter(r=>r.grade==='again'||r.grade==='hard').length;
 if(recent.some(r=>(r.criticalMisconceptionIds||[]).length))return'weak';
 const omissions=new Map();for(const review of recent)for(const id of review.forgottenEssentialPointIds||[])omissions.set(id,(omissions.get(id)||0)+1);
 if([...omissions.values()].some(count=>count>=2))return'weak';
 if(recent.at(-1)?.grade==='again'||hardOrAgain>=2)return'weak';
 const successes=history.filter(r=>r.grade==='good'||r.grade==='easy');
 const spaced=successes.length>=3&&successes[0].at<=successes.at(-1).at-14*86400000&&successes.slice(1).every((r,i)=>r.at-successes[i].at>=86400000);
 if(spaced&&successes.slice(-3).every(r=>r.grade==='good'||r.grade==='easy'))return'strong';
 return'developing';
}
export function isWeakCard(card,reviews=[]){return classifyKnowledgeState(card,reviews)==='weak'||(card.schedule?.lapses||0)>0||(card.schedule?.ease||2.5)<2.2;}
function pointAssessment(points,rememberedIds=[],misconceptions=[],selectedMisconceptionIds=[],effortless=false){
 if(!points?.length)return{suggestedGrade:'hard',rememberedPointIds:[],forgottenPointIds:[],criticalMisconceptionIds:[],optionalOmissions:[],needsPointData:true};
 const remembered=new Set(rememberedIds||[]),critical=new Set((misconceptions||[]).filter(x=>x.critical).map(x=>x.id));
 const missed=(points||[]).filter(x=>!remembered.has(x.id)),essentialMissed=missed.filter(x=>x.essential),criticalMissed=(selectedMisconceptionIds||[]).filter(id=>critical.has(id));
 const essentialCount=(points||[]).filter(x=>x.essential).length,essentialRemembered=essentialCount-essentialMissed.length;
 const suggestedGrade=criticalMissed.length?'again':essentialMissed.length?(essentialRemembered?'hard':'again'):(effortless?'easy':'good');
 return{suggestedGrade,rememberedPointIds:(points||[]).filter(x=>remembered.has(x.id)).map(x=>x.id),forgottenPointIds:missed.map(x=>x.id),forgottenEssentialPointIds:essentialMissed.map(x=>x.id),criticalMisconceptionIds:criticalMissed,optionalOmissions:missed.filter(x=>!x.essential).map(x=>x.id)};
}
function optionRows(card){return card.optionRecords||card.options?.map((x,i)=>isObject(x)?x:{id:String(x),text:String(x),legacyIndex:i})||[];}
function correctOptions(card){return card.correctOptionIds||card.correct||[];}
function sameIdentity(a,b){return normalize(String(a??''))===normalize(String(b??''));}
function optionIdentity(row){return row.id??row.text;}
function objectiveGuessGrade(fullyCorrect,confidence,effortless){return !fullyCorrect?'again':confidence==='guess'?'hard':effortless?'easy':'good';}
export function assessCard(card,response={},options={}){
 const confidence=options.confidence??response.confidence??'unknown',effortless=options.effortless??response.effortless??false;
 if(['active_recall','scenario','artifact'].includes(card.interaction)){
  const points=card.knowledgePoints||[],base=pointAssessment(points,response.rememberedPointIds||[],card.misconceptions||[],response.selectedMisconceptionIds||[],effortless);
  if(options.timedOut&&base.suggestedGrade==='again'&&!base.criticalMisconceptionIds.length)base.suggestedGrade='hard';
  if(card.interaction==='artifact'&&(response.incorrectEvidenceIds||[]).length)base.suggestedGrade=base.rememberedPointIds.length?'hard':'again';
  return{...base,interaction:card.interaction};
 }
 if(card.interaction==='command'){
  const components=card.commandData?.components||card.command?.components||[],ids=new Set(response.rememberedComponentIds||[]);
  const points=components.map(c=>({id:c.id,text:c.meaning,essential:c.essential}));
  const base=pointAssessment(points,[...ids],card.misconceptions||[],response.selectedMisconceptionIds||[],effortless);
  if(options.timedOut&&base.suggestedGrade==='again'&&!base.criticalMisconceptionIds.length)base.suggestedGrade='hard';
  return{...base,interaction:'command',rememberedComponentIds:base.rememberedPointIds,forgottenComponentIds:base.forgottenPointIds};
 }
 if(card.interaction==='mcq_single'||card.interaction==='mcq_multi'){
  const rows=optionRows(card),correct=new Set(correctOptions(card).map(String)),selectedRaw=Array.isArray(response)?response:(response.selectedOptionIds??response.selected??[]);
  const selected=new Set((Array.isArray(selectedRaw)?selectedRaw:[selectedRaw]).filter(x=>x!==undefined&&x!==null&&x!=='').map(String));
  const rowId=row=>String(optionIdentity(row));
  const correctSelected=rows.filter(x=>selected.has(rowId(x))&&correct.has(rowId(x))).map(rowId);
  const missed=rows.filter(x=>correct.has(rowId(x))&&!selected.has(rowId(x))).map(rowId);
  const incorrect=rows.filter(x=>selected.has(rowId(x))&&!correct.has(rowId(x))).map(rowId);
  const neutral=rows.filter(x=>!selected.has(rowId(x))&&!correct.has(rowId(x))).map(rowId);
  const fullyCorrect=!missed.length&&!incorrect.length&&correctSelected.length===correct.size;
  let suggestedGrade;
  if(card.interaction==='mcq_single')suggestedGrade=selected.size?objectiveGuessGrade(fullyCorrect,confidence,effortless):(options.timedOut?'hard':'again');
  else if(incorrect.length)suggestedGrade='again';else if(missed.length)suggestedGrade=correctSelected.length||options.timedOut?'hard':'again';else suggestedGrade=objectiveGuessGrade(fullyCorrect,confidence,effortless);
  return{interaction:card.interaction,suggestedGrade,correctSelected,missed,incorrect,neutral,fullyCorrect,selectedCount:selected.size};
 }
 if(card.interaction==='fill_blank'){
  const blanks=card.blanks||[],bank=card.wordBank||[],answers=response.answers||response,results=[];
  for(const blank of blanks){const answer=answers?.[blank.id],item=bank.find(x=>x.id===answer),value=item?.text??answer;const accepted=blank.acceptedAnswers||[];const correct=value!==undefined&&value!==null&&value!==''&&accepted.some(x=>sameIdentity(x,value));results.push({blankId:blank.id,status:correct?'correct':value==null||value===''?'unanswered':'incorrect',value:value??null,acceptedAnswers:accepted});}
  const correct=results.filter(x=>x.status==='correct').length,incorrect=results.filter(x=>x.status==='incorrect').length,unanswered=results.filter(x=>x.status==='unanswered').length;
  const suggestedGrade=incorrect?'again':unanswered?(correct||options.timedOut?'hard':'again'):confidence==='guess'?'hard':effortless?'easy':'good';
  return{interaction:'fill_blank',suggestedGrade,results,correct,incorrect,unanswered};
 }
 if(card.interaction==='sequence'){
  const steps=card.orderedSteps||card.steps||[],ids=steps.map(x=>isObject(x)?x.id:x),labels=steps.map(x=>isObject(x)?x.text:x),selected=(response.orderedStepIds||response.order||response||[]).map(x=>{const byId=ids.indexOf(x);if(byId>=0)return ids[byId];const byLabel=labels.findIndex(y=>sameIdentity(y,x));return byLabel>=0?ids[byLabel]:null;}).filter(Boolean),positions=new Map(selected.map((id,i)=>[id,i]));
  const constraints=card.v2Content?.orderingConstraints||card.orderingConstraints||ids.slice(1).map((id,i)=>({beforeId:ids[i],afterId:id}));
  const satisfied=[],violated=[],unanswered=[];for(const c of constraints){const a=positions.get(c.beforeId),b=positions.get(c.afterId);if(a===undefined||b===undefined)unanswered.push(c);else if(a<b)satisfied.push(c);else violated.push(c);}
  const complete=selected.length===ids.length&&ids.every(id=>positions.has(id));
  const suggestedGrade=violated.length?(satisfied.length?'hard':'again'):unanswered.length?(satisfied.length||options.timedOut?'hard':'again'):!complete?'hard':effortless?'easy':'good';
  return{interaction:'sequence',suggestedGrade,correctRelationships:satisfied.length,violatedRelationships:violated.length,unansweredRelationships:unanswered.length,complete,selectedStepIds:selected};
 }
 if(card.interaction==='matching'){
  const pairs=card.matchPairs||card.pairs||[],map=response.connections||response,mapped=[];let correct=0,incorrect=0,missed=0;
  for(const p of pairs){const left=isObject(p.left)?p.left:{id:p[0],label:p[0]},right=isObject(p.right)?p.right:{id:p[1],label:p[1]},given=map?.[left.id]??map?.[left.label];if(given===undefined||given===null||given===''){missed++;mapped.push({pairId:p.id??left.id,status:'missed',correctRightId:right.id});}else if(String(given)===String(right.id)||sameIdentity(given,right.label)){correct++;mapped.push({pairId:p.id??left.id,status:'correct',correctRightId:right.id});}else{incorrect++;mapped.push({pairId:p.id??left.id,status:'incorrect',correctRightId:right.id,selectedRightId:given});}}
  const suggestedGrade=incorrect?'again':missed?(correct||options.timedOut?'hard':'again'):effortless?'easy':'good';
  return{interaction:'matching',suggestedGrade,correct,incorrect,missed,relationships:mapped};
 }
 return{interaction:card.interaction,suggestedGrade:'again',unsupported:true};
}

export function selectSessionCards(cards,{mode='smart',size=10,now=Date.now(),scope={}}={}){
 scope=scope||{};
 const allowed=new Set(),unique=[];
 for(const card of cards){if(!card?.id||allowed.has(card.id))continue;allowed.add(card.id);if(scope.conceptId&&card.conceptId!==scope.conceptId)continue;if(scope.domain&&normalize(card.domain)!==normalize(scope.domain))continue;if(scope.topic&&normalize(card.topic)!==normalize(scope.topic))continue;unique.push(card);}
 const pool=unique.filter(card=>mode==='due'?isDueCard(card,now):mode==='weak'?isWeakCard(card,scope.reviews||[]):mode==='new'?isNewCard(card):mode==='smart'?isDueCard(card,now)||isWeakCard(card,scope.reviews||[])||isNewCard(card):true);
 const priority=card=>{const due=isDueCard(card,now),relearning=card.schedule?.state==='relearning'||((card.schedule?.repetitions||0)===0&&(card.schedule?.lapses||0)>0);if(isOverdueCard(card,now))return 0;if(due&&relearning)return 1;if(due)return 2;if(isWeakCard(card,scope.reviews||[]))return 3;if(isNewCard(card))return 4;return 5;};
 pool.sort((a,b)=>priority(a)-priority(b)||(a.schedule?.dueAt||Infinity)-(b.schedule?.dueAt||Infinity));
 const limit=size==='all'?Infinity:Math.max(1,Math.floor(Number(size)||10)),result=[];
 const priorities=[...new Set(pool.map(priority))].sort((a,b)=>a-b);
 for(const rank of priorities){const group=pool.filter(c=>priority(c)===rank),topics=new Set();while(group.length&&result.length<limit){let index=group.findIndex(c=>!topics.has(normalize(c.topic||'')));if(index<0)index=0;const [card]=group.splice(index,1);result.push(card);topics.add(normalize(card.topic||''));}if(result.length>=limit)break;}
 return result;
}

export function selectSession(cards,mode='mixed',minutes=10,now=Date.now()){let candidates=cards.filter(c=>mode==='new'?isNewCard(c):mode==='weak'?c.schedule.lapses>0||c.schedule.ease<2.2:mode==='due'?isDueCard(c,now):true);candidates.sort((a,b)=>{const rank=x=>isDueCard(x,now)?0:(x.schedule.lapses>0||x.schedule.ease<2.2)?1:isNewCard(x)?2:3;return rank(a)-rank(b)||a.schedule.dueAt-b.schedule.dueAt;});const result=[],seenTopics=new Set();while(candidates.length&&result.length<Math.max(1,Math.ceil(minutes*60/35))){let i=candidates.findIndex(x=>!seenTopics.has(x.topic));if(i<0)i=0;const c=candidates.splice(i,1)[0];result.push(c);seenTopics.add(c.topic);}return result;}

export function validateBackup(backup){
 const errors=[],d=backup?.data;
 if(backup?.format!=='recall-backup'||![1,2].includes(backup.schemaVersion))errors.push('Backup format/version is unsupported.');
 if(backup?.schemaVersion===2&&(!Number.isInteger(backup.databaseVersion)||backup.databaseVersion<2||backup.databaseVersion>3))errors.push('Backup database version is unsupported.');
 if(!d||!Array.isArray(d.concepts)||!Array.isArray(d.cards)||!Array.isArray(d.reviews)||!Array.isArray(d.sessions)||!d.settings||typeof d.settings!=='object'||Array.isArray(d.settings))return{errors:[...errors,'Backup collections are malformed.']};
 const ids=new Set();
 for(const c of d.concepts){if(!c||!text(c.id,200)||!text(c.name,200)||!text(c.domain,200)||!text(c.topic,200)||!text(c.explanation,20000))errors.push('Backup has a malformed concept.');else if(ids.has(c.id))errors.push('Backup has duplicate concept identifiers.');else ids.add(c.id);}
 const cardIds=new Set();
 for(const c of d.cards){if(!c||!text(c.id,200)||!text(c.conceptId,200)||!ids.has(c.conceptId)||!INTERACTIONS.includes(c.interaction)||!CATEGORIES.includes(c.category)||!text(c.prompt,10000)||!text(c.answer,20000)||!c.schedule||!Number.isFinite(c.schedule.dueAt))errors.push('Backup has a malformed revision card.');else if(cardIds.has(c.id))errors.push('Backup has duplicate card identifiers.');else cardIds.add(c.id);}
 const reviewIds=new Set();
 for(const r of d.reviews){if(!r||!cardIds.has(r.cardId)||!['again','hard','good','easy'].includes(r.grade)||!Number.isFinite(r.at))errors.push('Backup has a malformed review record.');else if(r.id&&reviewIds.has(r.id))errors.push('Backup has duplicate review identifiers.');else if(r.id)reviewIds.add(r.id);if(r?.reviewKind!==undefined&&!['scheduled','additional'].includes(r.reviewKind))errors.push('Backup has an invalid review kind.');if(r?.suggestedGrade!==undefined&&!['again','hard','good','easy'].includes(r.suggestedGrade))errors.push('Backup has an invalid suggested rating.');}
 const sessionIds=new Set();
 for(const s of d.sessions){if(!s||!text(s.id,200)||sessionIds.has(s.id)||!Array.isArray(s.cardIds)||!s.cardIds.every(id=>cardIds.has(id))||!Number.isInteger(s.index)||s.index<0||s.index>s.cardIds.length)errors.push('Backup has a malformed session.');else sessionIds.add(s.id);}
 if(d.settings.recallSeconds!==undefined&&(!Number.isFinite(d.settings.recallSeconds)||d.settings.recallSeconds<10||d.settings.recallSeconds>180))errors.push('Backup recall timer setting is invalid.');
 if(d.settings.sessionSize!==undefined&&![5,10,20,'all'].includes(d.settings.sessionSize))errors.push('Backup session size setting is invalid.');
 try{if(JSON.stringify(backup).length>50_000_000)errors.push('Backup exceeds the 50 MB limit.');}catch{errors.push('Backup must contain JSON-compatible data only.');}
 return{errors};
}
export function sessionRemaining(session,now=Date.now()){return session.paused?Math.max(0,session.remainingMs||0):Math.max(0,session.endsAt-now);}
export function recallSecondsLeft(deadline,now=Date.now()){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function exactSetEqual(a,b){const left=[...new Set(a.map(normalize))].sort(),right=[...new Set(b.map(normalize))].sort();return left.length===right.length&&left.every((x,i)=>x===right[i]);}
