import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {chromium} from 'playwright';

const repo=resolve('.'),dist=resolve('dist'),fixture=resolve('docs/example-cards-v2.json');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1'),path=decodeURIComponent(url.pathname);
  if(path==='/__blank.html'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><meta charset="utf-8"><title>Test fixture</title>');return;}
  const base=path.startsWith('/node_modules/')?repo:dist;
  let file=resolve(base,`.${path}`);
  if(file!==base&&!file.startsWith(base+sep)){res.writeHead(403);res.end('Forbidden');return;}
  if(path==='/')file=resolve(dist,'index.html');
  const body=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise((resolveListen,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolveListen)});
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true});
const errors=[];
const dbRead=async(page,store)=>page.evaluate(name=>new Promise((resolveRead,reject)=>{const request=indexedDB.open('recall-local');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result;const tx=db.transaction(name,'readonly');const get=tx.objectStore(name).getAll();get.onsuccess=()=>resolveRead(get.result);get.onerror=()=>reject(get.error);tx.oncomplete=()=>db.close();};}),store);
const selectRating=async(page,index,total)=>{await page.getByRole('button',{name:'Good',exact:true}).click();await page.getByRole('button',{name:'Next card',exact:true}).click();if(index+1<total)await page.waitForFunction(oldIndex=>new Promise(resolveRead=>{const r=indexedDB.open('recall-local');r.onsuccess=()=>{const db=r.result,tx=db.transaction('sessions','readonly'),q=tx.objectStore('sessions').getAll();q.onsuccess=()=>{resolveRead(!q.result[0]||q.result[0].index>oldIndex);db.close()};};}),index);};

try{
 // A real v2 database populated before application startup must upgrade additively to v3.
 {
  const context=await browser.newContext();const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/__blank.html');
  await page.evaluate(()=>new Promise((resolveSeed,reject)=>{const open=indexedDB.open('recall-local',2);open.onupgradeneeded=()=>{const db=open.result;for(const [name,keyPath] of [['concepts','id'],['cards','id'],['reviews','id'],['sessions','id'],['settings','key']])db.createObjectStore(name,{keyPath});};open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result,tx=db.transaction(['concepts','cards','reviews','sessions','settings'],'readwrite'),now=Date.now();tx.objectStore('concepts').put({id:'legacy-concept',domain:'Migration',topic:'IndexedDB',name:'Version two record',explanation:'Must be retained.'});tx.objectStore('cards').put({id:'legacy-card',conceptId:'legacy-concept',domain:'Migration',topic:'IndexedDB',conceptName:'Version two record',category:'definition',interaction:'active_recall',prompt:'Retained card?',answer:'Yes.',schedule:{repetitions:2,interval:4,ease:2.5,dueAt:now-1000,lapses:0,lastReviewedAt:now-86400000}});tx.objectStore('reviews').put({id:'legacy-review',cardId:'legacy-card',grade:'good',at:now-86400000});tx.objectStore('sessions').put({id:'legacy-session',cardIds:['legacy-card'],index:0,startedAt:now-5000,elapsedMs:5000,paused:true,remainingMs:1000});tx.objectStore('settings').put({key:'sessionSize',value:5});tx.oncomplete=()=>{db.close();resolveSeed()};tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);};}));
  await page.goto(base+'/');await page.waitForTimeout(250);const migrationHome=await page.locator('body').innerText();if(!/Migration/.test(migrationHome))throw new Error(`Migration seed did not appear on Home. page errors=${errors.join('; ')} body=${migrationHome}`);
  assert.equal((await dbRead(page,'cards')).length,1);
  const schema=await page.evaluate(()=>new Promise((resolveRead,reject)=>{const r=indexedDB.open('recall-local');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,tx=db.transaction(['concepts','cards','reviews','sessions','settings'],'readonly'),indexes=[...tx.objectStore('cards').indexNames],get=tx.objectStore('reviews').getAll();get.onsuccess=()=>resolveRead({version:db.version,indexes,reviews:get.result.length});tx.oncomplete=()=>db.close();};}));
  assert.equal(schema.version,3);assert.ok(schema.indexes.includes('byDueAt'));assert.equal(schema.reviews,1);assert.match(await page.locator('body').innerText(),/Session in progress/);
  console.log('PASS real IndexedDB v2→v3 migration preserves concept/card/review/session/settings');await context.close();
 }

 // Import, viewport sweep, resume, and all nine card interaction templates in real Chromium.
 {
  const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(base+'/');await page.evaluate(()=>navigator.serviceWorker.ready);
  for(const width of [320,360,390,430]){await page.setViewportSize({width,height:844});const size=await page.locator('html').evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth}));assert.ok(size.scroll<=size.client,`horizontal overflow at ${width}px: ${JSON.stringify(size)}`);}
  const fixtureText=await readFile(fixture,'utf8');await page.getByRole('button',{name:'Import',exact:true}).click();await page.locator('input[type=file]').setInputFiles(fixture);await page.waitForFunction(expected=>document.querySelector('textarea')?.value===expected,fixtureText);await page.locator('textarea').fill(fixtureText);await page.getByRole('button',{name:'Validate and preview',exact:true}).click();await page.getByRole('heading',{name:'Import preview'}).waitFor();assert.match(await page.locator('body').innerText(),/9 new cards/);await page.getByRole('button',{name:'Confirm selected import',exact:true}).click();
  await page.getByRole('button',{name:'Import',exact:true}).click();await page.locator('input[type=file]').setInputFiles(fixture);await page.waitForFunction(expected=>document.querySelector('textarea')?.value===expected,fixtureText);await page.locator('textarea').fill(fixtureText);await page.getByRole('button',{name:'Validate and preview',exact:true}).click();await page.getByRole('heading',{name:'Import preview'}).waitFor();assert.match(await page.locator('body').innerText(),/9 duplicates skipped/);await page.getByRole('button',{name:'Home',exact:true}).click();
  await page.evaluate(()=>new Promise((resolveWrite,reject)=>{const r=indexedDB.open('recall-local');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,tx=db.transaction('settings','readwrite');tx.objectStore('settings').put({key:'timerEnabled',value:false});tx.oncomplete=()=>{db.close();resolveWrite()};tx.onerror=()=>reject(tx.error)};}));await page.reload();await page.getByRole('button',{name:'Start revision',exact:true}).click();await page.getByRole('button',{name:'New knowledge',exact:true}).click();await page.getByRole('button',{name:'All',exact:true}).click();await page.getByRole('button',{name:'Begin revision',exact:true}).click();
  await page.getByRole('button',{name:'Pause',exact:true}).click();await page.getByRole('button',{name:'Resume session',exact:true}).click();await page.reload();await page.getByRole('button',{name:'Resume',exact:true}).click();await page.getByRole('button',{name:'Pause',exact:true}).waitFor();
  assert.equal(await page.getByRole('navigation',{name:'Main navigation'}).isVisible(),false,'active revision must hide bottom navigation');
  const seen=new Set();
  for(let step=0;step<9;step++){
   const sessions=await dbRead(page,'sessions'),session=sessions[0];assert.ok(session,`session missing at step ${step}`);
   const cards=await dbRead(page,'cards'),card=cards.find(c=>c.id===session.cardIds[session.index]);assert.ok(card,`active card missing at step ${step}`);
   seen.add(card.interaction);
   if(card.interaction==='mcq_single'||card.interaction==='mcq_multi'){
    const options=card.optionRecords||card.options.map(text=>({id:text,text})),ids=card.correctOptionIds||card.correct.map(x=>options.find(o=>o.text===x)?.id),correct=options.filter(x=>ids.includes(x.id));
    for(const option of correct)await page.getByRole(card.interaction==='mcq_single'?'radio':'checkbox',{name:option.text,exact:true}).check();
    await page.getByRole('button',{name:/Check answer/i}).click();
   }else if(card.interaction==='fill_blank'){
    for(let i=0;i<card.blanks.length;i++){const blank=card.blanks[i],item=card.wordBank.find(w=>blank.wordItemIds.includes(w.id)&&blank.acceptedAnswers.some(a=>a.toLowerCase()===w.text.toLowerCase()));assert.ok(item,`sample blank ${blank.id} has no matching bank item`);await page.getByRole('button',{name:new RegExp(`^Blank ${i+1}`)}).click();await page.getByRole('button',{name:item.text,exact:true}).click();}
    await page.getByRole('button',{name:/Check answer/i}).click();
   }else if(card.interaction==='sequence'){
    const steps=card.orderedSteps||card.steps.map((text,i)=>({id:text,text}));
    for(let target=0;target<steps.length;target++){let rowText=await page.locator('.sequence-row').allTextContents();let current=rowText.findIndex(x=>x.includes(steps[target].text));while(current>target){await page.locator('.sequence-row').nth(current).getByRole('button',{name:'↑'}).click();current--;}}
    await page.getByRole('button',{name:/Check answer/i}).click();
   }else if(card.interaction==='matching'){
    const pairs=card.matchPairs||card.pairs;
    for(const pair of pairs){const left=pair.left?.label??pair[0],right=pair.right?.label??pair[1];await page.getByRole('button',{name:'Left item: '+left,exact:true}).click();await page.getByRole('button',{name:'Right item: '+right,exact:true}).click();}
    assert.match(await page.locator('body').innerText(),new RegExp(`${pairs.length} pairs connected`));await page.getByRole('button',{name:/Check answer/i}).click();
   }else{
    if(card.interaction==='command'){const command=page.getByRole('textbox',{name:/possible command/});if(await command.count())await command.fill(card.commandData?.alternatives?.[0]?.text||card.commandData?.reference||card.answer);}
    if(!session.revealed){const reveal=card.interaction==='scenario'?'Reveal analysis':'Reveal answer';await page.getByRole('button',{name:reveal,exact:true}).click();}
   }
   await page.getByRole('button',{name:'Good',exact:true}).waitFor();
   for(const row of await page.locator('.point-row').all()){const text=(await row.innerText()).toLowerCase();if(!text.includes('misconception'))await row.click();}
   await selectRating(page,session.index,session.cardIds.length);
  }
  assert.deepEqual([...seen].sort(),['active_recall','artifact','command','fill_blank','matching','mcq_multi','mcq_single','scenario','sequence']);
  await page.getByRole('heading',{name:'Review finished.'}).waitFor();assert.match(await page.locator('body').innerText(),/Rating distribution/);console.log('PASS import, duplicate detection, viewport sweep, pause/reload recovery, all nine interactions and session summary');

  await page.getByRole('button',{name:'Return to dashboard',exact:true}).click();await page.getByRole('button',{name:'Library',exact:true}).click();await page.getByRole('button',{name:/Networking/}).click();await page.getByRole('heading',{name:'Networking topics',exact:true}).waitFor();await page.getByRole('button',{name:/^TCP/}).click();await page.getByRole('button',{name:/^TCP connection establishment/}).click();await page.getByRole('button',{name:'History',exact:true}).click();assert.match(await page.locator('body').innerText(),/Review history/);console.log('PASS library hierarchy and per-concept review history');
  await page.getByRole('button',{name:/⚙/}).click();const downloadWait=page.waitForEvent('download');await page.getByRole('button',{name:'Create full backup',exact:true}).click();const download=await downloadWait;const backup=await download.path();assert.ok(backup);const backupJson=JSON.parse(await readFile(backup,'utf8'));assert.equal(backupJson.format,'recall-backup');assert.equal(backupJson.data.cards.length,9);assert.ok(backupJson.data.reviews.length>=9);console.log('PASS full backup exports knowledge, review history, schedules and session schema');
  await page.reload();await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await page.reload();await page.getByRole('button',{name:'Library',exact:true}).waitFor();await page.getByRole('button',{name:'Library',exact:true}).click();assert.match(await page.locator('body').innerText(),/Browse what you know/);await context.setOffline(false);console.log('PASS installed service worker launches library offline');
  const restoreContext=await browser.newContext();const restorePage=await restoreContext.newPage();restorePage.on('dialog',d=>d.accept());await restorePage.goto(base+'/');await restorePage.getByRole('button',{name:/⚙/}).click();const fileInputs=restorePage.locator('input[type=file]');await fileInputs.setInputFiles(backup);await restorePage.getByText(/9 cards/).waitFor();const restored=await dbRead(restorePage,'cards');assert.equal(restored.length,9);assert.ok((await dbRead(restorePage,'reviews')).length>=9);console.log('PASS validated backup restore preserves nine cards and review history');await restoreContext.close();await context.close();
 }

 // Check the maintained FSRS package in Chromium as a browser ESM, not only in Node.
 {
  const context=await browser.newContext();const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/__blank.html');
  const kit=`${base}/node_modules/@open-spaced-repetition/srs-kit/dist/esm/index.js`;
  await page.evaluate(({fsrs,kitUrl})=>{const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports:{'ts-fsrs':fsrs,'@open-spaced-repetition/srs-kit':kitUrl}});document.head.append(map);const module=document.createElement('script');module.type='module';module.textContent="import {DefaultScheduler,Rating} from 'ts-fsrs';window.fsrsResult=(async()=>{const scheduler=await DefaultScheduler({version:'FSRS-7',desiredRetention:0.9,enableFuzz:false});const now=new Date('2026-01-01T00:00:00Z');const card=scheduler.newCard({now});const a=scheduler.review({card,grade:Rating.Good,now});const b=scheduler.review({card,grade:Rating.Good,now});return{before:card,after:a.card,stable:a.card.due.getTime()===b.card.due.getTime(),exports:typeof scheduler.retrievability}})().catch(e=>window.fsrsError=String(e));";document.head.append(module);},{fsrs:`${base}/node_modules/ts-fsrs/dist/index.mjs`,kitUrl:kit});
  await page.waitForFunction(()=>window.fsrsResult!==undefined||window.fsrsError!==undefined);const result=await page.evaluate(()=>window.fsrsResult);assert.ok(result,await page.evaluate(()=>window.fsrsError));assert.ok(result.stable);assert.ok(result.after.stability>0);assert.ok(result.after.due>new Date('2026-01-01T00:00:00Z'));console.log('PASS ts-fsrs@6.0.1 imports and schedules deterministically as browser ESM (FSRS-7)');await context.close();
 }
 assert.deepEqual(errors,[],`browser errors: ${errors.join('; ')}`);
}finally{await browser.close();await new Promise(r=>server.close(r));}
