/** @fileoverview Canvas navigation and selection do not modify circuit data. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument} from '../src/index.js';

test('map shows actual routes and can navigate by block, wheel, drag and keyboard',async()=>{
 const t=await appFixture();try{
  const {click,$,key,event}=t;
  click('toggle-map');
  assert.equal($('overview').querySelectorAll('[data-map-block]').length,22);
  assert.equal($('overview').querySelectorAll('[data-vectorcraft]').length,2);
  assert.equal($('map-surface').querySelectorAll('path').length,25);
  assert.deepEqual([...$('map-surface').querySelectorAll('path')].map(path=>path.getAttribute('d')),
    [...$('diagram').querySelectorAll('[data-wire]')].map(path=>path.getAttribute('d')));
  const surface=$('map-surface');
  const down={button:0,pointerId:3,clientX:60,clientY:45};
  event(surface.querySelector('[data-map-block=n18]'),'pointerdown',down);
  assert.equal($('inspector-reference').value,'OR18');
  surface.getBoundingClientRect=()=>({left:0,top:0,width:150,height:90});
  event(surface,'pointerdown',{...down,button:2});
  for(let i=0;i<101;i++)event(surface,'pointerdown',down);event(surface,'pointermove',{...down,clientX:80});event(surface,'pointerup',down);
  event(surface,'pointermove',down);event(surface,'pointercancel',down);
  for(const deltaY of [10,-10])assert(event(surface,'wheel',{...down,deltaY}).defaultPrevented);
  for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a'])key(k,{},surface);
  click('map-expand');assert($('overview').classList.contains('large'));
  key('Escape',{},surface);assert($('overview').hidden);
  key('m');await t.view('layer');assert($('overview').hidden);
  await t.view('schematic');assert(!$('overview').hidden);click('map-close');
 }finally{t.close();}
});

test('selection display modes preserve the exact outgoing and incoming native links',async()=>{
 const t=await appFixture();try{
  const {click,$,event}=t;
  const before=await t.project(),panel=$('diagram');
  event(panel.querySelector('[data-block-id=n18]'),'pointerdown',{button:0,pointerId:4});
  event(panel,'pointerup',{pointerId:4});
  click('wire-mode');
  assert.equal(panel.dataset.visibility,'selection');
  assert.equal(panel.querySelectorAll('[data-wire][data-relation=out]').length,2);
  assert.equal(panel.querySelectorAll('[data-wire][data-relation=in]').length,2);
  click('wire-mode');assert.equal(panel.dataset.visibility,'isolate');
  assert.equal(panel.querySelectorAll('[data-block-id].outside').length,18);
  click('wire-mode');assert.equal(panel.dataset.visibility,'all');
  click('wire-mode');click('clear-selection');assert.equal(panel.dataset.visibility,'all');
  assert.deepEqual(await t.project(),before);
 }finally{t.close();}
});

test('window selection contains to the right, crosses to the left, and supports union and subtraction',async()=>{
 const t=await appFixture();try{
  const {event,$}=t;
  const nodes=[...$('diagram').querySelectorAll('[data-block-id]')];
  nodes.forEach((node,i)=>node.getBoundingClientRect=()=>({left:10+i*20,top:10,right:24+i*20,bottom:22}));
  nodes.at(-1).getBoundingClientRect=()=>({left:0,right:0});
  event('diagram','pointerdown',{button:0,pointerId:1,shiftKey:true});
  event('diagram','pointermove',{pointerId:2});
  event('diagram','pointerup',{pointerId:1});
  function drag(from,to,options={},end='pointerup'){
   event('diagram','pointerdown',{pointerId:1,button:0,shiftKey:true,clientX:from,clientY:0,...options});
   event('diagram','pointermove',{pointerId:1,clientX:to,clientY:25});event('diagram',end,{pointerId:1});
   return $('selection-count').textContent;
  }
  assert.equal(drag(0,39),'1 selected');assert.equal(drag(39,0),'2 selected');
  assert.equal(drag(46,66,{ctrlKey:true}),'3 selected');
  assert.equal(drag(0,39,{altKey:true}),'2 selected');
  assert.equal(drag(0,100,{},'pointercancel'),'2 selected');
  assert.equal(drag(0,100,{},'lostpointercapture'),'2 selected');
  assert.equal(drag(0,100),'4 selected');
 }finally{t.close();}
});

test('bookmarks and history return to the view, scroll position and selected identities',async()=>{
 const t=await appFixture();try{
  const {key,click,$,event}=t;
  $('diagram').scrollTo(18,30);click('bookmarks');$('bookmark-name').value='Input bank';click('bookmark-save');
  assert.match($('bookmark-list').textContent,/Input bank/);
  click('bookmark-close');click('clear-selection');await t.view('native');await t.view('layer');key('ArrowLeft',{altKey:true});key('ArrowLeft',{altKey:true});await t.view('layer');
  key('ArrowLeft',{altKey:true});assert.equal($('diagram').scrollLeft,18);
  key('ArrowRight',{altKey:true});assert(document.querySelector('[data-view=layer].selected'));
  click('bookmarks');$('bookmark-list').querySelector('button').click();
  assert(document.querySelector('[data-view=schematic].selected'));
  click('bookmarks');$('bookmark-list').querySelector('button:last-child').click();assert.equal($('bookmark-list').children.length,0);
  $('bookmark-name').value='  ';click('bookmark-save');assert.equal($('bookmark-list').children.length,0);
  $('bookmark-name').value='New';event('bookmark-name','keydown',{key:'Enter'});click('bookmark-close');
  await t.open(LogicDocument.create());assert($('nav-back').disabled);click('bookmarks');assert.equal($('bookmark-list').children.length,0);
 }finally{t.close();}
});

test('align and distribute symbols without modifying their native positions',async()=>{
 const t=await appFixture();try{
  let d=LogicDocument.create();
  for(let i=0;i<3;i++)d=d.addBlock({x:i,y:0,z:0},410).updateBlock('n'+(i+1),{layout:{x:[0,210,600][i],y:[0,150,400][i]}});
  await t.open(d);t.click('select-all');
  for(const [command,axis,expected] of [['align-row','y',[0,0,0]],['align-column','x',[0,0,0]],['space-x','x',[0,300,600]],['space-y','y',[0,200,400]]]){
    t.click(command);await t.flush();
    const saved=await t.project();assert.deepEqual(saved.blocks.map(b=>b.layout[axis]),expected);
    assert.deepEqual(saved.blocks.map(b=>b.position),d.snapshot().blocks.map(b=>b.position));
    t.click('undo');await t.flush();
  }
  await t.open(d.updateBlock('n2',{layout:{x:0,y:150}}));t.click('select-all');t.click('align-row');
  assert.equal((await t.project()).blocks[1].layout.y,150);
  await t.view('layer');assert(t.$('align-row').disabled);
 }finally{t.close();}
});

test('dragging a cable previews it then commits only on an input',async()=>{
 const t=await appFixture();try{
  let d=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},410);
  await t.open(d);
  const port=(id,side)=>t.$('diagram').querySelector('[data-block-id='+id+'] [data-port='+side+']');
  const begin=()=>t.event(port('n1','output'),'pointerdown',{button:0,pointerId:6,clientX:10,clientY:20});
  const move=()=>t.event('diagram','pointermove',{pointerId:6,clientX:165,clientY:43});
  begin();t.event('diagram','pointermove',{pointerId:6,clientX:11,clientY:21});t.event('diagram','pointerup',{pointerId:6});
  t.event('diagram','pointercancel',{pointerId:6});
  begin();move();const preview=t.$('diagram').querySelector('[data-wire-preview]');
  assert(preview);assert.equal(preview.getAttribute('pointer-events'),'none');assert(!preview.hasAttribute('style'));
  t.event('diagram','pointercancel',{pointerId:6});assert(!t.$('diagram').querySelector('[data-wire-preview]'));
  assert.equal(document.querySelector('.construction-tools').dataset.mode,'select');
  begin();move();t.event('diagram','pointerup',{pointerId:6});assert.equal((await t.project()).connections.length,0);
  document.elementFromPoint=()=>port('n2','input');
  begin();move();t.event(port('n2','input'),'pointerup',{pointerId:6});await t.flush();
  assert.equal((await t.project()).connections.length,1);t.click('undo');assert.equal((await t.project()).connections.length,0);
 }finally{t.close();}
});
test('3D bookmarks and projects keep independent cameras and filters even through a 2D tab',async()=>{
 const t=await appFixture({offline:false});try{
  const {click,$,event}=t;let camera={zoom:3};
  t.engine.cameraState=()=>({...camera});t.engine.restoreCamera=value=>{camera={...value};};
  await t.view('native');
  $('native-face').value='+y';event('native-face','change');
  $('section-mode').value='slice';$('section-level').value='2';event('section-level','change');
  click('bookmarks');$('bookmark-name').value='Work surface';click('bookmark-save');click('bookmark-close');
  camera.zoom=5;$('section-level').value='7';event('section-level','change');
  await t.view('layer');$('layer-adjacent').click();click('new-tab');await t.view('native');
  assert.equal($('section-mode').value,'all');camera.zoom=1;
  document.querySelector('[data-project-tab="0"]').click();await t.flush();
  assert($('layer-adjacent').checked);await t.view('native');assert.equal(camera.zoom,5);assert.equal($('section-level').value,'7');
  click('bookmarks');
  $('bookmark-list').querySelector('button').click();
  assert.equal(camera.zoom,3);assert.equal($('section-level').value,'2');
  click('nav-back');assert.equal(camera.zoom,5);
  click('nav-forward');assert.equal(camera.zoom,3);
  click('new');assert.equal($('section-mode').value,'all');
 }finally{t.close();}
});
test('focus frames the complete selected bounds and signal follow can be suspended',async()=>{
 const t=await appFixture();try{
  const {click,$}=t;
  await t.view('layer');click('select-all');
  const panel=$('diagram');Object.defineProperties(panel,{clientWidth:{value:600},clientHeight:{value:400}});
  panel.getBoundingClientRect=()=>({left:0,top:0,width:600,height:400});
  const nodes=[...panel.querySelectorAll('[data-block-id]')];
  for(const [i,node] of nodes.entries())node.getBoundingClientRect=()=>({left:i*20,top:100,right:i*20+20,bottom:130,width:20,height:30});
  click('focus-selection');assert(parseFloat(panel.firstElementChild.style.width)<900);
  await t.view('timeline');click('signal-follow');assert.equal($('signal-follow').getAttribute('aria-pressed'),'false');
  panel.scrollTo(33,40);click('sim-step');await t.flush();assert.equal(panel.scrollTop,40);assert.equal(panel.scrollLeft,33);
  click('signal-follow');assert.equal($('signal-follow').getAttribute('aria-pressed'),'true');
 }finally{t.close();}
});
test('returning to a bookmark after deleting the primary block retains the remaining selection',async()=>{
 const t=await appFixture();try{
  const {click,$}=t;
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},405));
  click('select-all');click('bookmarks');$('bookmark-name').value='Both';click('bookmark-save');click('bookmark-close');
  t.event($('block-list').children[0],'click');click('remove');await t.flush();
  click('bookmarks');$('bookmark-list').querySelector('button').click();
  assert.equal($('inspector-reference').value,'SW2');
 }finally{t.close();}
});

test('a panel resize during wiring waits for hit testing, then refits even on cancellation',async()=>{
 const t=await appFixture(),{$,event,resize}=t;
 try{
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},410));
  const panel=$('diagram'),svg=panel.firstElementChild;
  let width=620;
  Object.defineProperties(panel,{clientWidth:{get:()=>width},clientHeight:{value:2400}});
  resize(panel);const initial=svg.style.width;
  const start=()=>event(panel.querySelector('[data-block-id=n1] [data-port=output]'),'pointerdown',{button:0,pointerId:6,clientX:10,clientY:20});
  start();width=800;resize(panel);assert.equal(svg.style.width,initial);
  event(panel,'pointercancel',{pointerId:6});assert.equal(parseFloat(svg.style.width),800);
  start();width=940;resize(panel);
  const input=panel.querySelector('[data-block-id=n2] [data-port=input]');
  let measured;
  document.elementFromPoint=()=>{measured=svg.style.width;return input;};
  event(panel,'pointermove',{pointerId:6,clientX:190,clientY:75});
  event(panel,'pointerup',{pointerId:6,clientX:190,clientY:75});
  assert.equal(parseFloat(measured),800);assert.equal((await t.project()).connections.length,1);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});

test('routing completion cannot replace the preview beneath a cable drag',async()=>{
 const t=await appFixture(),{$,event}=t;
 try{
  const router=t.workers.find(w=>w.url.includes('schematic'));
  router.hold=true;
  const panel=$('diagram'),final=panel.innerHTML;
  $('inspector-reference').value='Pending';event('inspector-reference','change');
  const draft=panel.firstElementChild;
  assert.equal(draft.dataset.routingDetail,'preview');
  event(panel.querySelector('[data-port=output]'),'pointerdown',{button:0,pointerId:6,clientX:10,clientY:20});
  router.onmessage({data:{svg:final}});
  assert.equal(panel.firstElementChild,draft);
  event(panel,'pointermove',{pointerId:6,clientX:190,clientY:75});
  assert(panel.querySelector('[data-wire-preview]'));
  event(panel,'pointerup',{pointerId:6,clientX:190,clientY:75});
  assert.equal(panel.firstElementChild.dataset.routingDetail,'full');
  assert.equal(panel.querySelectorAll('[data-wire]').length,25);
  assert(!panel.querySelector('[data-wire-preview]'));
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});

test('dragging the map window preserves the grab point and respects the rendered aspect ratio',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('toggle-map');
  const panel=$('diagram'),map=$('map-surface'),svg=panel.querySelector('svg[data-routing-detail="full"]');
  svg.getBoundingClientRect=()=>({width:2000,height:1000});
  map.getBoundingClientRect=()=>({left:20,top:15,width:200,height:200});
  panel.scrollTo(400,200);
  const win=map.querySelector('.map-window');
  win.getBoundingClientRect=()=>({left:60,top:85,right:120,bottom:120});
  const p={pointerId:72,button:0,clientX:65,clientY:86};
  event(map,'pointerdown',p);
  assert.deepEqual([panel.scrollLeft,panel.scrollTop],[400,200]);
  event(map,'pointermove',{...p,clientX:75,clientY:91});
  assert.deepEqual([panel.scrollLeft,panel.scrollTop],[500,250]);
  event(map,'pointerup',p);
  event(map,'pointerdown',{...p,clientX:150,clientY:135});
  assert.deepEqual([panel.scrollLeft,panel.scrollTop],[1300,700]);
  event(map,'pointercancel',p);
  for(const [clientX,clientY] of [[45,89],[90,50],[90,120]]){
    event(map,'pointerdown',{...p,clientX,clientY});event(map,'pointerup',p);
    assert.deepEqual([panel.scrollLeft,panel.scrollTop],[(clientX-20)*10,(clientY-65)*10]);
  }
  panel.scrollTo(1300,700);
  map.getBoundingClientRect=()=>({left:0,top:0,width:0,height:0});
  event(map,'pointerdown',p);assert.equal(panel.scrollTop,700);
 }finally{t.close();}
});

test('isolation follows history and named locations, localized controls retain bookmark text',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  $('ui-language').value='fr';event('ui-language','change');
  click('wire-mode');click('wire-mode');
  assert.match($('wire-mode').getAttribute('aria-label'),/Isol/);
  assert.match($('diagram').querySelector('[data-port=output]').dataset.tooltip,/Sortie logique/);
  assert.match($('diagram').querySelector('[data-port=input]').dataset.tooltip,/Entrée logique/);
  click('bookmarks');$('bookmark-name').value='Clock';click('bookmark-save');
  assert.match($('bookmark-list').textContent,/Clock · Schéma/);click('bookmark-close');
  click('wire-mode');click('bookmarks');$('bookmark-list').querySelector('button').click();
  assert.equal($('diagram').dataset.visibility,'isolate');
  key('ArrowLeft',{altKey:true});assert.equal($('diagram').dataset.visibility,'all');
  key('ArrowRight',{altKey:true});assert.equal($('diagram').dataset.visibility,'isolate');
  click('bookmarks');$('bookmark-list').querySelector('button:last-child').click();
  assert.equal(document.activeElement,$('bookmark-name'));
 }finally{t.close();}
});
