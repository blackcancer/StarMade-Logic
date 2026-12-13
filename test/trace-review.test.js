/** @fileoverview Trace imports are inert and causal identity is independent from dispatch order. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {readReference,causalPath,compareSignals} from '../web/trace-review.js';
import {defaultRailClock,SimulationCycleAnalysis} from '../src/index.js';

function recording(){
 const trace=[];
 const sim=new SimulationCycleAnalysis(defaultRailClock(),{railPreview:true});
 sim.advance(s=>trace.push(s.trace.at(-1)));
 return {format:'starmade-logic-trace',schemaVersion:2,timeUnit:'server-tick',processed:64,railPreview:true,trace};
}
test('trace files require bounded chronological records and matching clock domains',()=>{
 const data=recording();
 const parse=(patch,rail=true)=>readReference(JSON.stringify({...data,...patch}),rail);
 assert.equal(parse({}).length,64);
 const scenario={format:'starmade-logic-scenario-result',final:{processed:64,railPreview:false}};
 assert.equal(parse(scenario,false).length,64);
 for(const patch of [{format:'other'},{schemaVersion:1},{timeUnit:'ms'},{trace:null},{trace:[]},{processed:99},scenario,{trace:Array(20001).fill(1)}])assert.throws(()=>parse(patch));
 for(const patch of [{dispatchIndex:4},{at:-1},{at:1.5},{blockId:''},{blockId:8},{before:{}},{after:null}]){
  const trace=data.trace.slice();trace[0]={...trace[0],...patch};assert.throws(()=>parse({trace}));
 }
 const trace=data.trace.slice();trace[0]={...trace[0],at:3};assert.throws(()=>parse({trace}));
 assert.throws(()=>readReference('null',false));
 assert.throws(()=>readReference('{',true));
});
test('causal paths use event IDs, stop at missing parents and guard against cycles',()=>{
 const {trace}=recording(),events=new Map(trace.map(e=>[e.event,e]));
 assert.deepEqual(causalPath(events,trace[7]).path.map(e=>e.dispatchIndex),[1,2,4,6,8]);
 assert(!causalPath(events,trace[7]).missing);
 events.delete(7);assert(causalPath(events,trace[7]).missing);
 const loop={event:8,cause:8};assert.equal(causalPath(new Map([[8,loop]]),loop).path.length,1);
 assert.deepEqual(causalPath(events,null),{path:[],missing:false});
 const old=trace.slice(0,2);
 assert.deepEqual(compareSignals(old,trace),Array.from({length:62},(_,i)=>i+3));
 assert.deepEqual(compareSignals(trace,old),compareSignals(old,trace));
 assert.deepEqual(compareSignals(trace,trace),[]);
});
test('trace review follows ancestors and branches, compares a local export, pages and clears without editing',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  await t.view('timeline');
  const step=i=>{$('sim-cursor').value=i;event('sim-cursor','input');};
  const upload=async files=>{Object.defineProperty($('trace-file'),'files',{configurable:true,value:files});await $('trace-file').onchange();};
  const file=data=>({name:'<test>.json',size:9000,text:async()=>JSON.stringify(data)});
  click('trace-review');assert($('trace-dialog').open);
  assert.match($('trace-path').textContent,/step/i);click('trace-close');
  step(2);click('trace-review');
  assert.equal($('trace-effects').children.length,2);
  $('trace-effects').lastElementChild.click();assert.equal($('sim-cursor').value,'4');
  step(8);click('trace-review');
  assert.equal($('trace-path').children.length,5);
  $('trace-path').children[3].click();assert.equal($('sim-cursor').value,'6');
  click('sim-export');await t.flush();
  const data=JSON.parse(await t.downloads.at(-1).text());
  click('trace-review');click('trace-load');await upload([]);await upload([file(data)]);
  assert.match($('signal-comparison').textContent,/0 differences/);
  assert.match($('trace-status').textContent,/<test>/);assert.equal($('trace-status').children.length,0);
  for(const entry of data.trace)entry.after.active=!entry.after.active;
  data.trace[0].blockId='outside';
  await upload([file(data)]);
  assert.equal($('trace-deltas').children.length,50);assert.equal($('diagram').querySelectorAll('[data-difference]').length,64);
  click('delta-more');assert.equal($('trace-deltas').children.length,14);
  click('delta-less');assert.equal($('trace-deltas').children.length,50);
  $('trace-deltas').children[4].click();assert.equal($('sim-cursor').value,'5');
  click('trace-review');await upload([{size:17000000}]);assert.match($('trace-status').textContent,/16 MiB/);
  await upload([file({})]);assert.match($('trace-status').textContent,/format/i);
  assert.match($('signal-comparison').textContent,/64 differences/);
  click('trace-close');click('new-tab');await t.flush();click('close-tab');await t.flush();
  click('trace-review');assert.match($('trace-status').textContent,/<test>/);
  click('trace-clear');assert.equal($('signal-comparison').textContent,'');click('trace-close');
  click('signal-freeze');click('trace-review');assert.match($('trace-status').textContent,/Current/);
  click('trace-close');assert.deepEqual((await t.project()).blocks,defaultRailClock().snapshot().blocks);
 }finally{t.close();}
});

test('review reports incomplete causal history, reference-only events and cancelled pending reads',async()=>{
 const {createSignalLab}=await import('../web/signal-lab.js');
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const doc=defaultRailClock(),raw=recording();
  const trace=[{...raw.trace[0],cause:500,at:3}];
  let snapshot={cursor:1,railPreview:false,trace};
  const lab=createSignalLab(document,{redraw(){lab.update(doc,snapshot,'n6');}});
  lab.update(doc,snapshot,'n6');
  click('trace-review');
  assert.match($('trace-path').textContent,/unavailable/);assert.match($('trace-path').textContent,/3 ticks/);
  const input=$('trace-file');
  let finish;
  const upload=file=>{Object.defineProperty(input,'files',{configurable:true,value:[file]});return input.onchange();};
  const pending=upload({size:1,text:()=>new Promise(resolve=>{finish=resolve;})});
  event('trace-dialog','close');finish('bad');await pending;
  assert.match($('trace-status').textContent,/Compare digital/);
  await upload({name:'scenario.json',size:1024,text:async()=>JSON.stringify({...raw,railPreview:false})});
  assert.equal($('trace-deltas').querySelectorAll('button').length,1);
  assert.match($('trace-deltas').textContent,/→ —/);
  assert.match($('trace-deltas').firstElementChild.textContent,/3 ticks/);
  click('trace-close');
  snapshot={...snapshot,railPreview:true};lab.update(doc,snapshot,'n6');
  assert.equal($('signal-comparison').textContent,'');
  assert.equal(lab.save().reference,null);
 }finally{t.close();}
});
