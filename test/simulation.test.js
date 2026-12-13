/**
 * @fileoverview Source-derived simulation contracts and bounded-execution tests.
 * Expected states are specified independently of simulator output; these tests
 * are NOT observations from a running StarMade game.
 * @module simulation-tests
 * @author InitSysRev
 */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LogicDocument,LogicSimulator,CommandHistory,analyzeCircuit,simulationFingerprint,
  blockBehavior,behaviorCatalogue,SERVER_TICK_MILLISECONDS,DELAY_TICKS,applyDisplayOperation,javaTrim,SimulationSession,readScenario,runScenario } from '../src/index.js';
import { EventQueue } from '../src/simulation/EventQueue.js';
import { evaluateDisplayExpression } from '../src/simulation/DisplayExpressions.js';
import { normalizeSimulationFault } from '../src/simulation/LogicSimulator.js';

/** @param {number[]} types Native block IDs. @returns {LogicDocument} Simple spatially separated fixture. */
function blocks(types) {
  let doc = LogicDocument.create('Synthetic simulation fixture');
  for (let i=0;i<types.length;i++) doc = doc.addBlock({x:i*3,y:0,z:0},types[i]);
  return doc;
}
/** @param {LogicSimulator} sim Runtime. @returns {object} Stop reason after a bounded run. */
function drain(sim) { return sim.advance({maxEvents:1000}); }
/** @returns {LogicDocument} One adjacent source and two remote target Displays. */
function displayCircuit() {
  let doc = blocks([405,479,479,479]);
  doc = doc.moveBlock('n2',{x:1,y:0,z:0}).connect('n1','n3').connect('n1','n4');
  return doc.setInitialText('n2','[ADD]!').setInitialText('n3','A').setInitialText('n4','B');
}
/** @param {object} patch Scenario changes. @returns {object} Minimal assertion-bearing scenario. */
function scenario(patch = {}) {
  return {format:'starmade-logic-scenario',schemaVersion:2,timeUnit:'server-tick',name:'Fixture',until:1000,
    stimuli:[{at:0,blockId:'n1',active:true}],assertions:[{id:'a',at:0,blockId:'n2',active:true}],invariants:[],...patch};
}

test('catalogue definitions are immutable and unknown types are not wires',() => {
  assert.equal(SERVER_TICK_MILLISECONDS,37); assert.equal(DELAY_TICKS,14);
  assert.equal(blockBehavior(408).kind,'and'); assert.equal(blockBehavior(999).supported,false);
  assert.equal(blockBehavior(406).supported,true); assert.equal(blockBehavior(666).supported,true);
  assert.equal(blockBehavior(979).supported,true); assert.ok(behaviorCatalogue().length >= 10);
  assert.throws(() => { behaviorCatalogue()[0].name = 'corrupted'; });
  assert.throws(() => behaviorCatalogue().push({}));
});

test('heap handles empty, singleton, equal deadlines and arbitrary insertion order',() => {
  const queue = new EventQueue(); assert.equal(queue.pop(),undefined); assert.equal(queue.peek(),undefined);
  const events = Array.from({length:300},(_,i) => ({sequence:i+1,at:(i*37)%17,kind:'signal',blockId:'a',active:false,text:null,sourceId:null,edgeId:null,cause:null,deferred:false}));
  for (const event of events) queue.push(event);
  const sorted = [...events].sort((a,b) => a.at-b.at || a.sequence-b.sequence);
  for (const event of sorted) { assert.equal(queue.peek(),event); assert.equal(queue.pop(),event); }
  assert.equal(queue.size,0);
});

test('copy, absent versus empty data, mixed-case ADD and UTF-16 DEL',() => {
  assert.equal(applyDisplayOperation(null,'old').text,'[no data]');
  assert.equal(applyDisplayOperation('',null).text,'');
  assert.equal(applyDisplayOperation('new','old').text,'new');
  assert.equal(applyDisplayOperation('[aDd] world','Hello').text,'Hello world');
  assert.equal(applyDisplayOperation('[DEL] 2','abcd').text,'ab');
  assert.equal(applyDisplayOperation('[DEL] +20','abcd').text,'');
  assert.equal(applyDisplayOperation('[DEL] -0','abcd').text,'abcd');
  assert.equal(applyDisplayOperation('[DEL] 1','😀').text,'\uD83D');
  assert.equal(applyDisplayOperation('[DEL] 0',null).text,'');
  assert.equal(javaTrim('\0 \t a \r\n'),'a'); assert.equal(javaTrim('\u00a0a\u00a0'),'\u00a0a\u00a0');
});

test('invalid deletion retains previous text and returns a syntax diagnostic',() => {
  for (const operand of ['','1.2','-1','2147483648','NaN','1e3','+','999999999999999999999999','\u00a01']) {
    const result = applyDisplayOperation(`[DEL] ${operand}`,'old');
    assert.equal(result.text,'old'); assert.equal(result.diagnostic.code,'W_DISPLAY_SYNTAX');
  }
});

test('literal replacement matches Java split/trim behavior without regex backtracking',() => {
  assert.equal(applyDisplayOperation('[REPLACEFIRST]ab[WITH]Z','abab').text,'Zab');
  assert.equal(applyDisplayOperation('[REPLACEALL]ab[with]Z','abab').text,'ZZ');
  assert.equal(applyDisplayOperation('[REPLACEALL]ab[WITH]Z','other').text,'other');
  assert.equal(applyDisplayOperation('[REPLACEFIRST]ab[WITH]Z','other').text,'other');
  assert.equal(applyDisplayOperation('[REPLACEALL]ab[WITH]Z[WITH]ignored','ab').text,'Z');
  assert.equal(applyDisplayOperation('[REPLACEALL]ab[WITH]Z[WITH]','ab').text,'Z');
  assert.equal(applyDisplayOperation('[REPLACEALL]ab[WITH]','old').text,'old');
  assert.equal(applyDisplayOperation('[REPLACEFIRST] missing','old').diagnostic.code,'W_DISPLAY_SYNTAX');
  assert.equal(applyDisplayOperation('[REPLACEFIRST]  ','old').text,'old');
  assert.equal(applyDisplayOperation('[REPLACEALL]ab[WITH][WITH]z','ab').text,'');
});

test('unsupported regex is never approximated',() => {
  for (const source of ['[REPLACEALL](a+)+[WITH]x','[REPLACEFIRST]a[WITH]$1',
    '[REPLACEFIRST]a[WITH]\\1','[REPLACEALL][WITH]x']) {
    assert.throws(() => applyDisplayOperation(source,'old'),error => error.code === 'E_UNSUPPORTED');
  }
});

test('Display budgets reject expansion before allocating an unbounded result',() => {
  assert.throws(() => applyDisplayOperation('[REPLACEALL]a[WITH]'+ 'x'.repeat(50000),'a'.repeat(50000)),error => error.code === 'E_LIMIT');
  assert.throws(() => applyDisplayOperation('[ADD]x','a',{maxCharacters:1}),error => error.code === 'E_LIMIT');
  assert.throws(() => applyDisplayOperation('a\nb','',{maxLines:1}),error => error.code === 'E_LIMIT');
  for (const args of [[3,'x'],['x',3],['x','y',{bad:true}],['x','y',{maxCharacters:0}],['x','y',{maxLines:0}]]) {
    assert.throws(() => applyDisplayOperation(...args));
  }
});

test('analysis derives spatial Display links, not fictitious Display-origin wires',() => {
  const doc = displayCircuit(); const report = analyzeCircuit(doc);
  assert.equal(report.canSimulate,true); assert.equal(report.displayLinks.length,2);
  assert.equal(report.displayLinks[0].sourceId,'n2');
  assert.equal(report.displayLinks[0].triggerId,'n1');
  assert.equal(report.displayLinks[0].targetId,'n3');
  assert.equal(analyzeCircuit(doc.connect('n2','n3')).canSimulate,false);
  assert.ok(analyzeCircuit(doc.connect('n1','n2')).diagnostics.some(item => item.code === 'E_DISPLAY_SELF_WRITE'));
  assert.ok(analyzeCircuit(doc.moveBlock('n2',{x:2,y:0,z:0})).diagnostics.some(item => item.code === 'E_DISPLAY_SOURCE_MISSING'));
  const two = doc.addBlock({x:0,y:1,z:0},479);
  assert.ok(analyzeCircuit(two).diagnostics.some(item => item.code === 'E_DISPLAY_SOURCE_AMBIGUOUS'));
});

test('preflight blocks unknown connected types, external endpoints and duplicate edges',() => {
  let doc = blocks([405,999]);
  assert.equal(analyzeCircuit(doc).canSimulate,true);
  assert.equal(analyzeCircuit(doc).diagnostics[0].code,'W_PASSIVE_BLOCK');
  doc = doc.connect('n1','n2'); assert.equal(analyzeCircuit(doc).canSimulate,false);
  const external = blocks([405]).snapshot();
  external.connections.push({id:'g',target:{x:30,y:0,z:0},controllers:[{id:'e',position:{x:0,y:0,z:0}}]});
  assert.ok(analyzeCircuit(new LogicDocument(external)).diagnostics.some(item => item.code === 'E_EXTERNAL_SIGNAL'));
  assert.equal(new LogicSimulator(new LogicDocument(external)).status,'blocked');
  const duplicate = blocks([405,405]).connect('n1','n2').snapshot();
  duplicate.connections[0].controllers.push({id:'duplicate',position:{x:0,y:0,z:0}});
  assert.ok(analyzeCircuit(new LogicDocument(duplicate)).diagnostics.some(item => item.code === 'E_DUPLICATE_SIGNAL'));
  const profile = blocks([405]).snapshot(); profile.profile = 'another-profile';
  assert.equal(new LogicSimulator(new LogicDocument(profile)).status,'blocked');
  assert.throws(() => analyzeCircuit({}));
});

test('simulation identity ignores layout, labels, names and next-ID allocation',() => {
  const doc = blocks([405]); const original = simulationFingerprint(doc);
  assert.equal(simulationFingerprint(doc.rename('Another').updateBlock('n1',{label:'A',layout:{x:20,y:100}})),original);
  assert.notEqual(simulationFingerprint(doc.moveBlock('n1',{x:1,y:0,z:0})),original);
  assert.notEqual(simulationFingerprint(doc.setInitialText('n1','text')),original);
  assert.notEqual(simulationFingerprint(doc.updateBlock('n1',{active:true})),original);
});

for (const [type,label,formula] of [[408,'AND',(a,b)=>a&&b],[409,'OR',(a,b)=>a||b]]) {
  for (const a of [false,true]) for (const b of [false,true]) {
    test(`${label} reads current upstream states (${a}, ${b})`,() => {
      let doc = blocks([405,405,type,405]).connect('n1','n3').connect('n2','n3').connect('n3','n4');
      doc = doc.updateBlock('n1',{active:a}).updateBlock('n2',{active:b});
      const sim = new LogicSimulator(doc);
      sim.send('n3',b); drain(sim);
      assert.equal(sim.state('n3').active,formula(a,b)); assert.equal(sim.state('n4').active,formula(a,b));
    });
  }
}

test('NOT, flip-flop and activation propagation use received events and suppress unchanged outputs',() => {
  const doc = blocks([405,410,405,667]).connect('n1','n2').connect('n2','n3');
  const sim = new LogicSimulator(doc);
  sim.send('n2',false); drain(sim); assert.equal(sim.state('n3').active,true);
  sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').active,false);
  sim.send('n4',true); drain(sim); assert.equal(sim.state('n4').active,true);
  sim.send('n4',false); drain(sim); assert.equal(sim.state('n4').active,true);
  sim.send('n4',true); drain(sim); assert.equal(sim.state('n4').active,false);
  const processed = sim.processed; sim.send('n1',true); drain(sim); assert.equal(sim.processed,processed+1);
  assert.equal(sim.status,'idle'); assert.equal(sim.step(),null);
});

test('same-time stimuli retain FIFO order and traces carry causal links',() => {
  const sim = new LogicSimulator(blocks([405,405]).connect('n1','n2'));
  const event = sim.send('n1',true);
  const first = sim.step(); assert.equal(first.event,event); assert.equal(sim.state('n2').active,false);
  const second = sim.step(); assert.equal(second.cause,event); assert.equal(second.sourceId,'n1');
  assert.equal(sim.state('n2').active,true);
  first.after.active = false; second.after.active = false;
  assert.equal(sim.trace()[0].after.active,true); assert.equal(sim.state('n2').active,true);
});

test('Display writes use current source text and never mutate persisted documents or dirty state',() => {
  const doc = displayCircuit(); const saved = doc.snapshot(); const history = new CommandHistory(doc);
  const sim = new LogicSimulator(doc); sim.setText('n2','[ADD]?'); sim.send('n1',true); drain(sim);
  assert.equal(sim.state('n3').text,'A?'); assert.equal(sim.state('n4').text,'B?');
  assert.equal(sim.trace()[1].writes.length,2); assert.equal(sim.trace()[1].writes[0].sourceId,'n2');
  sim.send('n1',false); drain(sim); assert.equal(sim.state('n3').text,'A?');
  sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').text,'A??');
  assert.deepEqual(doc.snapshot(),saved); assert.equal(history.dirty,false);
  sim.reset(); assert.equal(sim.state('n3').text,'A'); assert.equal(sim.time,0); assert.equal(sim.processed,0); assert.equal(sim.pending,0); assert.deepEqual(sim.trace(),[]);
});

test('Display source absence, syntax retention, NOT eligibility and no falling-edge writes',() => {
  let doc = displayCircuit().setInitialText('n2',null); let sim = new LogicSimulator(doc);
  sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').text,'[no data]');
  doc = displayCircuit().setInitialText('n2','[DEL] invalid'); sim = new LogicSimulator(doc);
  sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').text,'A'); assert.equal(sim.trace()[0].diagnostics.length,2);
  doc = displayCircuit().updateBlock('n1',{type:410}); sim = new LogicSimulator(doc);
  sim.send('n1',false); drain(sim); assert.equal(sim.state('n3').text,'A!');
  sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').text,'A!');
  doc = displayCircuit().updateBlock('n1',{type:667}); sim = new LogicSimulator(doc);
  sim.send('n1',true); drain(sim); sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').text,'A!');
  doc = displayCircuit().setInitialText('n3',null); sim = new LogicSimulator(doc);
  sim.send('n1',true); drain(sim); assert.equal(sim.state('n3').text,'!');
});

test('a rejected fan-out write rolls back the triggering activation and all earlier targets',() => {
  const doc = displayCircuit().setInitialText('n4','LONG');
  const sim = new LogicSimulator(doc,{displayBudgets:{maxCharacters:4}});
  sim.send('n1',true); const progress = drain(sim);
  assert.equal(progress.reason,'fault'); assert.equal(sim.status,'fault');
  assert.equal(sim.state('n1').active,false); assert.equal(sim.state('n3').text,'A'); assert.equal(sim.state('n4').text,'LONG');
  assert.equal(sim.trace()[0].writes.length,0); assert.equal(sim.fault().code,'E_LIMIT');
  assert.throws(() => sim.send('n1',false),error => error.code === 'E_STATE');
  assert.equal(drain(sim).reason,'fault');
  sim.reset(); assert.equal(sim.status,'idle');
});

test('Display arithmetic evaluates x and reports syntax without eval',() => {
  let sim = new LogicSimulator(displayCircuit().setInitialText('n2','[=]x+1').setInitialText('n3','2').setInitialText('n4','9'));
  sim.send('n1',true); sim.step(); assert.equal(sim.state('n3').text,'3'); assert.equal(sim.state('n4').text,'10');
  sim = new LogicSimulator(displayCircuit().setInitialText('n2','[=]bad('));
  sim.send('n1',true); sim.step(); assert.equal(sim.state('n3').text,'A');
  assert.equal(sim.trace()[0].diagnostics[0].code,'W_DISPLAY_EXPRESSION');
});

test('Display expression parser follows native operator order, functions and limits',() => {
  assert.equal(evaluateDisplayExpression('2+3*4'),14);
  assert.throws(()=>evaluateDisplayExpression('2^3^2'));
  assert.equal(evaluateDisplayExpression('-2^2'),4);
  assert.equal(evaluateDisplayExpression('sin(30)+max(2,3)+x',{x:1}),4.5);
  assert.equal(evaluateDisplayExpression('clamp(0,10)',{x:15}),10);
  assert.equal(evaluateDisplayExpression('clamp(0,10)'),0);
  assert.equal(evaluateDisplayExpression('round(-1.5)'),-1);
  assert.equal(evaluateDisplayExpression('mod(7,3)'),1);
  assert.equal(evaluateDisplayExpression('7%3+8/2-1'),4);
  assert.equal(evaluateDisplayExpression('pi+e'),Math.PI+Math.E);
  const unaryFunctions = ['cos(0)','tan(0)','asin(0)','acos(1)','atan(0)','abs(-2)','floor(1.9)','ceil(1.1)','sqrt(9)'];
  const expected = [1,0,0,0,0,2,1,2,3];
  unaryFunctions.forEach((expression,index)=>assert.equal(evaluateDisplayExpression(expression),expected[index]));
  assert.equal(evaluateDisplayExpression('atan2(0,1)'),0);
  assert.equal(evaluateDisplayExpression('min(2,3)'),2);
  assert.equal(evaluateDisplayExpression('pow(2,3)'),8);
  assert.ok(Number.isNaN(evaluateDisplayExpression('mod(1,0)')));
  assert.equal(evaluateDisplayExpression('(2+3)*4'),20);
  assert.equal(evaluateDisplayExpression(' .5 + 1 '),1.5);
  assert.throws(()=>evaluateDisplayExpression('\u00a01'));
  for (const bad of ['sin(','nope(1)','1..2','!','((((((((((((((((((((((((((((((((((1))))))))))))))))))))))))))))))))))']) assert.throws(()=>evaluateDisplayExpression(bad));
  for (const invalid of ['abc','1/0','min(1)','1+', '(1','1 2','pow(1,2,3)','x'.repeat(257)]) {
    if (invalid === '1/0') assert.ok(Number.isNaN(evaluateDisplayExpression(invalid)));
    else assert.throws(()=>evaluateDisplayExpression(invalid));
  }
});

test('unexpected execution errors retain a stable simulation fault code',() => {
  assert.deepEqual(normalizeSimulationFault(new Error('unexpected'),7),{code:'E_SIMULATION',message:'unexpected',event:7});
});

test('Display operation validates variables and reports non-finite arithmetic',() => {
  assert.throws(()=>applyDisplayOperation('a','',{},null),error=>error.code==='E_FORMAT');
  assert.throws(()=>applyDisplayOperation('[=]x','',{}, {bad:1}),error=>error.code==='E_FORMAT');
  assert.equal(applyDisplayOperation('[=]1/0','old').diagnostic.code,'W_DISPLAY_EXPRESSION');
  assert.equal(applyDisplayOperation('[=]x+1','NaN').diagnostic.code,'W_DISPLAY_EXPRESSION');
  assert.equal(applyDisplayOperation('[=]x+1','bad').text,'1');
  assert.equal(applyDisplayOperation('[=]x+1','2.5').text,'3.5');
  assert.equal(applyDisplayOperation('[=]x*2','9223372036854775808').text,'9223372036854775807');
  assert.equal(applyDisplayOperation('[=]x*2','-9223372036854775808').text,'-9223372036854775808');
  assert.equal(Object.getPrototypeOf(applyDisplayOperation('[set:__proto__=safe]','').variables),null);
  const many=Object.fromEntries(Array.from({length:1024},(_,i)=>[`v${i}`,'1']));
  assert.throws(()=>applyDisplayOperation('[set:overflow=1]','',{},many),error=>error.code==='E_LIMIT');
});

test('Display variable tags feed later expression writes and reset with the session',() => {
  const doc = displayCircuit().setInitialText('n2','[set:score=7]');
  const sim = new LogicSimulator(doc);
  sim.send('n1',true); drain(sim);
  assert.equal(sim.snapshot().displayVariables.score,'7');
  sim.setText('n2','[=]score+x'); sim.setText('n3','2'); sim.send('n1',false); sim.send('n1',true); drain(sim);
  assert.equal(sim.state('n3').text,'9');
  sim.setText('n2','[unset:score]'); sim.send('n1',false); sim.send('n1',true); drain(sim);
  assert.equal(sim.snapshot().displayVariables.score,undefined);
  sim.reset(); assert.deepEqual(sim.snapshot().displayVariables,{});
});

test('delay schedules at the first nominal server tick after 500 ms and coalesces delegated inputs',() => {
  const doc = blocks([405,407,405]).connect('n1','n2').connect('n2','n3');
  let sim = new LogicSimulator(doc); sim.send('n1',true);
  sim.advance({until:13}); assert.equal(sim.time,13); assert.equal(sim.state('n3').active,false);
  sim.advance({until:14}); assert.equal(sim.state('n3').active,true);
  sim = new LogicSimulator(doc); sim.send('n1',true,0); sim.send('n1',false,3); drain(sim);
  assert.equal(sim.time,17); assert.equal(sim.state('n3').active,false); assert.ok(sim.trace().some(item=>item.kind==='cancelled'));
  sim = new LogicSimulator(doc); sim.send('n2',true); drain(sim); assert.equal(sim.time,0); assert.equal(sim.state('n3').active,true);
});

test('button emits the rising signal then auto-resets without a falling output',() => {
  const sim = new LogicSimulator(blocks([666,405]).connect('n1','n2'));
  sim.send('n1',true);
  sim.advance({until:13});
  assert.equal(sim.state('n1').active,true); assert.equal(sim.state('n2').active,true);
  sim.advance({until:14});
  assert.equal(sim.state('n1').active,false); assert.equal(sim.state('n2').active,true);
  assert.equal(sim.trace().at(-1).kind,'reset');
  sim.send('n1',true,16); sim.send('n1',false,18); sim.send('n1',true,19);
  sim.advance({until:30});
  assert.equal(sim.state('n1').active,true);
  assert.ok(sim.trace().some(item=>item.kind==='cancelled'));
  sim.advance({until:33}); assert.equal(sim.state('n1').active,false);
  sim.reset(); assert.equal(sim.state('n1').active,false);
});

test('non-repeating delay accepts distinct roots and rejects repeated lineage',() => {
  const doc = blocks([405,406,405]).connect('n1','n2').connect('n2','n3');
  const sim = new LogicSimulator(doc);
  sim.send('n1',true); sim.advance({until:13});
  assert.equal(sim.state('n2').active,false);
  sim.advance({until:14}); assert.equal(sim.state('n3').active,true);
  sim.send('n1',false,16); sim.advance({until:30}); assert.equal(sim.state('n3').active,false);
  sim.send('n2',true,32); sim.advance({until:32}); assert.equal(sim.state('n3').active,true);
  sim.reset(); assert.equal(sim.time,0);
  const loop = new LogicSimulator(blocks([405,406]).connect('n1','n2').connect('n2','n1'));
  loop.send('n1',true); loop.advance({maxEvents:100,until:27});
  assert.equal(loop.status,'idle');
  const convergent = blocks([405,405,405,406]).connect('n1','n2').connect('n1','n3').connect('n2','n4').connect('n3','n4');
  const repeated = new LogicSimulator(convergent); repeated.send('n1',true); drain(repeated);
  assert.equal(repeated.trace().filter(item=>item.blockId==='n4' && item.kind==='delay').length,1);
  assert.equal(repeated.trace().filter(item=>item.blockId==='n4' && item.kind==='cancelled').length,1);
});

test('random block uses reproducible seeded 50 percent draws',() => {
  const doc = blocks([979,405]).connect('n1','n2');
  const first = new LogicSimulator(doc,{randomSeed:1});
  const second = new LogicSimulator(doc,{randomSeed:1});
  for (let i=0;i<12;i++) { first.send('n1',true); second.send('n1',true); }
  drain(first); drain(second);
  assert.deepEqual(first.trace(),second.trace());
  assert.equal(first.state('n2').active,second.state('n2').active);
  first.reset(); first.send('n1',true); first.step();
  assert.equal(first.state('n1').active,false); // first LCG draw is below one half
  assert.throws(()=>new LogicSimulator(doc,{randomSeed:-1}));
});

test('faults on delay time overflow, queue expansion and session runaway are bounded',() => {
  let sim = new LogicSimulator(blocks([405,407]).connect('n1','n2'));
  sim.send('n1',true,Number.MAX_SAFE_INTEGER); drain(sim); assert.equal(sim.fault().code,'E_RANGE');
  sim = new LogicSimulator(blocks([405,405,405]).connect('n1','n2').connect('n1','n3'),{maxPending:1});
  sim.send('n1',true); sim.step(); assert.equal(sim.fault().code,'E_QUEUE_LIMIT'); assert.equal(sim.state('n1').active,false);
  sim = new LogicSimulator(blocks([410]).connect('n1','n1'),{maxEvents:8,traceLimit:2});
  sim.send('n1',false); assert.equal(sim.advance({maxEvents:3}).reason,'budget');
  drain(sim); assert.equal(sim.fault().code,'E_EVENT_LIMIT'); assert.equal(sim.processed,9);
  assert.equal(sim.trace().length,2); assert.equal(sim.snapshot().droppedTrace,7); assert.equal(sim.snapshot(0).trace.length,0);
});

test('breakpoints pause before dispatch and stepping bypasses them',() => {
  const sim = new LogicSimulator(blocks([405,405]).connect('n1','n2'));
  sim.setBreakpoints(['n2']); sim.send('n1',true);
  assert.equal(drain(sim).reason,'breakpoint'); assert.equal(sim.state('n2').active,false);
  sim.step(); assert.equal(sim.state('n2').active,true);
  sim.reset(); assert.deepEqual(sim.snapshot().breakpoints,['n2']);
  assert.throws(() => sim.setBreakpoints(['missing'])); assert.throws(() => sim.setBreakpoints('n1'));
});

test('invalid simulator inputs and bounded snapshot requests are rejected',() => {
  assert.throws(() => new LogicSimulator({})); assert.throws(() => new LogicSimulator(blocks([405]),{maxPending:0}));
  assert.throws(() => new LogicSimulator(blocks([405]),{displayBudgets:{maxLines:0}}));
  const sim = new LogicSimulator(blocks([405,479,999]),{maxPending:1,traceLimit:1});
  assert.throws(() => sim.send('missing',true)); assert.throws(() => sim.send('n2',true)); assert.throws(() => sim.send('n3',true));
  assert.throws(() => sim.send('n1',1)); assert.throws(() => sim.send('n1',true,-1));
  assert.throws(() => sim.setText('n1','text')); assert.throws(() => sim.setText('n2',42));
  assert.throws(() => sim.advance({maxEvents:0})); assert.throws(() => sim.advance({until:-1}));
  assert.throws(() => sim.snapshot(2)); sim.setText('n2',null); assert.throws(() => sim.send('n1',true)); sim.step();
  assert.equal(sim.snapshot().trace.length,1);
  const report = sim.analysis(); report.canSimulate = false; assert.equal(sim.analysis().canSimulate,true);
  const blocked = new LogicSimulator(blocks([405,999]).connect('n1','n2'));
  assert.equal(drain(blocked).reason,'blocked'); assert.throws(()=>blocked.step());
});

test('worker protocol loads, sends, steps, batches, updates text and resets',() => {
  const session = new SimulationSession(); assert.throws(()=>session.handle({op:'snapshot'}));
  let response = session.handle({op:'load',project:displayCircuit().snapshot(),epoch:1,requestId:1});
  assert.equal(response.snapshot.status,'idle');
  session.handle({op:'text',blockId:'n2',text:'Copied'});
  session.handle({op:'send',blockId:'n1',active:true}); session.handle({op:'step'});
  response = session.handle({op:'batch'}); assert.equal(response.snapshot.states.find(item=>item.blockId==='n3').text,'Copied');
  session.handle({op:'breakpoints',ids:['n1']}); assert.equal(session.handle({op:'snapshot'}).snapshot.breakpoints.length,1);
  session.handle({op:'reset'}); assert.equal(session.handle({op:'snapshot'}).snapshot.time,0);
  assert.throws(()=>session.handle({op:'invalid'})); assert.throws(()=>session.handle({op:'snapshot',epoch:-1}));
  assert.throws(()=>session.handle({op:'snapshot',requestId:-1}));
});

test('scenarios report pass/fail and retain observations without modifying the project',() => {
  const doc = blocks([405,405]).connect('n1','n2'); const original = doc.snapshot();
  let result = runScenario(doc,scenario()); assert.equal(result.status,'pass'); assert.equal(result.nativeGameQualified,false); assert.equal(result.final.time,1000);
  assert.equal(result.timeUnit,'server-tick'); assert.equal(result.final.timeUnit,'server-tick');
  assert.deepEqual(doc.snapshot(),original);
  result = runScenario(doc,scenario({assertions:[{id:'a',at:0,blockId:'n2',active:false}]})); assert.equal(result.status,'fail');
  assert.equal(readScenario(JSON.stringify(scenario())).format,'starmade-logic-scenario');
  assert.throws(()=>readScenario(JSON.stringify({...scenario(),schemaVersion:1,timeUnit:undefined})),error=>error.code==='E_FORMAT');
});

test('scenarios observe text stimuli, absent text and sorted deadlines',() => {
  const doc = displayCircuit();
  const result = runScenario(doc,scenario({stimuli:[{at:0,blockId:'n2',text:'NEXT'},{at:10,blockId:'n1',active:true}],
    assertions:[{id:'later',at:100,blockId:'n3',text:'NEXT'},{id:'earlier',at:0,blockId:'n3',text:'A'}]}));
  assert.equal(result.status,'pass'); assert.equal(result.assertions[0].id,'earlier');
  assert.equal(runScenario(doc,scenario({stimuli:[{at:0,blockId:'n2',text:null}],assertions:[{id:'no-data',at:0,blockId:'n2',text:null}]})).status,'pass');
});

test('invariants detect initial and transient violations even if the final state is valid',() => {
  const doc = blocks([405,405]);
  let result = runScenario(doc,scenario({until:0,stimuli:[{at:0,blockId:'n1',active:true},{at:0,blockId:'n2',active:true},{at:0,blockId:'n2',active:false}],
    assertions:[{id:'final-safe',at:0,blockId:'n2',active:false}],invariants:[{id:'mutex',kind:'not-both-active',blockIds:['n1','n2']}]}));
  assert.equal(result.status,'fail'); assert.equal(result.assertions[0].status,'pass'); assert.equal(result.invariants[0].event,2);
  result = runScenario(doc.updateBlock('n1',{active:true}).updateBlock('n2',{active:true}),scenario({stimuli:[],assertions:[],invariants:[{id:'initial',kind:'not-both-active',blockIds:['n1','n2']}]}));
  assert.equal(result.status,'fail'); assert.equal(result.invariants[0].event,0);
  result = runScenario(doc,scenario({assertions:[],invariants:[{id:'ok',kind:'not-both-active',blockIds:['n1','n2']}]})); assert.equal(result.status,'pass');
});

test('blocked/faulted scenarios do not mark pending assertions or invariants as passed',() => {
  const unsupported = blocks([405,999]).connect('n1','n2');
  let result = runScenario(unsupported,scenario({invariants:[{id:'mutex',kind:'not-both-active',blockIds:['n1','n2']}]}));
  assert.equal(result.status,'blocked'); assert.equal(result.assertions[0].status,'blocked');
  result = runScenario(displayCircuit().setInitialText('n2','[REPLACEALL](a+)+[WITH]x'),scenario({assertions:[{id:'not-run',at:10,blockId:'n3',text:'a'}],invariants:[{id:'mutex',kind:'not-both-active',blockIds:['n1','n3']}]}));
  assert.equal(result.status,'blocked'); assert.equal(result.invariants[0].status,'blocked'); assert.ok(result.blockedReason.includes('literal Display subset'));
  const loop = blocks([410,405]).connect('n1','n1');
  result = runScenario(loop,scenario({stimuli:[{at:0,blockId:'n1',active:false}]}),{maxEvents:3}); assert.equal(result.status,'blocked');
});

test('scenario validation rejects malformed payloads, schemas, times and references',() => {
  const doc = blocks([405,405]);
  for (const value of [scenario({format:'wrong'}),scenario({until:-1}),scenario({extra:1}),scenario({stimuli:[{at:0,blockId:'n1'}]}),
    scenario({stimuli:[{at:0,blockId:'n1',active:true,text:'both'}]}),scenario({stimuli:[{at:0,blockId:'n1',active:1}]}),
    scenario({assertions:[{id:'a',at:1001,blockId:'n1',active:true}]}),scenario({assertions:[{id:'a',at:0,blockId:'missing',active:true}]}),
    scenario({assertions:[{id:'a',at:0,blockId:'n1',text:5}]}),scenario({assertions:[{id:'',at:0,blockId:'n1',active:true}]}),
    scenario({invariants:[{id:'a',kind:'not-both-active',blockIds:['n1','n2']}]}),
    scenario({invariants:[{id:'b',kind:'wrong',blockIds:['n1','n2']}]}),scenario({invariants:[{id:'b',kind:'not-both-active',blockIds:['n1','n1']}]})]) {
    assert.throws(()=>runScenario(doc,value));
  }
  assert.throws(()=>readScenario('not JSON')); assert.throws(()=>readScenario('x'.repeat(2*1024*1024+1))); assert.throws(()=>readScenario(null));
});

test('Display integer overflow follows Java int subtraction and unsupported Unicode patterns fail closed',() => {
  assert.equal(applyDisplayOperation('[DEL] -2147483648','abc').text,'');
  assert.equal(applyDisplayOperation('[DEL] -2147483647','abc').text,'');
  assert.equal(applyDisplayOperation('[DEL] 2147483647','abc').text,'');
  assert.throws(()=>applyDisplayOperation('[DEL] ١','abc'),error=>error.code==='E_UNSUPPORTED');
  assert.throws(()=>applyDisplayOperation('[REPLACEALL]\uD83D[WITH]x','😀'),error=>error.code==='E_UNSUPPORTED');
  assert.equal(applyDisplayOperation('[REPLACEALL]é[WITH]E','été').text,'EtE');
});

test('trace memory obeys character and entry budgets, reporting every omitted record',() => {
  const doc = blocks([405]);
  let sim = new LogicSimulator(doc,{traceCharacterBudget:1});
  sim.send('n1',true); sim.step(); assert.equal(sim.trace().length,0); assert.equal(sim.snapshot().droppedTrace,1);
  const probe = new LogicSimulator(doc); probe.send('n1',true); const entry = probe.step();
  sim = new LogicSimulator(doc,{traceCharacterBudget:JSON.stringify(entry).length+1});
  sim.send('n1',true); sim.step(); sim.send('n1',false); sim.step();
  assert.equal(sim.trace().length,1); assert.equal(sim.snapshot().droppedTrace,1);
  sim.reset(); assert.equal(sim.snapshot().droppedTrace,0); assert.equal(sim.trace().length,0);
});

test('aggregate runtime text and queued fixtures remain bounded and reset is complete',() => {
  const doc = blocks([479,479]).setInitialText('n1','ab').setInitialText('n2','cd');
  assert.throws(()=>new LogicSimulator(doc,{maxTextCharacters:3}),error=>error.code==='E_LIMIT');
  const sim = new LogicSimulator(doc,{maxTextCharacters:4});
  sim.setText('n1','1234');
  assert.throws(()=>sim.setText('n2','a'),error=>error.code==='E_LIMIT');
  sim.step(); assert.equal(sim.fault().code,'E_LIMIT'); assert.equal(sim.state('n1').text,'ab');
  sim.reset(); sim.setText('n2',null); sim.step(); sim.setText('n1','1234'); sim.step();
  assert.equal(sim.status,'idle'); assert.equal(sim.state('n1').text,'1234');
  sim.reset(); assert.equal(sim.state('n2').text,'cd');
  sim.setText('n1','a'); sim.step(); assert.equal(sim.status,'idle');
  for (const options of [{maxTextCharacters:0},{traceCharacterBudget:0},{maxEvents:0},{traceLimit:0},{notAnOption:true}]) {
    assert.throws(()=>new LogicSimulator(doc,options));
  }
});

test('aggregate Display fan-out budget failure commits neither signal nor target text',() => {
  const doc = displayCircuit().setInitialText('n2','[ADD]abc');
  const sim = new LogicSimulator(doc,{maxTextCharacters:11});
  sim.send('n1',true); sim.step(); assert.equal(sim.fault().code,'E_LIMIT');
  assert.deepEqual(sim.state('n1'),{active:false,text:null});
  assert.equal(sim.state('n3').text,'A'); assert.equal(sim.state('n4').text,'B');
  assert.equal(sim.trace()[0].writes.length,0);
});

test('preflight produces a bounded refusal for oversized circuits without changing their contents',() => {
  const raw = blocks([405]).snapshot();
  const first = raw.blocks[0];
  raw.blocks = Array.from({length:5001},(_,i)=>({...first,id:`n${i+1}`,position:{x:i,y:0,z:0}}));
  raw.nextId = 5002;
  const doc = new LogicDocument(raw); const analysis = analyzeCircuit(doc);
  assert.equal(analysis.canSimulate,false); assert.equal(analysis.diagnostics.length,1);
  assert.equal(analysis.diagnostics[0].code,'E_LIMIT'); assert.equal(doc.blockCount,5001);
});

test('worker trace export returns all retained events, not just the UI preview',() => {
  const session = new SimulationSession(); session.handle({op:'load',project:blocks([405]).snapshot()});
  for (let i=0;i<60;i++) { session.handle({op:'send',blockId:'n1',active:i%2===0}); session.handle({op:'step'}); }
  const result = session.handle({op:'trace'});
  assert.equal(result.trace.length,60); assert.equal(result.snapshot.trace.length,50);
  result.trace.length = 0; assert.equal(session.handle({op:'trace'}).trace.length,60);
});

test('scenarios cannot report vacuous success without an assertion or invariant',() => {
  assert.throws(()=>readScenario(JSON.stringify(scenario({stimuli:[],assertions:[],invariants:[]}))),error=>error.code==='E_FORMAT');
});

test('invariant violation refers to the causal event ID even when deadline order differs from enqueue order',() => {
  const doc = blocks([405,405]).updateBlock('n2',{active:true});
  const result = runScenario(doc,scenario({until:100,
    stimuli:[{at:100,blockId:'n1',active:false},{at:0,blockId:'n1',active:true}],
    assertions:[{id:'eventually-off',at:100,blockId:'n1',active:false}],
    invariants:[{id:'mutual-exclusion',kind:'not-both-active',blockIds:['n1','n2']}]}));
  assert.equal(result.invariants[0].event,2);
  assert.equal(result.trace[0].event,2);
  assert.equal(result.final.lastEventId,1);
  const sim = new LogicSimulator(doc); assert.equal(sim.lastEventId,0);
  sim.send('n1',true); sim.step(); assert.equal(sim.lastEventId,1); sim.reset(); assert.equal(sim.lastEventId,0);
});

test('a valid final fan-out text aggregate is not rejected because a growing target precedes a shrinking one',() => {
  const doc = displayCircuit().setInitialText('n2','ZZZ').setInitialText('n3','').setInitialText('n4','0123456789');
  const sim = new LogicSimulator(doc,{maxTextCharacters:13}); sim.send('n1',true); sim.step();
  assert.equal(sim.status,'idle'); assert.equal(sim.state('n3').text,'ZZZ'); assert.equal(sim.state('n4').text,'ZZZ');
});
