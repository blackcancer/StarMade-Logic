/** @fileoverview Worker protocol lifecycle, retained playback and transient DOM state. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {workbenchDOM,settle} from './support/dom.mjs';
import {createSimulationUI} from '../web/simulation-ui.js';
import {simulationDemo,exportSchematicSvg,LogicDocument} from '../src/index.js';
import {SimulationSession} from '../src/simulation/SimulationSession.js';
class WorkerDouble{
 static all=[];static failure=null;
 constructor(){if(WorkerDouble.failure)throw new Error(WorkerDouble.failure);this.handlers={};this.messages=[];WorkerDouble.all.push(this);}
 addEventListener(type,fn){this.handlers[type]=fn;}
 postMessage(message){this.messages.push(message);}
 terminate(){this.terminated=true;}
 reply(payload){const sent=this.messages.at(-1);this.handlers.message({data:{epoch:sent.epoch,requestId:sent.requestId,...payload}});}
}
async function setup({callbacks=true}={}){
 const env=await workbenchDOM(),statuses=[];let document=simulationDemo(),selected=document.snapshot().blocks[0].id,mode='schematic';
 env.$('diagram').innerHTML=exportSchematicSvg(document);
 const savedWorker=globalThis.Worker,savedTimeout=globalThis.setTimeout;let generate;globalThis.setTimeout=(fn,delay,...args)=>delay===150?(generate=fn,0):savedTimeout(fn,delay,...args);globalThis.Worker=WorkerDouble;WorkerDouble.all=[];WorkerDouble.failure=null;
 const host={getDocument:()=>document,getSelection:()=>selected,status:(...v)=>statuses.push(v),...(callbacks?{diagramMode:()=>mode,onSnapshot:()=>{}}:{})};
 const ui=createSimulationUI(host);
 const click=id=>env.$(id).dispatchEvent(new Event('click'));
 const session=new SimulationSession();let baseline=session.handle({op:'load',project:document.snapshot()}).snapshot;
 return {...env,ui,statuses,click,get worker(){return WorkerDouble.all.findLast(w=>w.messages[0]?.op === 'analyze');},base:()=>structuredClone(baseline),select:id=>{selected=id;ui.refresh();},mode:value=>{mode=value;ui.refresh();},document:value=>{document=value;ui.invalidate();},getDocument:()=>document,async start(){generate();await settle();},close(){ui.dispose();globalThis.setTimeout=savedTimeout;globalThis.Worker=savedWorker;env.close();}};
}
test('generation happens before playback and seek never mutates recorded signals',async()=>{
 const t=await setup();try{
  assert.equal(t.ui.getSnapshot(),null);assert.equal(t.ui.getTimelineSnapshot(),null);await t.start();const w=t.worker,b=t.base();
  w.reply({frames:[b,{...b,processed:1,time:1}],analysis:{status:'stable'}});
  assert.equal(t.ui.getSnapshot().processed,0);assert.equal(t.ui.getTimelineSnapshot().processed,1);
  t.click('sim-step');assert.equal(t.ui.getSnapshot().processed,1);t.click('sim-prev');assert.equal(t.ui.getSnapshot().processed,0);t.click('sim-prev');
  t.$('sim-cursor').value='1';t.$('sim-cursor').dispatchEvent(new Event('input'));assert.equal(t.ui.getSnapshot().processed,1);assert.equal(w.messages.length,1);
  t.document(t.getDocument().updateBlock('n1',{label:'SW_MASTER'}));assert.equal(t.ui.getSnapshot().processed,1);
  t.document(t.getDocument().updateBlock('n1',{active:true}));assert.equal(t.ui.getSnapshot(),null);assert.equal(w.terminated,true);
  w.reply({frames:[b],analysis:{status:'stable'}});assert.equal(t.ui.getSnapshot(),null);
 }finally{t.close();}
});
test('generation rejects stale responses and reports worker failures',async()=>{
 const t=await setup();try{
  await t.start();const w=t.worker;
  w.handlers.message({data:{epoch:-1}});assert.equal(t.ui.getSnapshot(),null);
  w.reply({error:{message:'rejected'}});assert.match(t.statuses.at(-1)[0],/rejected/);
  t.click('sim-reset');await t.start();t.worker.handlers.error({message:'worker stopped'});assert.match(t.statuses.at(-1)[0],/worker stopped/);
  t.click('sim-reset');await t.start();t.worker.handlers.error({});assert.match(t.statuses.at(-1)[0],/Unable to generate/);
  WorkerDouble.failure='worker unavailable';t.click('sim-reset');await t.start();assert.match(t.statuses.at(-1)[0],/worker unavailable/);
 }finally{t.close();}
});
test('manual controls only accept supported inputs, preserve authoring data and export the entire generated signal',async()=>{
 const t=await setup();const originalURL=URL.createObjectURL;let exported;
 URL.createObjectURL=blob=>{exported=blob;return originalURL(blob);};
 try{
  t.click('sim-export');await t.start();const b=t.base();t.worker.reply({frames:[b],analysis:{status:'stable'}});
  t.click('sim-toggle');await t.start();assert.deepEqual(t.worker.messages[0].stimuli,[{blockId:'n1',active:true,afterStep:0}]);
  t.worker.reply({frames:[b,{...b,processed:1}],analysis:{status:'stable'}});t.click('sim-export');const saved=JSON.parse(await exported.text());assert.equal(saved.processed,1);assert.equal(saved.cycle.status,'stable');assert.equal(t.ui.getSnapshot().processed,1);
  t.ui.activate(false);await t.start();assert.equal(t.worker.messages[0].stimuli.at(-1).active,false);
  t.worker.reply({frames:[b,{...b,processed:1},{...b,processed:2}],analysis:{status:'stable'}});
  const display=t.getDocument().snapshot().blocks.find(v=>v.type===479);t.select(display.id);t.$('sim-text-input').value='updated';t.click('sim-text-send');await t.start();assert.equal(t.worker.messages[0].stimuli.at(-1).text,'updated');
  t.worker.reply({frames:[b],analysis:{status:'stable'}});assert(t.$('sim-toggle').hidden);t.click('sim-toggle');assert.equal(t.worker.messages.length,1);
  t.select(null);t.click('sim-toggle');t.click('sim-text-send');t.$('sim-breakpoint').dispatchEvent(new Event('change'));assert.equal(t.$('runtime-identity').textContent,'No block selected');
  t.select('n1');t.click('sim-text-send');assert.equal(t.getDocument().block('n1').active,false);
 }finally{URL.createObjectURL=originalURL;t.close();}
});
test('invalid cursor indices cannot corrupt playback and delayed recording can be played',async()=>{
 const t=await setup();try{
  Object.defineProperty(t.$('sim-cursor'),'value',{configurable:true,writable:true,value:'bad'});t.$('sim-cursor').dispatchEvent(new Event('input'));delete t.$('sim-cursor').value;
  t.click('sim-run');await t.start();const b=t.base();t.worker.reply({frames:[b],analysis:{status:'running'}});assert.equal(t.$('sim-pause').disabled,false);
  await new Promise(r=>setTimeout(r,340));t.worker.reply({frames:[{...b,processed:1}],analysis:{status:'stable'}});await new Promise(r=>setTimeout(r,340));assert.equal(t.ui.getSnapshot().processed,1);t.click('sim-pause');t.click('sim-step');
  t.$('sim-cursor').value='-1';t.$('sim-cursor').dispatchEvent(new Event('input'));
  t.click('sim-reset');t.click('sim-step');assert.equal(t.ui.getSnapshot(),null);
  await t.start();t.worker.reply({error:{message:'fail'}});t.click('sim-step');await t.start();t.worker.reply({frames:[],analysis:{status:'running'}});
  t.worker.reply({frames:[b],analysis:{status:'stable'}});assert.equal(t.ui.getSnapshot().processed,0);
 }finally{t.close();}
});
test('overlay and trace DOM expose runtime facts without accepting markup',async()=>{
 const t=await setup();try{
  t.$('diagram').insertAdjacentHTML('beforeend','<svg></svg>');const node=document.createElementNS('http://www.w3.org/2000/svg','g');node.dataset.blockId='unknown';t.$('diagram').querySelector('svg').append(node);
  t.click('sim-reset');await t.start();const b=t.base();b.analysis.displayLinks=[{sourceId:'n1',triggerId:'n2'},{sourceId:'n1',triggerId:'n2'}];
  b.analysis.rail={cycles:[['n1','n2']],controllers:[{id:'n1',activeActivators:1,activators:2,railIds:['n2']}]};
  b.analysis.diagnostics=[{code:'E_X',message:'<script>bad</script>',severity:'error'},{code:'W_X',message:'warning',severity:'warning'}];
  b.trace=[{at:1,event:1,blockId:'n1',kind:'signal',before:{active:false},after:{active:true},writes:[],diagnostics:[]},{at:2,event:2,blockId:'n2',kind:'text',before:{active:true},after:{active:false},cause:'n1',edgeId:'e1',writes:[{sourceId:'n1',blockId:'n2',after:'x'.repeat(130)},{sourceId:'n1',blockId:'n2',after:'short'},{sourceId:'n1',blockId:'n2',after:''},{sourceId:'n1',blockId:'n2',after:'four'}],diagnostics:[{message:'diagnostic'}]}];
  t.worker.reply({frames:[b],analysis:{status:'stable'}});assert.equal(t.$('diagram').querySelectorAll('[data-spatial-overlay]').length,1);assert.equal(t.$('sim-diagnostics').querySelectorAll('script').length,0);assert.match(t.$('sim-trace').textContent,/more writes/);assert.equal(t.$('sim-trace').querySelectorAll('[aria-current]').length,1);
  t.$('sim-text-input').focus();t.$('sim-text-input').value='typing';t.ui.refresh();assert.equal(t.$('sim-text-input').value,'typing');
  t.mode('layer');t.$('diagram').innerHTML='';t.ui.refresh();
  t.select(null);t.document(LogicDocument.create());assert.equal(t.$('sim-run').disabled,true);
 }finally{t.close();}
 const t2=await setup({callbacks:false});try{t2.ui.refresh();assert.equal(t2.ui.getSnapshot(),null);}finally{t2.close();}
});
