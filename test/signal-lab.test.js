/** @fileoverview Timing instruments use dispatch order, measured time and per-project probes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {measureSignal} from '../web/signal-lab.js';
import {LogicDocument} from '../src/index.js';

test('measures high time across repeated edges, ties, gaps, and untimed rails',()=>{
 const trace=[0,2,8,8,12,16].map((at,i)=>({at,blockId:'a',dispatchIndex:i+1,before:{active:!!(i%2)},after:{active:!(i%2)}}));
 assert.equal(measureSignal(trace,'a',false,0,3),'8 ticks · T 8 ticks · 25% high · 3.378 Hz');
 assert.equal(measureSignal(trace,'a',false,6,3),'8 ticks · T 4 ticks · 0% high · 6.757 Hz');
 assert.equal(measureSignal(trace,'a',false,3,4),'0 ticks');
 assert.equal(measureSignal(trace,'a',false,0,1),'0 ticks');
 assert.equal(measureSignal(trace,'a',false,0,6),'16 ticks · irregular');
 assert.equal(measureSignal(trace,'a',true,1,6),'5 steps · rail contacts');
 assert.equal(measureSignal(trace.slice(1),'a',false,0,6),'Incomplete trace');
 assert.equal(measureSignal(trace,'b',false,0,6),'16 ticks');
 assert.equal(measureSignal([trace[0],{...trace[2],dispatchIndex:2}],'a',false,0,2),'8 ticks · irregular');
});

test('probes, search, lane order, edges, cursors and cause links share playback',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  await t.view('timeline');
  const lanes=()=>[...$('diagram').querySelectorAll('[data-signal-lane]')].map(e=>e.dataset.blockId);
  const select=id=>event($('diagram').querySelector('[data-block-id='+id+']'),'pointerdown',{button:0});
  assert.equal(lanes().length,22);
  assert.match($('signal-phase').textContent,/8.*56/);
  assert($('diagram').querySelector('[data-cycle-start="8"]'));
  select('n6');click('probe-pin');select('n21');click('probe-pin');
  $('signal-filter').value='probes';event('signal-filter','change');
  assert.deepEqual(lanes(),['n6','n21']);click('lane-up');assert.deepEqual(lanes(),['n21','n6']);
  click('lane-down');assert.deepEqual(lanes(),['n6','n21']);
  click('edge-next');assert.equal($('sim-cursor').value,'2');
  click('measure-a');click('edge-next');click('measure-b');assert.match($('signal-measure').textContent,/rail contacts/);
  click('edge-prev');assert.equal($('sim-cursor').value,'2');
  click('signal-cause');assert.equal($('sim-cursor').value,'1');
  click('signal-freeze');assert.match($('signal-comparison').textContent,/0 differences/);
  click('signal-freeze');assert.equal($('signal-comparison').textContent,'');
  click('probe-pin');assert.equal(lanes().length,1);
  $('signal-search').value='unlikely';event('signal-search','input');assert.equal(lanes().length,0);
  $('signal-search').value='';event('signal-search','input');
  click('new-tab');click('close-tab');await t.flush();assert.deepEqual(lanes(),['n21']);
  click('svg');await t.flush();assert.equal((await t.downloads.at(-1).text()).match(/data-signal-lane/g).length,1);
 }finally{t.close();}
});

test('context probes and trace comparison survive inputs without mutating authoring state',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479);
  await t.open(doc);
  const menu=id=>event($('diagram').querySelector('[data-block-id='+id+']'),'contextmenu',{clientX:10,clientY:10});
  const probe=()=>[...$('native-context-menu').children].find(b=>/signal probe/.test(b.textContent));
  menu('n2');assert(!probe());menu('n1');probe().click();menu('n1');assert.match(probe().textContent,/Remove/);probe().click();
  await t.view('timeline');click('sim-toggle');await t.flush();
  click('signal-freeze');click('sim-toggle');await t.flush();
  assert.match($('signal-comparison').textContent,/1 differences/);
  assert($('diagram').querySelector('[data-difference]'));
  $('signal-filter').value='changed';event('signal-filter','change');
  assert.equal($('signal-count').textContent,'0/0');
  click('measure-clear');assert.equal($('measure-a').textContent,'A');
  assert.deepEqual((await t.project()).blocks,doc.snapshot().blocks);
 }finally{t.close();}
});

test('breakpoint conditions stop before matching changes while ignoring repeated writes',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  await t.view('timeline');
  const stop=(id,mode,step)=>{
    event($('diagram').querySelector('[data-block-id='+id+']'),'pointerdown',{button:0});
    $('sim-cursor').value=step;event('sim-cursor','input');
    $('sim-breakpoint').checked=true;event('sim-breakpoint','change');
    $('break-condition').value=mode;event('break-condition','change');
    click('sim-run');click('sim-pause');return Number($('sim-cursor').value);
  };
  assert.equal(stop('n6','rise',0),0);
  assert.equal(stop('n6','fall',0),1);
  assert.equal(stop('n9','fall',3),3);
  assert.equal(stop('n21','change',4),5);
  assert.equal(stop('n21','off',4),5);
  assert.equal(stop('n21','on',4),4);
  assert.equal(stop('n6','on',0),0);
  assert.equal(stop('n6','off',0),1);
 }finally{t.close();}
});

test('timing excludes incomplete periods and renders only retained comparisons',async()=>{
 const {exportTimelineSvg}=await import('../src/index.js');
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
 const trace=[0,2,8,11,16].map((at,i)=>({event:i+1,at,blockId:'n1',dispatchIndex:i+1,before:{active:!!(i%2)},after:{active:!(i%2)}}));
 assert.equal(measureSignal(trace,'n1',false,0,5),'16 ticks · irregular');
 assert.equal(measureSignal(trace,'n1',false,0,6),'Incomplete trace');
 const settings={lanes:['n1'],start:0,a:8,b:2,rail:false,reference:[{...trace[0],blockId:'n2'},{...trace[1],at:3}]};
 const svg=exportTimelineSvg(doc,{trace},settings);
 assert.equal(svg.match(/data-difference/g).length,5);
 assert.match(svg,/data-cycle-start="0"/);assert.doesNotMatch(svg,/data-marker-a/);
});

test('long signal pages follow the cursor and retain the correct prior level',async()=>{
 const {exportTimelineSvg}=await import('../src/index.js');
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
 const trace=Array.from({length:1050},(_,i)=>({event:i+1,at:i,blockId:'n1',dispatchIndex:i+1,before:{active:!!(i%2)},after:{active:!(i%2)}}));
 const settings={lanes:['n1'],start:0,a:0,b:1001,rail:false,reference:null};
 for(const cursor of [0,1,500,501,1001,1050]){
   const svg=exportTimelineSvg(doc,{trace,cursor},settings);
   assert(svg.includes('data-playback-cursor="'+cursor+'"'));
   assert.equal(svg.includes('data-marker-a'),cursor<=500);
   assert.equal(svg.includes('data-marker-b'),cursor>1000);
   assert.match(svg,/550 events outside/);
 }
});

test('comparison flags a different target and timing even when Boolean values agree',async()=>{
 const {createSignalLab}=await import('../web/signal-lab.js');
 const t=await appFixture();
 try{
  const lab=createSignalLab(document,{redraw(){}});
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
  const event={blockId:'n1',before:{active:false},after:{active:true},at:0,dispatchIndex:1,event:1};
  lab.update(doc,{trace:[event]},'n1');t.click('signal-freeze');
  for(const delta of [{at:5},{blockId:'n2'}]){
    lab.update(doc,{trace:[{...event,...delta}]},'n1');
    assert.match(t.$('signal-comparison').textContent,/1 differences/);
  }
  lab.update(LogicDocument.create(),{trace:[]},null);
  assert(t.$('probe-pin').disabled);
 }finally{t.close();}
});

test('compact timeline headings seek by dispatch index even for delayed events',async()=>{
 const t=await appFixture();
 try{
  await t.view('timeline');
  const svg=t.$('diagram').querySelector('[data-timeline]');
  assert(+svg.dataset.step<=12);
  const target=svg.querySelector('[data-seek="7"]');
  assert.match(target.querySelector('title').textContent,/Step 7/);
  t.event(target,'click');assert.equal(t.$('sim-cursor').value,'7');
  assert.equal(svg.querySelector('[data-playback-cursor]').dataset.playbackCursor,'7');
 }finally{t.close();}
});

test('selection filter and dragging reorder only visible slots, with cancellation and per-tab persistence',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.view('timeline');
  const panel=$('diagram'),lanes=()=>[...panel.querySelectorAll('[data-signal-lane]')];
  const ids=()=>lanes().map(l=>l.dataset.blockId);
  const filter=value=>{$('signal-filter').value=value;event('signal-filter','change');};
  const all=ids(),cursor=$('sim-cursor').value;
  const pick=i=>event(lanes()[i],'pointerdown',{button:0,ctrlKey:true});
  pick(2);pick(4);filter('selection');
  assert.deepEqual(ids(),['n1','n3','n5']);
  const start=(index=0)=>{
   for(const [i,lane] of lanes().entries())lane.querySelector('rect').getBoundingClientRect=()=>({top:i*50,bottom:i*50+40});
   event(lanes()[index].querySelector('rect'),'pointerdown',{button:0,pointerId:7,clientY:index*50+20});
  };
  const drag=(y,name='pointermove',pointerId=7)=>event(panel,name,{clientY:y,pointerId});
  start();assert($('lane-up').disabled);drag(22);drag(32);drag(120,'pointermove',8);assert(!panel.querySelector('[data-drop]'));
  drag(120);drag(120,'pointercancel',8);assert.equal(lanes()[2].dataset.drop,'after');drag(120,'pointerup',8);
  t.key('Escape');drag(120,'pointerup');assert.deepEqual(ids(),['n1','n3','n5']);
  start();drag(120);panel.releasePointerCapture(7);drag(120,'pointercancel');assert(!panel.querySelector('[data-drop]'));
  start();drag(120);drag(120,'pointerup');assert.deepEqual(ids(),['n3','n5','n1']);
  start(2);drag(20);assert.equal(lanes()[0].dataset.drop,'before');
  drag(120);drag(120,'pointerup');assert.deepEqual(ids(),['n3','n5','n1']);
  start(2);drag(20);drag(20,'pointerup');assert.deepEqual(ids(),['n1','n3','n5']);
  start();drag(70);drag(70,'pointerup');filter('all');
  assert.deepEqual(ids(),['n3','n2','n1',...all.slice(3)]);
  filter('selection');click('new-tab');click('close-tab');await t.flush();
  assert.deepEqual(ids(),['n3','n1','n5']);assert.equal($('sim-cursor').value,cursor);
  pick(0);assert.deepEqual(ids(),['n1','n5']);
  click('clear-selection');assert.deepEqual(ids(),[]);
  click('select-all');assert.equal(ids().length,22);
  start();drag(120);await t.view('schematic');drag(120,'pointerup');await t.view('timeline');
  assert.equal(ids()[0],'n3');
 }finally{t.close();}
});

test('one proven cycle measures the selected waveform without extending playback',async()=>{
 const {cycleSignal}=await import('../web/signal-lab.js');
 const t=await appFixture(),{$,click,event}=t;
 try{
  const d=[405,410,407].reduce((d,type,i)=>d.addBlock({x:i*3,y:0,z:0},type),LogicDocument.create('Scope')).updateBlock('n1',{active:true}).connect('n1','n2').connect('n2','n3').connect('n3','n2');
  await t.open(d);await t.view('timeline');click('sim-toggle');await t.flush();
  const select=id=>event($('diagram').querySelector('[data-block-id='+id+']'),'pointerdown',{button:0});
  assert.equal($('signal-measure').textContent,'');
  for(const id of ['n2','n3']){
   select(id);assert.equal($('signal-measure').textContent,'T 28 ticks · 50% high · 0.9653 Hz');
  }
  assert.equal($('sim-cursor').max,'8');
  click('measure-a');click('edge-next');click('measure-b');
  assert.match($('signal-measure').textContent,/^14 ticks$/);
  click('measure-clear');assert.match($('signal-measure').textContent,/T 28/);
  $('ui-language').value='fr';event('ui-language','change');
  assert.match($('signal-measure').textContent,/50% à l’état haut/);
  assert.match($('signal-phase').textContent,/démarrage/);
  assert.equal($('sim-cursor').max,'8');
  const trace=[0,1,4,5].map((at,i)=>({at,blockId:'a',dispatchIndex:i+1,before:{active:!!(i%2)},after:{active:!(i%2)}}));
  const cycle={status:'cycle',transientSteps:0,periodSteps:4,periodTicks:8};
  assert.equal(cycleSignal(trace,'a',cycle),'T 4 ticks · 25% high · 6.757 Hz');
  assert.equal(cycleSignal(trace,'a',{...cycle,periodTicks:9}),'irregular');
  assert.equal(cycleSignal(trace,'a',{...cycle,periodTicks:0}),'');
  assert.equal(cycleSignal(trace,'a',{...cycle,periodSteps:5}),'');
  assert.equal(cycleSignal(trace.slice(1),'a',cycle),'');
  assert.equal(cycleSignal(trace,'a',{...cycle,periodSteps:3}),'');
  assert.equal(cycleSignal(trace,'a',{...cycle,periodTicks:null}),'');
  assert.equal(cycleSignal(trace,'a',{...cycle,status:'running'}),'');
  assert.equal(cycleSignal(trace,'a',{...cycle,periodSteps:1}),'');
 }finally{t.close();}
});

test('cycle timing rejects missing or inconsistent edges and width jitter',async()=>{
 const {cycleSignal}=await import('../web/signal-lab.js');
 const cycle={status:'cycle',transientSteps:0,periodSteps:4,periodTicks:8};
 const trace=[0,1,4,6].map((at,i)=>({at,blockId:'a',dispatchIndex:i+1,before:{active:!!(i%2)},after:{active:!(i%2)}}));
 assert.equal(cycleSignal(trace,'a',cycle),'irregular');
 trace[3].dispatchIndex=9;assert.equal(cycleSignal(trace,'a',cycle),'');
 trace[3]={...trace[0],dispatchIndex:4,at:6};assert.equal(cycleSignal(trace,'a',cycle),'irregular');
});
