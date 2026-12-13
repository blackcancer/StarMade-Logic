/** @fileoverview Cancellable native reads, late replies and interactive schematic previews. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument,defaultRailClock,writeProject} from '../src/index.js';

test('import worker streams byte counts and decodes genuine templates and projects',async()=>{
 const messages=[];
 globalThis.self={postMessage:v=>messages.push(v)};
 try{
  await import('../web/import-worker.js');
  const parse=async(data,native=false)=>{
   messages.length=0;
   await self.onmessage({data:{file:new File([data],'Test'),native}});
   return messages.at(-1);
  };
  const doc=await parse(await readFile('test/fixtures/starmadedock/1-bit-memory.smtpl'),true);
  assert.equal(doc.project.blocks.length,1871);
  const json=writeProject(defaultRailClock())+' '.repeat(1100000);
  assert.equal((await parse(json)).project.blocks.length,22);
  assert.deepEqual(messages.slice(0,-2).map(m=>m.loaded),[524288,1048576,Buffer.byteLength(json)]);
  assert(messages.at(-2).decoding);
  assert.match((await parse('{')).error,/JSON/);
  assert((await parse('bad',true)).error);
  await self.onmessage({data:{file:{size:67108865}}});
  assert.match(messages.at(-1).error,/64 MiB/);
 }finally{delete globalThis.self;delete globalThis.SML_BROWSER_DECODER;}
});

test('large import cancels workers on request or replacement and rejects stale or invalid results',async()=>{
 const t=await appFixture(),{$,click,event,flush}=t;
 const Worker=globalThis.Worker;
 try{
  const jobs=[];
  globalThis.Worker=class extends Worker{
   postMessage(data){
    if(!this.url.includes('import-worker'))return super.postMessage(data);
    this.request=data;jobs.push(this);
   }
  };
  const start=(id='project-file')=>{
   Object.defineProperty($(id),'files',{configurable:true,value:[{name:'BIG',size:900000}]});
   event(id,'change');return jobs.at(-1);
  };
  const reply=(worker,data)=>worker.onmessage({data});
  const first=start();
  assert(!$('import-task').hidden);assert.equal(first.request.native,false);
  reply(first,{loaded:450000});assert.equal($('import-meter').position,.5);
  reply(first,{decoding:true});assert.equal($('import-meter').position,-1);
  click('cancel-import');assert(first.terminated);assert($('import-task').hidden);
  assert.match($('message').textContent,/cancel/i);
  reply(first,{project:null});await flush();assert.equal($('project-name').textContent,'Rail clock');
  const second=start('preview-file'),third=start('template-file');
  assert(second.terminated);assert(third.request.native);reply(second,{loaded:1});
  assert.equal($('import-meter').value,0);
  reply(third,{error:'corrupt'});await flush();assert.match($('message').textContent,/corrupt/);
  let prevented=false;start().onerror({preventDefault(){prevented=true;}});await flush();
  assert(prevented);assert($('import-task').hidden);
  const doc=defaultRailClock().rename('Arrived').snapshot();
  const stale=start();click('new-tab');reply(stale,{project:doc});await flush();
  assert.match($('message').textContent,/changed during import/);assert.notEqual($('project-name').textContent,'Arrived');
  globalThis.STARMADE_LOGIC_HOST.importWorkerUrl='blob:import-worker';
  const next=start();assert.equal(next.url,'blob:import-worker');reply(next,{project:doc});await flush();
  assert.equal($('project-name').textContent,'Arrived');assert($('import-task').hidden);
  const preview=start('circuit-file');reply(preview,{project:doc});await flush();assert($('preview-dialog').open);
  click('preview-close');
  const displaced=start();await t.open(defaultRailClock());assert(displaced.terminated);
  await Promise.all([t.open(defaultRailClock().rename("Superseded")),t.open(defaultRailClock().rename("Latest"))]);
  assert.equal($("project-name").textContent,"Latest");
  const after=start();click('cancel-import');after.onerror({preventDefault(){}});await flush();
  globalThis.Worker=class extends Worker{postMessage(){throw Error('clone refused');}};
  start();await flush();assert.match($('message').textContent,/clone refused/);
  globalThis.Worker=class{constructor(){throw Error('worker disabled');}};
  start();await flush();assert($('import-task').hidden);assert.match($('message').textContent,/worker disabled/);
 }finally{globalThis.Worker=Worker;t.close();}
});

test('routing exposes current symbols, previous version, progress, stop and retry without authoring edits',async()=>{
 const t=await appFixture(),{$,click,event,flush}=t;
 try{
  const router=t.workers.find(w=>w.url.includes('schematic'));
  router.hold=true;
  $('inspector-reference').value='BeforeRetry';event('inspector-reference','change');
  assert(!$('route-task').hidden);assert.equal($('diagram').querySelectorAll('[data-block-id]').length,22);
  assert.equal($('diagram').querySelectorAll('[data-wire]').length,0);
  assert.match($('diagram').textContent,/BeforeRetry/);
  click('route-previous');assert($('route-review').open);assert.equal($('previous-sheet').querySelectorAll('[data-wire]').length,25);
  assert(!/BeforeRetry/.test($('previous-sheet').textContent));click('close-route-review');event('route-review','close');assert(!$('previous-sheet').childElementCount);
  click('route-previous');$('route-task').hidden=true;$('close-route-review').focus();
  click('close-route-review');event('route-review','close');assert.equal(document.activeElement,$('diagram'));
  $('route-task').hidden=false;
  router.onmessage({data:{progress:4,total:25}});assert.equal($('route-meter').value,4);
  router.onmessage({data:{progress:25,total:25}});assert.match($('route-label').textContent,/Optimizing/);
  click('cancel-route');assert(router.terminated);assert(!$('retry-route').hidden);assert($('svg').disabled);
  router.onmessage({data:{svg:'obsolete'}});assert(!/obsolete/.test($('diagram').textContent));
  click('retry-route');await flush();
  assert($('route-task').hidden);assert.equal($('diagram').querySelectorAll('[data-wire]').length,25);
  assert.match($('diagram').textContent,/BeforeRetry/);assert(!$('svg').disabled);
  click('undo');await flush();assert.equal($('inspector-reference').value,'SPD1');
  click('new-tab');assert($('route-task').hidden);
 }finally{t.close();}
});

test('incremental routing reports ordered batches with the same final paths',async()=>{
 const messages=[];globalThis.self={postMessage:v=>messages.push(v)};
 try{
  await import('../web/schematic-worker.js?progress');
  const data={op:'route',session:1,project:defaultRailClock().snapshot(),progress:true};
  self.onmessage({data});
  const svg=messages.pop().svg;
  assert.equal(messages.at(-1).progress,25);assert.equal(messages.at(-1).total,25);
  assert(messages.length>1);assert(messages.every((v,i)=>!i||v.progress>messages[i-1].progress));
  self.onmessage({data:{...data,session:2,progress:false}});
  assert.equal(messages.at(-1).svg,svg);
 }finally{delete globalThis.self;}
});

test('oversized schematic avoids building a second SVG and remains cancellable',async()=>{
 const t=await appFixture();
 try{
  const data=defaultRailClock().snapshot(),first=data.blocks[0];
  data.blocks=Array.from({length:5001},(_,x)=>({...first,id:'n'+(x+1),position:{x,y:0,z:0},layout:{x:x%80*160,y:Math.floor(x/80)*120}}));
  data.bounds.max.x=5002;data.connections=[];data.nextId=10000;
  const worker=t.workers.find(w=>w.url.includes('schematic'));
  worker.hold=true;
  await t.open(new LogicDocument(data));
  assert.equal(t.$('diagram').textContent,'Routing connections');
  assert(t.$('route-previous').hidden);
  t.click('cancel-route');assert(worker.terminated);assert(!t.$('retry-route').hidden);
 }finally{t.close();}
});
