/** @fileoverview UI → actual simulation/session integration, with only worker transport/timers adapted. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {workbenchDOM,settle} from './support/dom.mjs';
import {createSimulationUI} from '../web/simulation-ui.js';
import {LogicDocument,defaultRailClock,SimulationSession} from '../src/index.js';
import {SimulationCycleAnalysis} from '../src/simulation/SimulationCycleAnalysis.js';

async function setup(document=defaultRailClock()){
 const env=await workbenchDOM();const original={Worker:globalThis.Worker,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout};
 const workers=[],timers=new Map(),statuses=[];let tick=0,selected=document.snapshot().blocks.find(b=>b.id==='n6')?.id ?? document.snapshot().blocks[0]?.id ?? null;
 globalThis.setTimeout=(fn,delay,...args)=>{if(delay===150||delay===320){const id=++tick;timers.set(id,{fn,delay});return id;}return original.setTimeout(fn,delay,...args);};
 globalThis.clearTimeout=id=>{if(timers.has(id))timers.delete(id);else original.clearTimeout(id);};
 globalThis.Worker=class{
  constructor(url,options){this.url=url;this.options=options;this.handlers={};this.messages=[];this.session=new SimulationSession();workers.push(this);}
  addEventListener(type,handler){this.handlers[type]=handler;}
  terminate(){this.terminated=true;}
  postMessage(message){this.messages.push(message);queueMicrotask(()=>{if(this.terminated)return;let result;try{if(message.op==='analyze'){if(message.project)this.analysis=new SimulationCycleAnalysis(new LogicDocument(message.project),{railPreview:true,stimuli:message.stimuli});const frames=message.project?[this.analysis.snapshot()]:[];result={analysis:this.analysis.advance(s=>frames.push(s)),frames};}else result=this.session.handle(message);}catch(error){result={error:{code:error.code,message:error.message}};}this.handlers.message({data:{epoch:message.epoch,requestId:message.requestId,...result}});});}
 };
 const host={getDocument:()=>document,getSelection:()=>selected,status:(...args)=>statuses.push(args)};
 const ui=createSimulationUI(host);
 return {...env,ui,workers,statuses,timers,click:id=>env.$(id).click(),async flush(){for(let i=0;i<4;i++)await settle();},async timer(delay){const entry=[...timers].find(([,value])=>value.delay===delay);assert(entry,`Expected timer ${delay}`);timers.delete(entry[0]);entry[1].fn();await this.flush();},select(id){selected=id;ui.refresh();},document(value){document=value;if(!document.snapshot().blocks.some(b=>b.id===selected))selected=null;ui.invalidate();},close(){ui.dispose();Object.assign(globalThis,original);env.close();}};
}

test('real Play stops before a checked rail breakpoint and explicit Step crosses exactly one event',async()=>{
 const t=await setup();try{
  t.click('sim-reset');await t.flush();await t.timer(150);assert.match(t.$('sim-time').textContent,/8 startup \+ 56 steps\/cycle/);
  t.$('sim-breakpoint').checked=true;t.$('sim-breakpoint').dispatchEvent(new Event('change'));await t.flush();
  t.click('sim-run');await t.flush();assert.equal(t.ui.getSnapshot().processed,0);assert.equal(t.$('sim-pause').disabled,true);assert.match(t.statuses.at(-1)[0],/Breakpoint reached/);
  t.click('sim-step');await t.flush();assert.equal(t.ui.getSnapshot().processed,1);assert.equal(t.ui.getSnapshot().states.find(s=>s.blockId==='n6').active,true);
 }finally{t.close();}
});

test('predicted period bounds playback, loops recorded frames and preserves cursor history',async()=>{
 const t=await setup();try{
  t.click('sim-reset');await t.flush();await t.timer(150);
  assert.equal(t.$('sim-cursor').max,'64');
  assert.equal(t.$('sim-cursor').style.getPropertyValue('--played'),'0%');
  t.$('sim-cursor').value='40';t.$('sim-cursor').dispatchEvent(new Event('input'));assert.equal(t.$('sim-cursor').value,'40','all generated steps are immediately available');t.$('sim-cursor').value='0';t.$('sim-cursor').dispatchEvent(new Event('input'));
  for(let i=0;i<64;i++){t.click('sim-step');await t.flush();}
  assert.equal(t.$('sim-cursor').style.getPropertyValue('--played'),'100%');
  assert.equal(t.ui.getSnapshot().processed,64);assert.equal(t.$('sim-step').disabled,true);assert.equal(t.$('sim-run').disabled,false);t.$('sim-step').dispatchEvent(new Event('click'));assert.equal(t.ui.getSnapshot().processed,64);
  const runtime=t.workers.at(-1),count=runtime.messages.length;
  t.click('sim-run');await t.flush();assert.equal(t.ui.getSnapshot().processed,8);assert.equal(runtime.messages.length,count);
  await t.timer(320);assert.equal(t.ui.getSnapshot().processed,9);
  t.click('sim-pause');t.click('sim-prev');assert.equal(t.ui.getSnapshot().processed,8);assert.equal(t.$('sim-cursor').max,'64');
  assert.equal(t.$('sim-cursor').style.getPropertyValue('--played'),'12.5%');
  t.$('sim-cursor').value='64';t.$('sim-cursor').dispatchEvent(new Event('input'));assert.equal(t.ui.getSnapshot().processed,64);
  t.select('n14');t.click('sim-toggle');await t.timer(150);assert.equal(t.$('sim-cursor').value,'64');assert.match(t.$('sim-time').textContent,/steps\/cycle/);assert.equal(t.$('sim-step').disabled,false);
 }finally{t.close();}
});

test('replaying retained frames also honors breakpoints before dispatch',async()=>{
 const t=await setup();try{
  t.click('sim-step');await t.timer(150);t.$('sim-breakpoint').checked=true;t.$('sim-breakpoint').dispatchEvent(new Event('change'));await t.flush();
  t.click('sim-prev');t.click('sim-run');await t.flush();assert.equal(t.ui.getSnapshot().processed,0);assert.match(t.statuses.at(-1)[0],/before replay/);
  t.click('sim-step');assert.equal(t.ui.getSnapshot().processed,1);
 }finally{t.close();}
});

test('background analysis is cancelled on electrical edits, retained on layout edits, and handles worker errors',async()=>{
 const t=await setup();try{
  await t.timer(150);assert.match(t.$('sim-time').textContent,/56 steps/);const first=t.workers.at(-1),epoch=first.messages[0].epoch;
  t.document(defaultRailClock().updateBlock('n6',{label:'rail'}));assert.equal(t.timers.size,0);
  t.document(defaultRailClock().updateBlock('n6',{active:true}));assert.equal(t.timers.size,1);assert.doesNotMatch(t.$('sim-time').textContent,/56 steps/);
  first.handlers.message({data:{epoch,analysis:{status:'cycle',transientSteps:999,periodSteps:999}}});assert.doesNotMatch(t.$('sim-time').textContent,/999/);
  first.handlers.error({});assert.equal(t.timers.size,1);
  await t.timer(150);const current=t.workers.at(-1);current.handlers.message({data:{epoch:current.messages[0].epoch,error:{message:'failed'}}});assert.doesNotMatch(t.$('sim-time').textContent,/steps\/cycle/);
  t.document(defaultRailClock());await t.timer(150);t.workers.at(-1).handlers.error({});assert.doesNotMatch(t.$('sim-time').textContent,/steps\/cycle/);
  t.document(LogicDocument.create());assert.equal(t.timers.size,0);
 }finally{t.close();}
});

test('analysis supports continuation, search limits, idle circuits, and failed worker construction',async()=>{
 const t=await setup(LogicDocument.create().addBlock({x:0,y:0,z:0},405));try{
  await t.timer(150);assert.match(t.$('sim-time').textContent,/awaiting input/);const worker=t.workers.at(-1),epoch=worker.messages[0].epoch;
  worker.handlers.message({data:{epoch,analysis:{status:'running'},frames:[]}});assert.equal(worker.messages.at(-1).op,'analyze');await t.flush();
  worker.handlers.message({data:{epoch,analysis:{status:'limit'},frames:[]}});assert.match(t.$('sim-time').textContent,/cycle search limit/);
  t.document(defaultRailClock());globalThis.Worker=class{constructor(){throw new Error('worker unavailable');}};await t.timer(150);assert.doesNotMatch(t.$('sim-time').textContent,/cycle search limit/);
 }finally{t.close();}
});


test('offline host worker URL and type are used for prediction and interactive playback',async()=>{
 const saved=globalThis.STARMADE_LOGIC_HOST;globalThis.STARMADE_LOGIC_HOST={workerUrl:'blob:offline-worker',workerType:'classic'};
 const t=await setup();try{await t.timer(150);t.click('sim-reset');await t.timer(150);assert(t.workers.length>=2);for(const worker of t.workers){assert.equal(worker.url,'blob:offline-worker');assert.equal(worker.options.type,'classic');}}
 finally{t.close();if(saved===undefined)delete globalThis.STARMADE_LOGIC_HOST;else globalThis.STARMADE_LOGIC_HOST=saved;}
});

test('a complete signal is generated before Play and three repetitions never generate another event',async()=>{
 const t=await setup();try{
  await t.timer(150);const full=t.ui.getTimelineSnapshot();assert.equal(full.processed,64);assert.equal(full.trace.length,64);assert.equal(full.traceOmittedFromSnapshot,0);assert.equal(t.ui.getSnapshot().processed,0);
  const messages=t.workers.reduce((n,w)=>n+w.messages.length,0),trace=structuredClone(full.trace);
  t.click('sim-run');for(let i=0;i<180;i++)await t.timer(320);t.click('sim-pause');
  assert.equal(t.workers.reduce((n,w)=>n+w.messages.length,0),messages);assert.equal(t.ui.getTimelineSnapshot().processed,64);assert.deepEqual(t.ui.getTimelineSnapshot().trace,trace);assert.equal(t.$('sim-cursor').max,'64');
  t.$('sim-breakpoint').checked=false;t.$('sim-breakpoint').dispatchEvent(new Event('change'));
 }finally{t.close();}
});

test('changing a real switch recomputes a non-rail oscillator while gates stay read-only',async()=>{
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:3,y:0,z:0},410).addBlock({x:6,y:0,z:0},407).updateBlock('n1',{active:true}).connect('n1','n2').connect('n2','n3').connect('n3','n2');
 const t=await setup(doc);try{
  await t.timer(150);assert.equal(t.ui.getTimelineSnapshot().processed,0);t.select('n1');t.click('sim-toggle');await t.timer(150);assert.match(t.$('sim-time').textContent,/steps\/cycle/);assert(t.ui.getTimelineSnapshot().processed>0);assert.equal(t.ui.getSnapshot().processed,1);
  for(const id of ['n2','n3']){t.select(id);const count=t.workers.length;assert(t.$('sim-toggle').hidden);t.$('sim-toggle').dispatchEvent(new Event('click'));assert.equal(t.workers.length,count);}
 }finally{t.close();}
});

function seek(t,index){t.$('sim-cursor').value=String(index);t.$('sim-cursor').dispatchEvent(new Event('input'));}
function state(t,id){return t.ui.getSnapshot().states.find(s=>s.blockId===id);}

test('a switch recomputes past and future from one initial override and clamps the cursor to the new result',async()=>{
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:3,y:0,z:0},409).addBlock({x:6,y:0,z:0},410).addBlock({x:9,y:0,z:0},407).updateBlock('n1',{active:true}).updateBlock('n2',{active:true}).connect('n1','n2').connect('n2','n3').connect('n3','n4').connect('n4','n2');
 const t=await setup(doc);try{
  await t.timer(150);t.select('n1');t.ui.toggle();await t.timer(150);assert.match(t.$('sim-time').textContent,/8 steps\/cycle/);
  seek(t,5);const before=t.ui.getTimelineSnapshot(),oldWorker=t.workers.at(-1),oldEpoch=oldWorker.messages[0].epoch;
  t.click('sim-toggle');assert.equal(t.ui.getSnapshot(),null);assert.equal(t.$('sim-toggle').disabled,true);assert.equal(t.ui.getTimelineSnapshot(),null);
  await t.timer(150);assert.equal(t.ui.getSnapshot().processed,1);assert.equal(state(t,'n1').active,true);assert.match(t.$('sim-time').textContent,/awaiting input/);
  assert.deepEqual(t.workers.at(-1).messages[0].stimuli,[{blockId:'n1',active:true,afterStep:0}]);
  assert.notDeepEqual(t.ui.getTimelineSnapshot().trace[0],before.trace[0]);assert.equal(t.ui.getTimelineSnapshot().trace.length,1);assert.equal(t.ui.getTimelineSnapshot().trace[0].after.active,true);assert.equal(before.trace[0].after.active,false);
  const current=t.ui.getTimelineSnapshot();oldWorker.handlers.message({data:{epoch:oldEpoch,error:{message:'stale error'}}});oldWorker.handlers.message({data:{epoch:oldEpoch,frames:[],analysis:{status:'cycle'}}});assert.deepEqual(t.ui.getTimelineSnapshot(),current);
  seek(t,0);t.ui.toggle();await t.timer(150);assert.equal(t.ui.getSnapshot().processed,1);assert.deepEqual(t.workers.at(-1).messages[0].stimuli,[{blockId:'n1',active:false,afterStep:0}]);assert.match(t.$('sim-time').textContent,/8 steps\/cycle/);assert.equal(doc.block('n1').active,true);
 }finally{t.close();}
});

test('rail input at cursor40 replaces earlier recorded events and retains a valid cursor',async()=>{
 const t=await setup();try{
  await t.timer(150);const before=structuredClone(t.ui.getTimelineSnapshot());seek(t,40);t.select('n14');t.click('sim-toggle');await t.timer(150);
  const after=t.ui.getTimelineSnapshot();assert.equal(t.ui.getSnapshot().processed,40);assert.equal(after.trace[0].blockId,'n14');assert.notDeepEqual(after.trace.slice(0,40),before.trace.slice(0,40));assert.equal(after.trace[0].dispatchIndex,1);assert.equal(after.trace[0].at,0);
  assert.deepEqual(t.workers.at(-1).messages[0].stimuli,[{blockId:'n14',active:true,afterStep:0}]);
  t.ui.toggle();await t.timer(150);assert.equal(t.workers.at(-1).messages[0].stimuli.length,1);assert.deepEqual(t.ui.getTimelineSnapshot().trace,after.trace);
 }finally{t.close();}
});

test('Display fixture edits replace the initial text input and recalculate the complete signal',async()=>{
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},479).setInitialText('n1','original');
 const t=await setup(doc);try{
  await t.timer(150);t.select('n1');assert.equal(t.$('display-runtime').hidden,false);
  t.$('sim-text-input').value='first raw text';t.click('sim-text-send');await t.timer(150);const before=structuredClone(t.ui.getTimelineSnapshot());assert.equal(before.processed,1);assert.equal(state(t,'n1').text,'first raw text');
  t.$('sim-text-input').value='second raw text';t.click('sim-text-send');await t.timer(150);
  assert.equal(t.ui.getSnapshot().processed,1);assert.equal(state(t,'n1').text,'second raw text');assert.equal(doc.initialText('n1'),'original');
  assert.deepEqual(t.workers.at(-1).messages[0].stimuli,[{blockId:'n1',text:'second raw text',afterStep:0}]);assert.equal(t.ui.getTimelineSnapshot().trace.length,1);assert.notDeepEqual(t.ui.getTimelineSnapshot().trace[0],before.trace[0]);
  seek(t,0);assert.equal(t.$('runtime-text').value,'original');seek(t,1);assert.equal(t.$('runtime-text').value,'second raw text');
 }finally{t.close();}
});

test('button actions are momentary presses, door controls toggle, and unavailable sessions reject inputs',async()=>{
 for(const type of [666,122]){
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},type),t=await setup(doc);try{
   t.ui.activate(true);assert.equal(t.workers.length,0);await t.timer(150);assert.equal(t.$('sim-toggle').textContent,type===666?'Press':'Turn ON');
   const before=t.timers.size;if(type===666){t.ui.activate(false);assert.equal(t.timers.size,before);}
   t.ui.toggle();t.ui.activate(true);await t.timer(150);assert.equal(state(t,'n1').active,true);assert.equal(t.$('sim-toggle').getAttribute('aria-pressed'),'true');
   if(type===666){seek(t,Number(t.$('sim-cursor').max));assert.equal(state(t,'n1').active,false);t.ui.toggle();await t.timer(150);assert.equal(state(t,'n1').active,false);assert.equal(t.workers.at(-1).messages[0].stimuli.length,1);seek(t,1);assert.equal(state(t,'n1').active,true);}
   else{t.ui.toggle();await t.timer(150);assert.equal(state(t,'n1').active,false);}
  }finally{t.close();}
 }
 const blocked=LogicDocument.create().addBlock({x:0,y:0,z:0},668).addBlock({x:3,y:0,z:0},405).connect('n1','n2'),t=await setup(blocked);try{await t.timer(150);t.select('n2');assert(t.$('sim-toggle').disabled);t.ui.activate(true);assert.equal(t.timers.size,0);t.select(null);t.ui.activate(true);t.ui.toggle();}finally{t.close();}
});
