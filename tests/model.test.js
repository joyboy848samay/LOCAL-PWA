import test from 'node:test';
import assert from 'node:assert/strict';
import {validateImport,previewImport,gradeSchedule,selectSession,normalize,isNewCard,isDueCard,classifyKnowledgeState,getRecallSeconds,selectSessionCards,assessCard,applyCardEdit} from '../model.js';
const base={schemaVersion:1,concepts:[{domain:'Linux',topic:'Processes',name:'Process ID',explanation:'A process identifier.',cards:[{category:'definition',interaction:'active_recall',prompt:'What is a PID?',answer:'A process identifier.'}]}]};
test('accepts valid versioned nested data',()=>assert.deepEqual(validateImport(base).errors,[]));
test('rejects malformed/untrusted card values with explicit errors',()=>{const bad=structuredClone(base);bad.concepts[0].cards[0].interaction='script';bad.concepts[0].cards[0].prompt={code:'alert(1)'};assert.ok(validateImport(bad).errors.some(x=>x.includes('unsupported interaction')));assert.ok(validateImport(bad).errors.some(x=>x.includes('prompt and answer')));});
test('rejects invalid MCQ, sequence, matching and diagram structures',()=>{for(const interaction of ['mcq_single','mcq_multi','sequence','matching','diagram']){const d=structuredClone(base);d.concepts[0].cards[0].interaction=interaction;assert.ok(validateImport(d).errors.length>0,interaction)}});
test('normalization handles whitespace and common punctuation',()=>assert.equal(normalize('  SYN-ACK.  '),'syn-ack'));
test('import preview detects exact duplicates and answer conflicts',()=>{const c={id:'c1',domain:'Linux',topic:'Processes',name:'Process ID',explanation:'A process identifier.'};const old={...base.concepts[0].cards[0],id:'k1',conceptId:'c1',schedule:{repetitions:4,ease:2.3,dueAt:99}};const same=previewImport(base,[c],[old]);assert.equal(same.duplicates.length,1);assert.equal(same.newCards.length,0);const changed=structuredClone(base);changed.concepts[0].cards[0].answer='An identifier assigned to a process.';const p=previewImport(changed,[c],[old]);assert.equal(p.conflicts.length,1);assert.equal(p.conflicts[0].existing.schedule.repetitions,4);});
test('import preview identifies concept explanation conflicts separately from card changes',()=>{const existing={id:'pid',domain:'Linux',topic:'Processes',name:'Process ID',explanation:'Old explanation.',relatedConcepts:[]};const p=previewImport(base,[existing],[]);assert.equal(p.conceptConflicts.length,1);assert.equal(p.conceptConflicts[0].existing.explanation,'Old explanation.');assert.equal(p.newCards.length,1)});
test('Again creates a short corrective retry and records lapse',()=>{const s=gradeSchedule({repetitions:3,interval:20,ease:2.5,lapses:0},'again',1000);assert.equal(s.repetitions,0);assert.equal(s.lapses,1);assert.equal(s.dueAt,1000+10*60000);});
test('Good and Easy extend interval while retaining independent per-card input state',()=>{const a=gradeSchedule({repetitions:2,interval:6,ease:2.5,lapses:0},'good',1000);const b=gradeSchedule({repetitions:2,interval:6,ease:2.5,lapses:0},'easy',1000);assert.ok(b.dueAt>a.dueAt);assert.equal(a.repetitions,3);});
test('mixed session prioritizes due learned cards, weak cards, then new cards',()=>{const cards=[{id:'new',topic:'n',schedule:{repetitions:0,dueAt:0,ease:2.5,lapses:0}},{id:'due',topic:'d',schedule:{repetitions:2,dueAt:10,ease:2.5,lapses:0}},{id:'weak',topic:'w',schedule:{repetitions:2,dueAt:200,ease:1.8,lapses:1}}];assert.deepEqual(selectSession(cards,'mixed',2,100).map(x=>x.id),['due','weak','new']);});
import {readFileSync} from 'node:fs';
import {sessionRemaining,recallSecondsLeft,validateBackup,INTERACTIONS} from '../model.js';
test('documented example is valid and covers every interaction template',()=>{const sample=JSON.parse(readFileSync(new URL('../docs/example-cards-v1.json',import.meta.url)));assert.deepEqual(validateImport(sample).errors,[]);assert.deepEqual([...new Set(sample.concepts.flatMap(c=>c.cards.map(x=>x.interaction)))].sort(),[...INTERACTIONS].sort())});
test('timestamp timers recover accurately after suspension',()=>{assert.equal(recallSecondsLeft(12500,1000),12);assert.equal(recallSecondsLeft(1000,1000),0);assert.equal(sessionRemaining({paused:false,endsAt:10000},3000),7000);assert.equal(sessionRemaining({paused:true,remainingMs:5000,endsAt:100},3000),5000)});
test('backup validation rejects bad versions, missing references and card schedules',()=>{assert.ok(validateBackup({format:'other',schemaVersion:9}).errors.length);const broken={format:'recall-backup',schemaVersion:1,data:{concepts:[{id:'c',domain:'d',topic:'t',name:'n',explanation:'e'}],cards:[{id:'x',conceptId:'missing',category:'definition',interaction:'active_recall',prompt:'q',answer:'a',schedule:{dueAt:10}}],reviews:[],sessions:[],settings:{}}};assert.ok(validateBackup(broken).errors.some(x=>x.includes('malformed revision card')))});

test('new cards are distinct from due studied cards and failed cards remain weak',()=>{const fresh={schedule:{repetitions:0,lapses:0,dueAt:10,ease:2.5}},failed={schedule:{repetitions:0,lapses:1,dueAt:10+600000,ease:2.5}},studied={schedule:{repetitions:1,lapses:0,dueAt:9,ease:2.5}};assert.equal(isNewCard(fresh),true);assert.equal(isDueCard(fresh,20),false);assert.equal(isNewCard(failed),false);assert.equal(isDueCard(failed,20),false);assert.equal(isDueCard(studied,20),true)});

const v2=JSON.parse(readFileSync(new URL('../docs/example-cards-v2.json',import.meta.url)));
test('accepts version 2 structured data for all nine approved interactions',()=>{
 assert.deepEqual(validateImport(v2).errors,[]);
 assert.deepEqual([...new Set(v2.concepts.flatMap(c=>c.cards.map(x=>x.interaction)))].sort(),[
  'active_recall','artifact','command','fill_blank','matching','mcq_multi','mcq_single','scenario','sequence'
 ]);
});
test('version 2 import creates stable local identities and legacy renderer projections',()=>{
 const first=previewImport(v2,[],[]);
 assert.equal(first.newCards.length,9);
 assert.ok(first.newCards.every(c=>c.id&&c.schedule&&c.sourceSchemaVersion===2));
 assert.equal(first.newCards.find(c=>c.interaction==='mcq_single').options[0],'SYN-ACK');
 assert.deepEqual(first.newCards.find(c=>c.interaction==='mcq_single').correct,['SYN-ACK']);
 assert.deepEqual(first.newCards.find(c=>c.interaction==='sequence').steps,['Client sends SYN.','Server sends SYN-ACK.','Client sends ACK.']);
 assert.deepEqual(first.newCards.find(c=>c.interaction==='matching').pairs[0],['SYN','Start connection']);
 const repeated=previewImport(v2,first.concepts,first.newCards);
 assert.equal(repeated.duplicates.length,9);
 assert.equal(repeated.newCards.length,0);
});
test('version 2 rejects invalid stable references and cyclic sequence constraints',()=>{
 const broken=structuredClone(v2);
 const single=broken.concepts[0].cards.find(c=>c.interaction==='mcq_single');single.correctOptionIds=['missing'];
 const sequence=broken.concepts[0].cards.find(c=>c.interaction==='sequence');sequence.orderingConstraints.push({beforeId:'step3',afterId:'step1'});
 assert.ok(validateImport(broken).errors.some(x=>x.includes('correctOptionIds')));
 assert.ok(validateImport(broken).errors.some(x=>x.includes('cannot contain cycles')));
});
test('version 2 conflict keeps existing identity, schedule and review history available',()=>{
 const original=previewImport(v2,[],[]);
 const cards=original.newCards;
 const changed=structuredClone(v2);
 changed.concepts[0].cards[0].answer='Only two messages are sent.';
 const old={...cards[0],schedule:{repetitions:7,interval:18,ease:2.2,dueAt:123456,lapses:1,lastReviewedAt:123},sourceId:changed.concepts[0].cards[0].id};
 const p=previewImport(changed,original.concepts,[old,...cards.slice(1)]);
 assert.equal(p.conflicts.length,1);
 assert.equal(p.conflicts[0].existing.id,old.id);
 assert.equal(p.conflicts[0].incoming.id,old.id);
 assert.equal(p.conflicts[0].incoming.schedule.dueAt,123456);
 assert.equal(p.conflicts[0].existing.schedule.lapses,1);
});
test('version 2 rejects oversized imports while treating markup strings as data',()=>{
 const data=structuredClone(v2);data.concepts[0].cards[0].answer='<script>not executed</script>';
 assert.deepEqual(validateImport(data).errors,[]);
 const huge=structuredClone(v2);huge.extra='x'.repeat(2_000_001);
 assert.ok(validateImport(huge).errors.some(x=>x.includes('2 MB')));
});
test('version 2 rejects inconsistent command references and fill-bank answers',()=>{
 const broken=structuredClone(v2);
 broken.concepts[0].cards.find(c=>c.interaction==='command').answer='different command';
 broken.concepts[0].cards.find(c=>c.interaction==='fill_blank').wordBank[0].text='RST';
 const errors=validateImport(broken).errors;
 assert.ok(errors.some(x=>x.includes('reference command')));
 assert.ok(errors.some(x=>x.includes('does not match')));
});
test('version 2 import avoids overwriting an unrelated card id collision',()=>{
 const incoming=structuredClone(v2);
 const collision={id:'conceptual-handshake',conceptId:'elsewhere',schedule:{repetitions:3,dueAt:123,ease:2.3,lapses:0},answer:'unrelated'};
 const p=previewImport(incoming,[],[collision]);
 const added=p.newCards.find(x=>x.sourceId==='conceptual-handshake');
 assert.ok(added);
 assert.notEqual(added.id,collision.id);
 assert.equal(collision.answer,'unrelated');
});

test('backup schema version 2 carries database version and keeps version 1 compatible',()=>{
 const data={concepts:[{id:'c2',domain:'d',topic:'t',name:'n',explanation:'e'}],cards:[{id:'a2',conceptId:'c2',category:'definition',interaction:'active_recall',prompt:'q',answer:'a',schedule:{dueAt:20}}],reviews:[],sessions:[],settings:{sessionSize:10}};
 assert.deepEqual(validateBackup({format:'recall-backup',schemaVersion:2,databaseVersion:3,data}).errors,[]);
 assert.deepEqual(validateBackup({format:'recall-backup',schemaVersion:1,data}).errors,[]);
 assert.ok(validateBackup({format:'recall-backup',schemaVersion:2,databaseVersion:4,data}).errors.some(x=>x.includes('database version')));
});

test('adaptive recall timers follow interaction defaults and card overrides without timing feedback',()=>{
 assert.equal(getRecallSeconds({interaction:'scenario'}),90);
 assert.equal(getRecallSeconds({interaction:'command',recallSeconds:55}),55);
 assert.equal(getRecallSeconds({interaction:'artifact'},{timerEnabled:false}),null);
 assert.equal(getRecallSeconds({interaction:'mcq_single'},{timerMode:'fixed',fixedRecallSeconds:25}),25);
});
test('knowledge strength is separate from due state and ignores additional practice',()=>{
 const card={id:'strength',schedule:{repetitions:3,lapses:0,ease:2.5,dueAt:1}};
 const day=86400000, reviews=[0,7,15].map((d,i)=>({cardId:card.id,at:d*day,grade:'good',reviewKind:i===2?'additional':'scheduled'}));
 assert.equal(classifyKnowledgeState(card,reviews),'developing');
 reviews.push({cardId:card.id,at:16*day,grade:'easy',reviewKind:'scheduled'});
 assert.equal(classifyKnowledgeState(card,reviews),'strong');
 assert.equal(isDueCard(card,20*day),true);
 assert.equal(classifyKnowledgeState({id:'fresh'},[]),'new');
});
test('knowledge strength marks repeated difficulty weak but tolerates one hard result',()=>{
 const card={id:'weak'};
 const reviews=['good','hard','good'].map((grade,i)=>({cardId:card.id,at:i+1,grade}));
 assert.equal(classifyKnowledgeState(card,reviews),'developing');
 reviews.push({cardId:card.id,at:4,grade:'again'});
 assert.equal(classifyKnowledgeState(card,reviews),'weak');
 const clean={id:'point-weak'},points=[
  {cardId:clean.id,at:1,grade:'good',forgottenEssentialPointIds:['flag-p']},
  {cardId:clean.id,at:2,grade:'good',forgottenEssentialPointIds:['flag-p']}
 ];
 assert.equal(classifyKnowledgeState(clean,points),'weak');
 assert.equal(classifyKnowledgeState(clean,[{cardId:clean.id,at:1,grade:'good',criticalMisconceptionIds:['wrong']}]),'weak');
});
test('session generation prioritizes overdue and relearning, deduplicates and interleaves topics',()=>{
 const now=10*86400000;
 const card=(id,topic,dueAt,repetitions=2,lapses=0,state='review')=>({id,topic,domain:'Network',conceptId:id, schedule:{dueAt,repetitions,lapses,state,ease:2.5}});
 const cards=[card('new1','TCP',now,0),card('weak','TCP',now+86400000,2,1),card('due','TCP',now-1),card('late','TCP',now-2*86400000),card('new2','DNS',now,0),card('future','HTTP',now+5*86400000)];
 const result=selectSessionCards([...cards,cards[0]],{mode:'smart',size:5,now});
 assert.deepEqual(result.map(x=>x.id),['late','due','weak','new1','new2']);
 assert.ok(!result.some(x=>x.id==='future'));
 assert.deepEqual(selectSessionCards(cards,{mode:'new',size:'all',now}).map(x=>x.id),['new1','new2']);
 assert.ok(selectSessionCards(cards,{mode:'due',size:'all',now}).every(x=>isDueCard(x,now)));
 assert.ok(selectSessionCards(cards,{mode:'smart',size:10,now,scope:{domain:'Other'}}).length===0);
 assert.deepEqual(selectSessionCards(cards,{mode:'new',size:'all',now,scope:null}).map(x=>x.id),['new1','new2']);
});
test('guided assessment respects optional points, essential omissions, misconceptions and overrides',()=>{
 const card=v2.concepts[0].cards.find(c=>c.interaction==='active_recall');
 const points=card.knowledgePoints;
 const good=assessCard(card,{rememberedPointIds:points.filter(p=>p.essential).map(p=>p.id)});
 assert.equal(good.suggestedGrade,'good');
 assert.equal(good.optionalOmissions.length,1);
 const critical=assessCard(card,{rememberedPointIds:points.map(p=>p.id),selectedMisconceptionIds:['two-packets']});
 assert.equal(critical.suggestedGrade,'again');
 const partial=assessCard(card,{rememberedPointIds:[points[0].id]});
 assert.equal(partial.suggestedGrade,'hard');
});
test('objective assessment distinguishes guesses, omissions and false selections',()=>{
 const single=v2.concepts[0].cards.find(c=>c.interaction==='mcq_single');
 const rawArray=assessCard(single,['synack']);
 assert.equal(rawArray.suggestedGrade,'good');assert.deepEqual(rawArray.correctSelected,['synack']);assert.equal(rawArray.missed.length,0);
 const card=v2.concepts[0].cards.find(c=>c.interaction==='mcq_multi');
 const correct=assessCard(card,{selectedOptionIds:['syn','synack2','ack'],confidence:'guess'});
 assert.equal(correct.suggestedGrade,'hard');
 const partial=assessCard(card,{selectedOptionIds:['syn']});
 assert.equal(partial.suggestedGrade,'hard');assert.equal(partial.missed.length,2);
 const falseSelection=assessCard(card,{selectedOptionIds:['syn','synack2','ack','fin2']});
 assert.equal(falseSelection.suggestedGrade,'again');assert.equal(falseSelection.incorrect.length,1);
});
test('fill, sequence and matching evaluate partial responses using their accepted structure',()=>{
 const cards=v2.concepts[0].cards;
 const fill=cards.find(c=>c.interaction==='fill_blank');
 assert.equal(assessCard(fill,{answers:{b1:'w1'}}).suggestedGrade,'hard');
 const sequence=cards.find(c=>c.interaction==='sequence');
 assert.equal(assessCard(sequence,{orderedStepIds:['step1','step3','step2']}).suggestedGrade,'hard');
 const matching=cards.find(c=>c.interaction==='matching');
 assert.equal(assessCard(matching,{connections:{l1:'r1'}}).suggestedGrade,'hard');
});
test('timer expiration leaves objective omissions distinct from incorrect answers',()=>{
 const card=v2.concepts[0].cards.find(c=>c.interaction==='mcq_multi');
 const timed=assessCard(card,{selectedOptionIds:['syn']},{timedOut:true});
 assert.equal(timed.suggestedGrade,'hard');assert.equal(timed.missed.length,2);assert.equal(timed.incorrect.length,0);
 const conceptual=v2.concepts[0].cards.find(c=>c.interaction==='active_recall');
 assert.equal(assessCard(conceptual,{}, {timedOut:true}).suggestedGrade,'hard');
 assert.equal(assessCard(conceptual,{selectedMisconceptionIds:['two-packets']},{timedOut:true}).suggestedGrade,'again');
});
test('substantive card edits reset only the live schedule while preserving history and content version',()=>{
 const original={id:'edited',contentVersion:2,prompt:'Old question',answer:'Old answer',category:'definition',interaction:'active_recall',schedule:{repetitions:4,interval:20,ease:2.4,dueAt:900,lapses:1,lastReviewedAt:800},v2Content:{id:'edited',contentVersion:2,prompt:'Old question',answer:'Old answer'}};
 const changed=applyCardEdit(original,{prompt:'New question',answer:'New answer'},1000);
 assert.equal(changed.substantive,true);assert.equal(changed.card.contentVersion,3);assert.equal(changed.card.schedule.repetitions,0);assert.equal(changed.card.schedule.dueAt,1000);assert.equal(changed.card.v2Content.answer,'New answer');assert.equal(original.schedule.repetitions,4);
 const wording=applyCardEdit(original,{explanation:'More detail'},2000);
 assert.equal(wording.substantive,false);assert.equal(wording.card.schedule.dueAt,900);assert.equal(wording.card.contentVersion,2);
});
