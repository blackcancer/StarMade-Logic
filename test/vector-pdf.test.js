/** @fileoverview Direct vector output with editable project recovery and cancellation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock} from '../src/index.js';
import {readPlan,planCode} from '../web/plan.js';
import {appFixture} from './support/app-fixture.mjs';

test('vector PDF embeds an exact project with and without a clickable code',async()=>{
 const {vectorWriter}=await import('../web/vector-writer.js');
 const doc=defaultRailClock(),plan=planCode(doc);
 for(const code of [plan,{bytes:plan.bytes}]){
  const writer=vectorWriter(210,297,code);
  for(let i=0;i<2;i++)writer.add('<svg width="2100" height="2970" viewBox="0 0 2100 2970"><path d="M1 1L4 5"/><text x="20" y="95">Étage <tspan font-family="CJK">東京</tspan></text></svg>');
  const pdf=await writer.finish();
  assert.equal(pdf.type,'application/pdf');
  const raw=await pdf.text();
  assert.match(raw,/\/Count 2\b/);assert.doesNotMatch(raw,/\/Subtype \/Image/);
  assert.match(raw,/\/FontFile2/);assert.match(raw,/\/EmbeddedFiles/);
  assert.equal(raw.includes('/URI ('+plan.url+')'),!!code.url);
  assert.deepEqual((await readPlan(pdf)).snapshot(),doc.snapshot());
 }
});
test('vector download builds sheets lazily, reports failures and stops the worker when closed',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 const Original=globalThis.Worker;
 try{
  let worker;
  globalThis.Worker=class{
   constructor(url,options){worker=this;this.url=url;this.options=options;}
   postMessage(value){this.last=value;}
   terminate(){this.stopped=true;}
  };
  click('drawing');$('drawing-title').value='Étage 東京';event('drawing-title','input');
  const start=()=>$('drawing-vector').onclick();
  const first=start();
  assert.equal(worker.url,'/web/vector-worker.js');assert.equal(worker.options.type,'module');
  assert($('drawing-controls').disabled);
  worker.onmessage({data:{next:true}});assert.match(worker.last.svg,/CJK/);
  assert(!worker.last.svg.includes('<a '));assert.match(worker.last.svg,/data-title-block/);
  click('drawing-close');await first;assert(worker.stopped);assert.equal(t.downloads.length,0);
  delete globalThis.STARMADE_LOGIC_HOST;
  click('drawing');const second=start();worker.onerror({preventDefault(){}});await second;assert.match($('drawing-info').textContent,/failed/);
  const third=start();worker.onmessage({data:{error:'Bad input'}});await third;assert(worker.stopped);
  const {vectorExport}=await import('../web/vector-export.js');
  const sheet=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const broken=vectorExport([sheet,null],[210,297],new AbortController().signal,{},()=>{});
  worker.onmessage({data:{next:true}});assert.match(worker.last.svg,/<svg/);
  worker.onmessage({data:{next:true}});await assert.rejects(broken,/cloneNode/);assert(worker.stopped);
  globalThis.STARMADE_LOGIC_HOST={vectorWorkerUrl:'blob:test',workerType:'classic'};
  const last=start();assert.equal(worker.url,'blob:test');assert.equal(worker.options.type,'classic');
  do{worker.onmessage({data:{next:true}});}while(worker.last.svg);
  assert(worker.last.finish);
  worker.onmessage({data:{pdf:new Blob(['ok'],{type:'application/pdf'})}});await last;
  assert.equal(t.downloads.at(-1).type,'application/pdf');assert(!$('drawing-controls').disabled);
  assert.deepEqual(t.errors,[]);
 }finally{globalThis.Worker=Original;t.close();}
});
test('vector worker returns pages in order and reports invalid requests',async()=>{
 const old=globalThis.self,messages=[];
 try{
  globalThis.self={postMessage:m=>messages.push(m)};
  await import('../web/vector-worker.js');
  const send=data=>self.onmessage({data});
  await send({finish:true});assert(messages.pop().error);
  await send({start:true,width:210,height:297,plan:planCode(defaultRailClock())});
  assert(messages.pop().next);await send({svg:'<svg width="100" height="100"><text x="1" y="30">OK</text></svg>'});assert(messages.pop().next);
  await send({finish:true});assert.equal(messages.pop().pdf.type,'application/pdf');
 }finally{globalThis.self=old;}
});
