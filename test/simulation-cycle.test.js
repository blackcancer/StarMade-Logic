/** @fileoverview Independent periodicity and breakpoint protocol acceptance contracts. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,LogicSimulator,SimulationSession,defaultRailClock} from '../src/index.js';
import {SimulationCycleAnalysis} from '../src/simulation/SimulationCycleAnalysis.js';
import {EventQueue} from '../src/simulation/EventQueue.js';
const build=types=>types.reduce((doc,type,i)=>doc.addBlock({x:i*3,y:0,z:0},type),LogicDocument.create());
function finish(analysis){let report=analysis.report();while(report.status==='running')report=analysis.advance();return report;}

test('automatic worker next stops before a breakpoint while manual next explicitly crosses it',()=>{
 const session=new SimulationSession();session.handle({op:'load',project:build([405,405]).connect('n1','n2').snapshot()});
 session.handle({op:'send',blockId:'n1',active:true});session.handle({op:'breakpoints',ids:['n2']});
 let result=session.handle({op:'next',respectBreakpoints:true});assert.equal(result.snapshot.processed,1);
 result=session.handle({op:'next',respectBreakpoints:true});assert.equal(result.progress.reason,'breakpoint');assert.equal(result.snapshot.processed,1);assert.equal(result.snapshot.states[1].active,false);
 result=session.handle({op:'next'});assert.equal(result.snapshot.processed,2);assert.equal(result.snapshot.states[1].active,true);
 assert.throws(()=>session.handle({op:'next',respectBreakpoints:'yes'}),{code:'E_FORMAT'});
});

test('queue checkpoint is detached and retains exact timestamp/FIFO order',()=>{
 const queue=new EventQueue();queue.push({sequence:2,at:0});queue.push({sequence:1,at:0});queue.push({sequence:3,at:1});
 const copy=queue.snapshot();assert.deepEqual(copy.map(e=>e.sequence),[1,2,3]);copy[0].at=400;assert.equal(queue.peek().at,0);
});

test('cycle identity includes pending deadlines, order, current text and random state',()=>{
 const doc=build([405,407]).connect('n1','n2');
 const first=new LogicSimulator(doc),second=new LogicSimulator(doc);
 first.send('n1',true,0);second.send('n1',true,14);assert.notEqual(first.cycleSignature(),second.cycleSignature());
 first.step();second.step();assert.equal(first.cycleSignature(),second.cycleSignature(),'absolute clock offsets do not change future behavior');
 first.send('n1',false);second.send('n1',true);assert.notEqual(first.cycleSignature(),second.cycleSignature());
 const random=build([979]);const a=new LogicSimulator(random),b=new LogicSimulator(random);a.send('n1',false);a.step();assert.deepEqual(a.state('n1'),b.state('n1'));assert.notEqual(a.cycleSignature(),b.cycleSignature(),'identical visible random output does not prove a cycle');
 const texts=build([479]);const c=new LogicSimulator(texts),d=new LogicSimulator(texts);c.setText('n1','A');d.setText('n1','B');assert.notEqual(c.cycleSignature(),d.cycleSignature());c.step();d.step();assert.notEqual(c.cycleSignature(),d.cycleSignature());
});

test('signature keeps only live lineage memory and current delay/reset tokens',()=>{
 const doc=build([405,406,406,407,666]).connect('n1','n2').connect('n1','n3').connect('n1','n4').connect('n1','n5');
 const a=new LogicSimulator(doc),b=new LogicSimulator(doc);a.send('n1',true);b.send('n1',true,100);a.advance({maxEvents:5});b.advance({maxEvents:5});assert.equal(a.cycleSignature(),b.cycleSignature());
 a.send('n1',false);a.advance({maxEvents:5});assert.notEqual(a.cycleSignature(),b.cycleSignature());
 a.advance({maxEvents:100});b.advance({maxEvents:100});assert.equal(typeof a.cycleSignature(),'string');
 a.reset();assert.equal(a.cycleSignature(),new LogicSimulator(doc).cycleSignature());
});

test('default clock is eight transient events then a complete 56-event untimed contact cycle',()=>{
 const analysis=new SimulationCycleAnalysis(defaultRailClock(),{railPreview:true});const result=finish(analysis);
 assert.equal(result.status,'cycle');assert.equal(result.transientSteps,8);assert.equal(result.periodSteps,56);assert.equal(result.periodTicks,null);assert.equal(result.timeUnit,'rail-contact');
 const sim=new LogicSimulator(defaultRailClock(),{railPreview:true});let atStart;
 for(let i=0;i<64;i++){if(!sim.pending)sim.enterRail();sim.step();if(i===7)atStart=sim.cycleSignature();}
 assert.equal(sim.cycleSignature(),atStart);assert.deepEqual(analysis.advance(),result);result.periodSteps=0;assert.equal(analysis.report().periodSteps,56);
});

test('a NOT-delay oscillator has a 28-tick deterministic period after an explicit input',()=>{
 const doc=build([410,407]).connect('n1','n2').connect('n2','n1');
 const result=finish(new SimulationCycleAnalysis(doc,{stimuli:[{blockId:'n1',active:false}]}));
 assert.equal(result.status,'cycle');assert.equal(result.periodTicks,28);assert.equal(result.periodSteps,6);
 const idle=new SimulationCycleAnalysis(doc);assert.equal(idle.report().status,'stable');assert.match(idle.report().reason,/external input/);
});

test('analysis distinguishes blocked circuits, terminal faults and resource-limited searches',()=>{
 assert.equal(new SimulationCycleAnalysis(build([668,405]).connect('n1','n2')).report().status,'blocked');
 const limited=new SimulationCycleAnalysis(defaultRailClock(),{railPreview:true,maxSteps:1});assert.equal(finish(limited).status,'limit');
 assert.equal(new SimulationCycleAnalysis(defaultRailClock(),{railPreview:true,maxCharacters:1}).report().status,'limit');
 const large=build([979,410]).connect('n1','n2').connect('n2','n1');
 const iterations=new SimulationCycleAnalysis(large,{maxSteps:1000,stimuli:Array.from({length:128},(_,at)=>({blockId:'n1',active:true,at}))});
 assert.equal(iterations.advance().status,'running');assert.equal(finish(iterations).status,'stable');
 const fault=build([405,479,479]).moveBlock('n2',{x:1,y:0,z:0}).connect('n1','n3').setInitialText('n2','[REPLACEALL](a+)+[WITH]X').setInitialText('n3','aaa');
 assert.equal(finish(new SimulationCycleAnalysis(fault,{stimuli:[{blockId:'n1',active:true}]})).status,'fault');
 assert.equal(finish(new SimulationCycleAnalysis(build([479]),{stimuli:[{blockId:'n1',text:'fixture'}]})).status,'stable');
 assert.throws(()=>new SimulationCycleAnalysis(build([405]),{stimuli:'invalid'}),{code:'E_LIMIT'});
});

test('actual worker entry point starts, continues, and rejects uninitialized analysis requests',async()=>{
 let handler;const messages=[];globalThis.self={postMessage:message=>messages.push(message),addEventListener:(_,callback)=>{handler=callback;}};
 try{
  await import('../web/simulation-worker.js?cycle-contract');
  handler({});assert.equal(messages.at(-1).error.code,'E_FORMAT');
  handler({data:{op:'snapshot'}});assert.equal(messages.at(-1).error.code,'E_STATE');
  handler({data:{op:'load',project:build([405]).snapshot()}});assert.equal(messages.at(-1).snapshot.processed,0);
  handler({data:{op:'analyze',epoch:1}});assert.match(messages.at(-1).error.message,/Initialize/);
  handler({data:{op:'analyze',epoch:2,project:defaultRailClock().snapshot()}});assert.equal(messages.at(-1).analysis.periodSteps,56);assert.equal(messages.at(-1).epoch,2);
  handler({data:{op:'analyze',epoch:2}});assert.equal(messages.at(-1).analysis.status,'cycle');
 }finally{delete globalThis.self;}
});

test('dispatch-boundary inputs preserve every earlier event, then run before same-tick pending signals',()=>{
 const doc=build([405,405,405,479]).connect('n1','n2').connect('n1','n3');
 const initial=[{blockId:'n1',active:true}];
 const plain=new SimulationCycleAnalysis(doc,{stimuli:initial}),before=[plain.snapshot()];plain.advance(s=>before.push(s));
 assert.equal(before[1].pending,2);assert.equal(before[1].time,0);
 const changed=new SimulationCycleAnalysis(doc,{stimuli:[...initial,{afterStep:1,blockId:'n2',active:true},{afterStep:2,blockId:'n4',text:'at cursor'}]}),after=[changed.snapshot()];finishRecording(changed,after);
 assert.deepEqual(after.slice(0,2),before.slice(0,2));
 assert.equal(after[2].trace.at(-1).blockId,'n2');assert.equal(after[2].trace.at(-1).sourceId,null);assert.equal(after[2].time,0);assert.equal(after[2].states[1].active,true);
 assert.equal(after[3].states[3].text,'at cursor');assert.equal(after[3].trace.at(-1).kind,'text');
 assert.equal(after[4].trace.at(-1).sourceId,'n1');assert.equal(after[4].trace.at(-1).blockId,'n2');
 assert.equal(after[5].trace.at(-1).blockId,'n3');assert.equal(changed.report().status,'stable');
});
function finishRecording(analysis,frames){while(analysis.report().status==='running')analysis.advance(s=>frames.push(s));return analysis.report();}

test('a future intervention prevents an early repeated rail state from ending the forecast',()=>{
 const doc=defaultRailClock(),plain=new SimulationCycleAnalysis(doc,{railPreview:true}),old=[plain.snapshot()];finishRecording(plain,old);
 const changed=new SimulationCycleAnalysis(doc,{railPreview:true,stimuli:[{afterStep:120,blockId:'n14',active:true}]}),frames=[changed.snapshot()];const result=finishRecording(changed,frames);
 assert.deepEqual(frames.slice(0,65),old);assert.equal(frames[121].trace.at(-1).blockId,'n14');assert.equal(frames[121].trace.at(-1).sourceId,null);
 assert.equal(frames[121].states.find(s=>s.blockId==='n14').active,true);assert.equal(result.status,'cycle');assert(result.transientSteps>=121);assert.equal(result.periodSteps,56);
 assert.throws(()=>new SimulationCycleAnalysis(doc,{stimuli:[{afterStep:-1,blockId:'n14',active:true}]}),{code:'E_RANGE'});
 assert.throws(()=>new SimulationCycleAnalysis(doc,{stimuli:[{afterStep:0,at:0,blockId:'n14',active:true}]}),{code:'E_FORMAT'});
 const idle=new SimulationCycleAnalysis(build([405]),{stimuli:[{afterStep:2,blockId:'n1',active:true}]});assert.equal(idle.report().status,'stable');assert.match(idle.report().reason,/cannot reach|can reach/);
});

test('unsorted future stimuli are detached and scheduled by dispatch index including identical boundaries',()=>{
 const stimuli=[{afterStep:1,blockId:'n1',active:false},{afterStep:0,blockId:'n1',active:true},{afterStep:1,blockId:'n1',active:true}];
 const analysis=new SimulationCycleAnalysis(build([405]),{stimuli});stimuli[1].active=false;
 const frames=[];assert.equal(finishRecording(analysis,frames).steps,3);assert.deepEqual(frames.map(s=>s.states[0].active),[true,false,true]);
});
