
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const releaseBuild=String(JSON.parse(read('version.json')).build),previousBuild=String(Number(releaseBuild)-1),olderBuild=String(Number(releaseBuild)-2);
function updaterOnly(source){return source.slice(source.indexOf('// Detection stages a complete new worker cache'))}
function fixture(source,{page=10,remote=11,activeBuild=null,waiting=false,registerNew=false,safeReason='',controller=true}={}){
 let reloads=0,updates=0,registrations=[],network=[],blocked=safeReason;
 class Elem{
   constructor(tag){this.tag=tag;this.dataset={};this.children=[];this.classList={add(){},remove(){}};this.textContent='';}
   append(...x){this.children.push(...x);}
   replaceChildren(...x){this.children=x;}
   insertBefore(x,y){this.children.splice(this.children.indexOf(y),0,x)}
   setAttribute(){}
   remove(){}
 }
 const panel=new Elem('section'),root=new Elem('app'),body=new Elem('body'),handlers={},swHandlers={},winHandlers={};
 function makeWorker(release,state='activated'){
   const callbacks={};
   return {state,scriptURL:'https://example.invalid/Stamilevo-Becoming/sw.js',addEventListener(n,fn){(callbacks[n]??=[]).push(fn)},
    postMessage(data,ports){
      if(data.type==='PRAXIS_GET_RELEASE'&&release!==null)ports[0].postMessage({type:'PRAXIS_RELEASE',release:String(release)});
      if(data.type==='PRAXIS_APPLY_UPDATE'){
        ports[0].postMessage({type:'PRAXIS_UPDATE_RESULT',result:'activating'});
        this.state='activated';for(const fn of callbacks.statechange||[])fn();
      }
    }};
 }
 const a=makeWorker(activeBuild),w=waiting?makeWorker(remote,'installed'):null;
 const reg={scope:'https://example.invalid/Stamilevo-Becoming/',active:a,waiting:w,installing:null,
   addEventListener(){},async update(){updates++;}};
 const sw={controller:controller?a:null,addEventListener(n,f){swHandlers[n]=f},async getRegistration(){return reg},
   async register(url,opts){registrations.push({url,opts});if(registerNew)reg.waiting=makeWorker(remote,'installed');return reg;}};
 const win={addEventListener(n,f){winHandlers[n]=f},location:{reload(){reloads++}},__praxisStarted:true};
 const document={visibilityState:'hidden',createElement:t=>new Elem(t),getElementById:()=>root,body,
   querySelector(q){if(q.includes('praxis-build'))return {content:String(page)};if(q.includes('praxis-update-settings'))return panel;return null;},
   addEventListener(n,f){handlers[n]=f}};
 class Channel{
   constructor(){this.port1={onmessage:null,close(){}};this.port2={postMessage:data=>queueMicrotask(()=>this.port1.onmessage?.({data}))}}
 }
 const env={document,window:win,navigator:{serviceWorker:sw,onLine:true},praxisUpdateBlockReason:()=>blocked,
   MessageChannel:Channel,setTimeout:(fn,ms)=>setTimeout(fn,Math.min(ms,20)),clearTimeout,console,
   fetch:async(url,opts)=>{network.push({url,opts});if(remote===null)throw Error('offline CDN');return {ok:true,json:async()=>({build:remote})}}};
 vm.runInNewContext(updaterOnly(source),env);
 win.PraxisUpdates.connect(reg);
 function click(which){handlers.click({preventDefault(){},target:{closest:q=>q===which}})}
 const wait=()=>new Promise(r=>setTimeout(r,50));
 return {panel,reg,sw,click,wait,status:()=>panel.children.find(x=>x.className==='hp')?.textContent,
   applyButton:()=>panel.children.find(x=>x.dataset.praxisApplyUpdate),setBlock:x=>blocked=x,reloads:()=>reloads,
   registrations,network,updates:()=>updates,swHandlers,win};
}

async function stagedWorker({staleUpdater=false}={}) {
 const scope='https://example.invalid/Stamilevo-Becoming/',prefix='becoming-shell:'+scope+':';
 const stores=new Map(),handlers={},fetched=[],replies=[],deleted=[];let skipped=0;
 const oldData=new Map([['saved-artifact','fixture']]);
 stores.set(prefix+olderBuild,new Map());stores.set(prefix+previousBuild,new Map());
 stores.set('becoming-calendar-local-v1',oldData);stores.set('living-shell:fixture',new Map());
 const caches={async open(name){if(!stores.has(name))stores.set(name,new Map());const map=stores.get(name);
   return {async put(k,v){map.set(String(k),v.clone())},async match(k){return map.get(String(k))?.clone()},async delete(k){return map.delete(String(k))}};},
   async keys(){return [...stores.keys()]},async delete(name){deleted.push(name);return stores.delete(name)}};
 const client={id:'same',type:'window',url:scope};
 const self={registration:{scope},clients:{async matchAll(){return [client]}},addEventListener(n,f){handlers[n]=f},async skipWaiting(){skipped++}};
 async function fetch(url,opts={}){
   const u=new URL(url);const f=u.pathname.slice(new URL(scope).pathname.length)||'index.html';fetched.push({f,opts,release:u.searchParams.get('_release')});
   const mime=f.endsWith('.html')?'text/html':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.pdf')?'application/pdf':f.endsWith('.svg')?'image/svg+xml':'application/octet-stream';
   let bytes=fs.readFileSync(path.join(__dirname,'..',f));if(staleUpdater&&f==='legal.js')bytes=Buffer.from('stale old updater');
   return new Response(bytes,{headers:{'Content-Type':mime}});
 }
 vm.runInNewContext(read('sw.js'),{self,caches,fetch,URL,Response,console});
 async function event(name,fields={}){let pending=null,answered=false;handlers[name]({waitUntil(p){pending=p},respondWith(p){pending=p;answered=true},...fields});return {result:await pending,answered};}
 return {scope,prefix,stores,event,client,fetched,replies,deleted,skipped:()=>skipped,send(type,from=client){return event('message',{data:{type},source:from,ports:[{postMessage:r=>replies.push(r)}]})}};
}

(async()=>{
 const legal=read('legal.js');
 // Exact stale-page / active-worker mismatch: an independent server version is newer but update() finds no pending worker.
 const mismatch=fixture(legal,{page:10,remote:11,activeBuild:11});
 mismatch.click('[data-praxis-check-update]');await mismatch.wait();
 assert.match(mismatch.status(),/Build 11 is already active/);
 assert.equal(mismatch.applyButton().textContent,'Restart to finish update');
 mismatch.setBlock('Save draft first.');mismatch.click('[data-praxis-apply-update]');
 assert.equal(mismatch.reloads(),0);assert.equal(mismatch.status(),'Save draft first.');
 mismatch.setBlock('');mismatch.click('[data-praxis-apply-update]');assert.equal(mismatch.reloads(),1);
 mismatch.swHandlers.controllerchange();assert.equal(mismatch.reloads(),1,'reload is not duplicated');
 assert.equal(mismatch.network[0].opts.cache,'no-store');assert.match(mismatch.network[0].url,/version\.json\?check=/);
 console.log('PASS: old rendered page plus newer active worker offers an explicit, guarded restart without deleting local data');
 const stale=fixture(legal,{page:10,remote:11,activeBuild:null,registerNew:true});
 stale.click('[data-praxis-check-update]');await stale.wait();
 assert.equal(stale.registrations.length,1);assert.match(stale.registrations[0].url,/sw\.js\?release=11&check=/);
 assert.equal(stale.registrations[0].opts.scope,'./');assert.equal(stale.registrations[0].opts.updateViaCache,'none');
 assert.equal(stale.applyButton().textContent,'Update now');
 stale.click('[data-praxis-apply-update]');await stale.wait();assert.equal(stale.reloads(),1);
 console.log('PASS: stale/unknown old worker with newer network metadata gets a fresh same-scope registration and controlled activation');
 const unavailable=fixture(legal,{page:10,remote:11,activeBuild:null});
 unavailable.click('[data-praxis-check-update]');await unavailable.wait();
 assert.match(unavailable.status(),/Build 11 is published but not yet ready/);assert(!unavailable.applyButton());
 const noNetwork=fixture(legal,{page:11,remote:null,activeBuild:11});
 noNetwork.click('[data-praxis-check-update]');await noNetwork.wait();
 assert.match(noNetwork.status(),/Could not verify/);assert(!noNetwork.status().includes('latest published version ('));
 const current=fixture(legal,{page:11,remote:11,activeBuild:11});
 current.click('[data-praxis-check-update]');await current.wait();assert.match(current.status(),/latest published version \(Build 11\)/);
 const uncontrolled=fixture(legal,{page:10,remote:11,activeBuild:10,waiting:true,controller:false});
 assert.equal(uncontrolled.applyButton().textContent,'Update now');
 uncontrolled.click('[data-praxis-apply-update]');await uncontrolled.wait();assert.equal(uncontrolled.reloads(),1);
 console.log('PASS: no false latest on server/version failure, equal metadata confirms latest, and waiting update works even without an old controller');
 const sw=await stagedWorker();await sw.event('install');
 assert(sw.stores.has(sw.prefix+olderBuild)&&sw.stores.has(sw.prefix+previousBuild)&&sw.stores.has(sw.prefix+releaseBuild));
 assert(sw.fetched.every(r=>r.release===releaseBuild&&r.opts.cache==='reload'));
 await sw.send('PRAXIS_GET_RELEASE',{type:'window',id:'outside',url:'https://example.invalid/Other/'});assert.equal(sw.replies.length,0);
 await sw.send('PRAXIS_GET_RELEASE');assert.equal(sw.replies.at(-1).type,'PRAXIS_RELEASE');assert.equal(sw.replies.at(-1).release,releaseBuild);
 await sw.send('PRAXIS_APPLY_UPDATE');assert.equal(sw.replies.at(-1).result,'activating');assert.equal(sw.skipped(),1);
 await sw.event('activate');assert(!sw.stores.has(sw.prefix+olderBuild)&&!sw.stores.has(sw.prefix+previousBuild));
 assert(sw.stores.has('becoming-calendar-local-v1')&&sw.stores.has('living-shell:fixture'));
 const nav=await sw.event('fetch',{request:{method:'GET',mode:'navigate',url:sw.scope+'?refresh=1'}});
 assert(nav.answered&&String(await nav.result.text()).includes('name="praxis-build" content="'+releaseBuild+'"'));
 const version=await sw.event('fetch',{request:{method:'GET',mode:'cors',url:sw.scope+'version.json?check=fresh'}});
 assert.equal(version.answered,false,'version metadata is network-only even under an active worker');
 const broken=await stagedWorker({staleUpdater:true});await assert.rejects(broken.event('install'),/updater has not finished propagating/);
 assert(broken.stores.has(broken.prefix+previousBuild)&&!broken.stores.has(broken.prefix+releaseBuild));
 console.log('PASS: old worker cache survives staging and failed installation, guarded activation serves the new build, and unrelated app/calendar caches are untouched');
})().catch(e=>{console.error(e);process.exitCode=1});
