/** @fileoverview Large layer and signal navigation, immutable exports and cancellation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';

function circuit(){
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
 data.nextId=10000;
 data.blocks=Array.from({length:130},(_,i)=>({...data.blocks[0],id:'n'+(i+1),active:i===0,position:{x:i%12,y:0,z:Math.floor(i/12)}}));
 data.blocks.push({...data.blocks[0],id:'n131',position:{x:0,y:1,z:0}});
 data.connections=[{id:'a',target:{x:0,y:0,z:0},controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:{x:1+i%10,y:0,z:0}}))}];
 return data;
}

test('signal pages cover every lane, follow selection, retain order across tabs and reset on filtering',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.open(new LogicDocument(circuit()));await t.view('timeline');
  const ids=()=>Array.from($('diagram').querySelectorAll('[data-signal-lane]'),n=>n.dataset.blockId);
  const seen=ids();
  while(!$('signals-next').disabled){click('signals-next');seen.push(...ids());}
  assert.deepEqual(seen,circuit().blocks.map(b=>b.id));
  click('signals-prev');assert.equal(ids()[0],'n97');click('fit');click('zoom-in');
  event($('diagram').querySelector('[data-block-id=n97]'),'pointerdown',{button:0});
  click('lane-down');assert.equal(ids()[1],'n97');click('lane-up');click('lane-down');
  click('new-tab');click('close-tab');await t.flush();assert.equal(ids()[1],'n97');
  $('block-list').children[0].click();assert.equal(ids()[0],'n1');
  click('signals-next');$('signal-search').value='NOT131';event('signal-search','input');
  assert.deepEqual(ids(),['n131']);assert($('signals-prev').hidden);
  $('signal-search').value='';event('signal-search','input');assert.equal(ids()[0],'n1');
  click('signals-next');click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/data-block-id="n25"/);
 }finally{t.close();}
});

test('layer window follows remote cells, cancels obsolete frames, reuses textures and retains adjacent references',async()=>{
 const t=await appFixture({offline:false}),{$,click,event}=t;
 try{
  const data=circuit();data.blocks[129].position.x=3000;
  data.blocks.push({...data.blocks[0],id:'n132',position:{x:0,y:-1,z:0}});
  const panel=$('diagram'),frames=new Map();let seq=0,loads=0;
  window.requestAnimationFrame=cb=>{frames.set(++seq,cb);return seq;};
  window.cancelAnimationFrame=key=>frames.delete(key);
  Object.defineProperties(panel,{clientWidth:{value:860,configurable:true},clientHeight:{value:540,configurable:true}});
  await t.view('native');
  t.native.onCatalogue({entries:[],sheets:[],layerAppearance:()=>{loads++;return {name:'Native',image:null};}});
  await t.open(new LogicDocument(data));await t.view('layer');
  assert(panel.querySelector('[data-layer-window]'));assert(panel.querySelector('[data-block-id=n1]'));
  const count=loads;
  assert(loads>0);
  event(panel,'scroll');const step=()=>{const [key,cb]=frames.entries().next().value;frames.delete(key);cb();};
  step();assert.equal(loads,count);
  $('layer-adjacent').click();assert.equal(panel.querySelectorAll('[data-adjacent]').length,2);
  click('zoom-in');click('zoom-out');click('focus-selection');
  $('search').value='NOT130';event('search','input');$('block-list').firstChild.click();
  assert(panel.querySelector('[data-block-id=n130]'));assert(!panel.querySelector('[data-block-id=n1]'));
  click('fit');assert.equal(panel.querySelectorAll('rect[data-block-id]').length,128);
  step();assert.equal(panel.querySelectorAll('rect[data-block-id]').length,130);
  click('focus-selection');assert(panel.querySelector('[data-block-id=n130]'));
  click('clear-selection');click('fit');assert(frames.size);
  await t.view('timeline');assert(!frames.size);
  event(panel,'scroll');assert(!frames.size);
  await t.view('layer');assert(panel.querySelector('[data-layer-window]'));
  $('layer-select').value='1';event('layer-select','change');
  assert.equal(panel.querySelector('svg').dataset.layerWindow,'1');
  $('layer-adjacent').click();assert(!panel.querySelector('[data-layer-window]'));
  await t.open(LogicDocument.create());assert.match(panel.textContent,/0 blocks/);
 }finally{t.close();}
});

test('visible layer cells refresh live state while retaining elements and avoiding unbounded caches',async()=>{
 const t=await appFixture(),{$}=t;
 try{
  const {layerWindow}=await import('../web/layer-window.js');
  const data=circuit();data.blocks=Array.from({length:520},(_,i)=>({...data.blocks[0],id:'m'+i,position:{x:i%26,y:0,z:Math.floor(i/26)}}));
  const other={...data.blocks[0],id:'top',position:{x:0,y:1,z:0}};
  const index={byId:new Map([...data.blocks,other].map(b=>[b.id,b])),floors:new Map([[0,data.blocks],[1,[other]]])};
  const panel=$('diagram'),floor=layerWindow(panel,()=>{});
  const frames=new Map();let seq=0;
  window.requestAnimationFrame=cb=>{frames.set(++seq,cb);return seq;};
  window.cancelAnimationFrame=key=>frames.delete(key);
  Object.defineProperties(panel,{clientWidth:{value:5000,configurable:true},clientHeight:{value:5000,configurable:true}});
  floor.show(index,0,true,null,[{blockId:'m0',active:false}],'m0',1);
  while(frames.size){const [key,cb]=frames.entries().next().value;frames.delete(key);cb();}
  const node=panel.querySelector('[data-block-id=m0]');
  const above=panel.querySelector('[data-neighbour=top]');
  assert.equal(above.dataset.active,'true');
  document.body.dataset.vision='contrast';
  const mark=document.createElementNS('http://www.w3.org/2000/svg','path');mark.dataset.visionMark='';node.append(mark);
  floor.refresh([{blockId:'m0',active:false},{blockId:'top',active:false}]);
  assert.equal(above.dataset.active,'false');assert.equal(above.getAttribute('pointer-events'),'none');
  assert.equal(node.dataset.active,'false');floor.refresh();
  assert.equal(node.dataset.active,'true');assert.equal(node.querySelector('[data-vision-mark]'),mark);assert.equal(panel.querySelectorAll('[data-block-id]').length,520);
  Object.defineProperties(panel,{clientWidth:{value:120},clientHeight:{value:120}});
  floor.zoom(0);floor.refresh([{blockId:'m0',active:false}]);
  assert.equal(panel.querySelector('[data-block-id=m0]').getAttribute('fill'),'#3b9eff');
  floor.refresh([]);assert.equal(panel.querySelector('[data-block-id=m0]').getAttribute('fill'),'#79e4b4');
  floor.stop();
 }finally{t.close();}
});

test('sparse small layers retain their full neighbour set and extreme spans switch to the window',async()=>{
 const t=await appFixture(),{$}=t;
 try{
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},410).addBlock({x:100,y:1,z:0},405);
  await t.open(doc);await t.view('layer');$('layer-adjacent').click();
  assert.equal($('diagram').querySelectorAll('[data-adjacent]').length,1);
  assert(!$('diagram').querySelector('[data-layer-window]'));
  for(const key of ['x','z']){
   const data=doc.snapshot();data.blocks[1].position[key]=3000;
   await t.open(new LogicDocument(data));$('layer-adjacent').click();
   assert($('diagram').querySelector('[data-layer-window]'));
  }
 }finally{t.close();}
});

test('adjacent previews follow playback without acquiring selection handles',async()=>{
 const t=await appFixture({offline:false}),{$,event}=t;
 try{
  const {defaultRailClock}=await import('../src/projects/DefaultRailClock.js');
  const doc=defaultRailClock(),p=doc.block('n21').position;
  await t.view('native');
  t.native.onCatalogue({entries:[],sheets:[],layerAppearance:(_,on)=>({name:'Face',textureId:on?21:20,image:'data:image/png;base64,AAAA'})});
  await t.open(doc.moveBlock('n21',{...p,y:1}));await t.view('layer');
  $('layer-adjacent').click();
  const node=$('diagram').querySelector('[data-neighbour=n21]');
  assert(node);assert(!node.hasAttribute('data-block-id'));
  for(const [step,texture] of [[0,'20'],[2,'21'],[0,'20']]){
   $('sim-cursor').value=String(step);event('sim-cursor','input');
   assert.equal(node.querySelector('image').dataset.blockTexture,texture);
   assert(node.isConnected);
  }
 }finally{t.close();}
});

test('continuous scrolling keeps the ruler, reuses nearby tracks and reaches both ends without paging',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.open(new LogicDocument(circuit()));
  const panel=$('diagram'),first=()=>panel.querySelector('[data-signal-lane]');
  Object.defineProperties(panel,{clientHeight:{value:600},clientWidth:{value:760}});
  await t.view('timeline');
  const step=48*.92,initial=first();
  const scroll=n=>{panel.scrollTop=step*n;event(panel,'scroll');};
  assert(!event(panel,'wheel',{deltaY:5}).defaultPrevented);
  scroll(3);assert.equal(first(),initial);
  assert.match(panel.querySelector('[data-ruler]').getAttribute('transform'),/144/);
  scroll(43);assert.equal(first().dataset.blockId,'n42');
  assert.equal($('signal-count').textContent,'42–65/131');
  assert.equal(panel.scrollTop,43*step);
  assert(panel.querySelector('[data-ruler] [data-seek]'));
  scroll(121);assert.equal($('signal-count').textContent,'108–131/131');
  assert($('signals-next').disabled);
  scroll(5);click('signals-prev');assert.equal(first().dataset.blockId,'n1');
  click('signals-next');assert.equal(panel.scrollTop,24*step);
  while(!$('signals-next').disabled)click('signals-next');
  scroll(120);assert.equal(first().dataset.blockId,'n121');
  scroll(24);click('signals-prev');click('signals-next');
  assert(event(panel,'wheel',{ctrlKey:true,deltaY:-5}).defaultPrevented);
  assert(Math.abs(panel.scrollTop-24*step*1.1)<.01);
  click('fit');assert.equal(panel.scrollTop,0);
  assert.equal(panel.style.getPropertyValue('--lane-tail'),'');
  assert(event(panel,'wheel',{deltaY:5}).defaultPrevented);
  await t.view('schematic');event(panel,'scroll');
 }finally{t.close();}
});

test('SVG exports the ordered filtered digital list across virtual windows without moving the editor',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const data=circuit();data.blocks[49].type=479;
  await t.open(new LogicDocument(data));await t.view('timeline');
  const save=async()=>{
   const before=$('diagram').firstElementChild,count=$('signal-count').textContent;
   click('svg');await t.flush();
   const svg=await t.downloads.at(-1).text();
   assert.equal($('diagram').firstElementChild,before);assert.equal($('signal-count').textContent,count);
   const doc=new window.DOMParser().parseFromString(svg,'image/svg+xml');
   assert.equal(doc.documentElement.localName,'svg');assert.equal(doc.querySelectorAll('svg').length,1);
   return [...doc.querySelectorAll('[data-signal-lane]')].map(g=>g.getAttribute('data-block-id'));
  };
  const expected=data.blocks.filter(b=>b.type!==479).map(b=>b.id);
  assert.deepEqual(await save(),expected);
  click('signals-next');event($('diagram').querySelector('[data-block-id=n25]'),'pointerdown',{button:0});
  click('lane-down');expected.splice(24,2,'n26','n25');
  while(!$('signals-next').disabled)click('signals-next');
  assert.deepEqual(await save(),expected);
  $('signal-search').value='NOT1';event('signal-search','input');
  assert.deepEqual(await save(),expected.filter(id=>id.startsWith('n1')));
  $('signal-search').value='no-match';event('signal-search','input');
  assert.deepEqual(await save(),[]);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});

test('one SVG ruler, scope, markers and correct unknown states across the 100-row calculation boundary',async()=>{
 const {exportTimelineSvg}=await import('../src/index.js');
 const data=circuit(),doc=new LogicDocument(data),lanes=data.blocks.map(b=>b.id);
 const trace=[1,3,4,5].map((n,i)=>({dispatchIndex:n,event:n,blockId:i===3?'n101':'n1',at:10,after:{active:true}}));
 const svg=exportTimelineSvg(doc,{trace,cursor:5},{lanes,start:1,a:3,b:5,reference:[],rail:false});
 for(const key of ['cycle-start','marker-a','marker-b','playback-cursor'])assert.equal(svg.split('data-'+key+'=').length,2);
 assert.equal(svg.split('data-difference=').length,5);
 assert.match(svg,/viewBox="0 0 720 6490"/);
 assert.match(svg,/4 events \/ 131 signals/);
 const lane=svg.split('data-block-id="n101"')[1].split('</g>')[0];
 assert.match(lane,/data-unknown/);assert.match(lane,/M170 4965H322M474 4939H550/);
 assert.equal(lane.split('data-unknown=').length,2);
});
