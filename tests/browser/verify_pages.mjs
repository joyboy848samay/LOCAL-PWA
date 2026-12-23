import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {chromium} from 'playwright';

const site=resolve(process.argv[2]||'site');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  let file=resolve(site,`.${path}`);
  if(file!==site&&!file.startsWith(site+sep)){res.writeHead(403);res.end('Forbidden');return;}
  if(path.endsWith('/'))file=resolve(file,'index.html');
  const body=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext();
 const page=await context.newPage();
 for(const [path,expectedName,expectedDb,expectedCache] of [
  ['/','Recall · PWA check','recall-local','recall-shell-v2'],
  ['/preview/','Recall Preview','recall-preview','recall-preview-shell-v1']
 ]){
  await page.goto(base+path);
  await page.getByRole('heading',{name:/Recall|Keep what you learn/}).waitFor();
  await page.waitForFunction(expected=>Boolean(navigator.serviceWorker.controller?.scriptURL.endsWith(expected)),path==='/'?'sw.js':'preview/sw.js');
  const metadata=await page.evaluate(async()=>{
   const manifestUrl=document.querySelector('link[rel="manifest"]').href;
   const manifest=await (await fetch(manifestUrl)).json();
   const registration=await navigator.serviceWorker.ready;
   const databases=(await indexedDB.databases()).map(x=>x.name);
   return {manifestUrl,manifest,scope:registration.scope,script:registration.active?.scriptURL,cacheNames:await caches.keys(),databases,assets:[...document.querySelectorAll('script[src],link[rel="stylesheet"],link[rel="icon"]')].map(x=>x.src||x.href)};
  });
  assert.equal(metadata.manifest.name,expectedName);
  assert.equal(new URL(metadata.manifest.scope,metadata.manifestUrl).pathname,`/`+path.replace(/^\//,'').replace(/\/$/,'')+(path==='/'?'':'/'));
  assert.ok(metadata.scope.endsWith(path),`unexpected service worker scope: ${metadata.scope}`);
  assert.ok(metadata.script.endsWith(path+'sw.js'),`unexpected worker script: ${metadata.script}`);
  assert.ok(metadata.cacheNames.includes(expectedCache),`missing cache ${expectedCache}: ${metadata.cacheNames}`);
  assert.ok(metadata.databases.includes(expectedDb),`missing database ${expectedDb}: ${metadata.databases}`);
  for(const asset of metadata.assets)assert.ok(asset.startsWith(base+path),`asset escaped ${path}: ${asset}`);
  console.log(`PASS ${path} manifest, assets, service-worker scope, cache and IndexedDB identity`);
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:/Recall|Keep what you learn/}).waitFor();
  assert.equal(new URL(page.url()).pathname,path);
  if(path==='/preview/'){const fsrs=await page.evaluate(async()=>{try{const {fsrsScheduleReview}=await import('./fsrs-adapter.js');const x=await fsrsScheduleReview(null,'good',Date.UTC(2026,0,1),[],1);return{dueAt:x.dueAt,version:x.scheduler};}catch(error){return{error:error?.stack||String(error)}}});assert.ok(!fsrs.error,`preview FSRS bundle failed offline: ${fsrs.error}`);assert.equal(fsrs.version,'fsrs-7');assert.ok(fsrs.dueAt>Date.UTC(2026,0,1));console.log('PASS preview FSRS runtime schedules while offline');}
  console.log(`PASS ${path} launches from its service-worker cache while offline`);
  await context.setOffline(false);
 }
 const names=await page.evaluate(()=>indexedDB.databases().then(list=>list.map(x=>x.name)));
 assert.ok(names.includes('recall-local')&&names.includes('recall-preview'),`database identities overlap or are missing: ${names}`);
 console.log('PASS production and preview keep separate databases on their shared origin');
 await context.close();
}finally{await browser.close();await new Promise(done=>server.close(done));}
