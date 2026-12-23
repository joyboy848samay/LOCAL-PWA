import {DefaultScheduler,Rating,State} from 'ts-fsrs';

export const FSRS_VERSION='FSRS-7';
export const FSRS_DESIRED_RETENTION=0.9;
const DAY=86400000;
const GRADE={again:Rating.Again,hard:Rating.Hard,good:Rating.Good,easy:Rating.Easy};
const STATE_NAME={[State.New]:'new',[State.Learning]:'learning',[State.Review]:'review',[State.Relearning]:'relearning'};
let schedulerPromise;
const scheduler=()=>schedulerPromise??=(DefaultScheduler({version:FSRS_VERSION,desiredRetention:FSRS_DESIRED_RETENTION,enableFuzz:false}));
const dateValue=value=>value instanceof Date?value.getTime():typeof value==='number'?value:typeof value==='string'?Date.parse(value):null;
function hydrate(card){if(!card)return card;const copy={...card};for(const key of ['dueAt','lastReviewAt','due','lastReview','last_review'])if(copy[key]!==undefined&&copy[key]!==null){const ms=dateValue(copy[key]);if(Number.isFinite(ms))copy[key]=new Date(ms);}return copy;}
function dehydrate(card){const copy={...card};for(const key of ['dueAt','lastReviewAt','due','lastReview','last_review'])if(copy[key] instanceof Date)copy[key]=copy[key].toISOString();return copy;}
function validLegacyHistory(history,cardVersion,now){return (history||[]).filter(r=>r&&r.reviewKind!=='additional'&&GRADE[r.grade]!==undefined&&Number.isFinite(r.at)&&r.at<now&&(r.cardVersion===cardVersion||(r.cardVersion===undefined&&cardVersion===1))).sort((a,b)=>a.at-b.at);}
async function replay(s,history,now){let card;for(const item of history){if(!card)card=s.newCard({now:new Date(item.at)});const result=s.review({card,grade:GRADE[item.grade],now:new Date(item.at)});card=result.card;}return card;}
export async function fsrsScheduleReview(schedule,grade,now=Date.now(),history=[],cardVersion=1){
 const rating=GRADE[grade];if(rating===undefined)throw new Error(`Unknown recall grade: ${grade}`);
 const s=await scheduler();let card=schedule?.scheduler==='fsrs-7'&&schedule.fsrsCard?hydrate(schedule.fsrsCard):null;
 if(!card){const prior=validLegacyHistory(history,cardVersion,now);card=prior.length?await replay(s,prior,now):s.newCard({now:new Date(now)});}
 const result=s.review({card,grade:rating,now:new Date(now)}),next=result.card,dueAt=dateValue(next.dueAt);
 if(!Number.isFinite(dueAt))throw new Error('FSRS returned an invalid due timestamp.');
 return{scheduler:'fsrs-7',state:STATE_NAME[next.state]||'learning',fsrsVersion:FSRS_VERSION,desiredRetention:FSRS_DESIRED_RETENTION,fsrsCard:dehydrate(next),dueAt,interval:Math.max(0,(dueAt-now)/DAY),repetitions:Number(next.reps??next.repetitions??0),ease:null,lapses:Number(next.lapses??0),lastReviewedAt:now,legacySchedule:schedule?.scheduler==='fsrs-7'?schedule.legacySchedule:{...(schedule||{})}};
}
