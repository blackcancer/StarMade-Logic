/** @fileoverview Adaptive screen positions and saved schematic coordinates are distinct. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {network} from '../web/network.js';
import {appFixture} from './support/app-fixture.mjs';

function fixture(){
 const data=LogicDocument.create('Bus').addBlock({x:0,y:0,z:0},410).snapshot();
 data.blocks=Array.from({length:4},(_,x)=>({...data.blocks[0],id:'n'+(x+1),position:{x,y:0,z:0},layout:{x:x*240,y:x===3?200:0}}));
 data.connections=[{id:'g',target:data.blocks[1].position,controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:data.blocks[0].position}))}];
 data.nextId=1000;
 return new LogicDocument(data);
}
test('adaptive coordinates invert expanded cable lanes, retain authored gaps and support extrapolation',()=>{
 const d=fixture(),byId=new Map(d.snapshot().blocks.map(b=>[b.id,b]));
 byId.get('n4').layout.x=1800;
 const plan=network({byId,edges:d.getEdges()},true);
 const [a,b,c,e]=plan.nodes.values();
 assert(b.x-a.x>2400);assert.equal(e.x-c.x,1320);
 assert.deepEqual(plan.displacement(a,{x:b.x-a.x,y:e.y-a.y}),{x:240,y:200});
 assert.deepEqual(plan.displacement(b,{x:(a.x-b.x)/2,y:0}),{x:-120,y:0});
 assert.deepEqual(plan.displacement(a,{x:-100,y:-80}),{x:-100,y:-80});
 assert.deepEqual(plan.displacement(e,{x:40,y:40}),{x:40,y:40});
});
test('adaptive drag previews the selection, respects locks, cancels and undoes without changing native records',async()=>{
 const t=await appFixture(),{$,event,click,key}=t;
 try{
  const d=fixture(),panel=$('diagram');
  Object.defineProperties(panel,{clientWidth:{value:20000},clientHeight:{value:20000}});
  await t.open(d);click('toggle-ribbon');
  const action=id=>$('band-actions').querySelector('[data-run="'+id+'"]');
  assert(!action('auto-layout'));click('link-detail');assert(action('auto-layout'));
  const node=id=>panel.querySelector('g[data-block-id='+id+']');
  const down=(id,extra={})=>event(node(id),'pointerdown',{button:0,pointerId:4,clientX:40,clientY:20,...extra});
  const move=(x,y)=>event(panel,'pointermove',{pointerId:4,clientX:40+x,clientY:20+y,altKey:true});
  const up=()=>event(panel,'pointerup',{pointerId:4});
  const first=node('n3');down('n3');assert.equal(node('n3'),first);
  move(90,-70);
  const old=panel.querySelector('[data-move-preview]');assert(old);
  move(95,-80);
  assert(!old.isConnected);assert.equal(panel.querySelectorAll('[data-move-preview]').length,1);
  key('Escape');up();
  assert.deepEqual(await t.project(),d.snapshot());
  down('n3');up();assert($('undo').disabled);
  down('n3');move(0,0);up();assert($('undo').disabled);
  down('n2');move(32,40);key('Escape');
  down('n1',{ctrlKey:true});down('n1');move(40,20);key('Escape');
  down('n1');move(32,40);click('link-map');up();assert(!action('auto-layout'));click('link-detail');
  assert.deepEqual(await t.project(),d.snapshot());
  click('clear-selection');down('n3');up();down('n4',{ctrlKey:true});assert(action('align-column'));down('n3');move(90,-70);
  assert.equal(panel.querySelectorAll('[data-move-preview] rect').length,2);
  up();
  const after=await t.project(),expected=d.snapshot();
  for(const block of expected.blocks.slice(2)){block.layout.x+=90;block.layout.y-=70;}
  assert.deepEqual(after,expected);
  assert(!panel.querySelector('[data-move-preview]'));
  click('undo');assert.deepEqual(await t.project(),d.snapshot());
  down('n1');move(-80,-75);assert(panel.querySelector('[data-move-preview] path'));
  event(panel,'pointercancel',{pointerId:4});assert.deepEqual(await t.project(),d.snapshot());
  click('fit');down('n3');move(42,35);up();click('undo');
  down('n1');up();click('lock-symbols');
  assert(node('n1').hasAttribute('data-locked'));
  down('n1');move(-100,-100);up();
  assert.deepEqual((await t.project()).blocks[0].layout,d.block('n1').layout);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
