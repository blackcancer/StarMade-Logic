/** @fileoverview Directed graph semantics: fan-out is not sibling connectivity. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock,exportSchematicSvg,writeProject,LogicDocument} from '../src/index.js';
import {connectionDirection} from '../src/visual/SchematicDirection.js';
import {blockReference} from '../src/visual/BlockReference.js';
import {appFixture} from './support/app-fixture.mjs';

const route=(edgeId,points,unrouted=false)=>({edgeId,points,unrouted});
test('arrows follow all four tangents and use distinct stretches before converging tails',()=>{
 for(const [x,y,angle] of [[100,0,0],[-100,0,180],[0,100,90],[0,-100,-90]]){
  const r=route('a',[{x:0,y:0},{x,y}]);
  assert.deepEqual(connectionDirection(r,[r]),{x:x/2,y:y/2,angle});
 }
 const one=route('a',[{x:0,y:0},{x:100,y:0}]);
 const two=route('b',[{x:40,y:0},{x:100,y:0}]);
 assert.deepEqual(connectionDirection(one,[one,two]),{x:20,y:0,angle:0},'Arrow stays before the shared receiving tail');
 const occluded=route('bad',one.points,true);
 assert.deepEqual(connectionDirection(one,[occluded]),{x:50,y:0,angle:0},'Unrouted links do not reserve arrow positions');
 const apart=route('apart',[{x:120,y:0},{x:200,y:0}]);
 const crossing=route('crossing',[{x:50,y:-30},{x:50,y:30}]);
 assert.deepEqual(connectionDirection(one,[apart,crossing]),{x:81,y:0,angle:0},'Arrow avoids a crossing or bridge');
 const parallel=route('parallel',[{x:0,y:10},{x:100,y:10}]);
 const below=route('below',[{x:40,y:10},{x:40,y:40}]),above=route('above',[{x:60,y:-40},{x:60,y:-10}]);
 assert.deepEqual(connectionDirection(one,[parallel,below,above]),{x:50,y:0,angle:0});
 assert.deepEqual(connectionDirection(one,[],[{x:60,y:-10,width:40,height:20},{x:20,y:10,width:20,height:20},{x:30,y:-40,width:20,height:20}]),{x:30,y:0,angle:0},'Arrow avoids symbol selection footprints');
 const vertical=route('vertical',[{x:0,y:0},{x:0,y:100}]);
 assert.deepEqual(connectionDirection(vertical,[],[{x:-10,y:60,width:20,height:40}]),{x:0,y:30,angle:90});
 const nested=route('nested',[{x:20,y:0},{x:80,y:0}]);
 assert.deepEqual(connectionDirection(one,[nested]),{x:90,y:0,angle:0});
 assert.deepEqual(connectionDirection(one,[route('duplicate',one.points)]),{x:50,y:0,angle:0},'A fully coincident relation still has a direction');
 const short=route('short',[{x:0,y:0},{x:12,y:0},{x:12,y:8}]);
 assert.deepEqual(connectionDirection(short,[]),{x:6,y:0,angle:0},'Short connections keep a visible tangent without inventing a port');
});

test('OR18 commands NOT10 and SW14 without creating sibling links; reciprocal native links remain distinct',()=>{
 const doc=defaultRailClock(),before=writeProject(doc),svg=exportSchematicSvg(doc);
 const ids=new Map(doc.snapshot().blocks.map(b=>[blockReference(b),b.id]));
 const edges=doc.getEdges();
 for(const [from,to] of [['OR18','NOT10'],['OR18','SW14'],['SW14','OR18']]){
  const edge=edges.find(e=>e.controllerId===ids.get(from)&&e.targetId===ids.get(to));assert(edge);
  assert(svg.includes(`data-edge-id="${edge.id}" data-controller-id="${ids.get(from)}" data-target-id="${ids.get(to)}"`));
  assert(svg.includes(`data-wire-arrow="true" data-edge-id="${edge.id}"`));
 }
 assert(!edges.some(e=>e.controllerId===ids.get('NOT10')&&e.targetId===ids.get('SW14')||e.controllerId===ids.get('SW14')&&e.targetId===ids.get('NOT10')));
 assert.doesNotMatch(svg,/data-junction=|Junction dot = connected/);
 assert.equal(writeProject(doc),before,'Drawing cannot add or reverse authored relationships');
});

test('hover follows one native relationship rather than its source network and leaves selection intact',async()=>{
 const t=await appFixture();try{
  let doc=LogicDocument.create('Directed fan-out');
  for(let i=0;i<3;i++)doc=doc.addBlock({x:i*2,y:0,z:0},i?410:409).updateBlock('n'+(i+1),{layout:{x:i?400:0,y:i*140}});
  doc=doc.connect('n1','n2').connect('n1','n3').connect('n3','n1');
  await t.open(doc);
  const wires=[...t.$('diagram').querySelectorAll('[data-wire]')];assert.equal(wires.length,3);
  const one=wires.find(w=>w.dataset.controllerId==='n1'&&w.dataset.targetId==='n2');
  const sibling=wires.find(w=>w.dataset.controllerId==='n1'&&w.dataset.targetId==='n3');
  t.event(t.$('diagram').querySelector('[data-block-id="n1"]'),'pointerdown',{button:0,pointerId:1});
  const selection=t.$('selection-count').textContent;
  t.event(one,'pointerover');
  assert(one.classList.contains('followed-wire'));assert(!sibling.classList.contains('followed-wire'));
  assert.equal(t.$('diagram').querySelectorAll('[data-wire-arrow].followed-wire').length,1);
  assert.equal(t.$('diagram').querySelectorAll('[data-wire-halo].followed-wire').length,1);
  assert.equal(t.$('diagram').querySelector('[data-wire-follow-overlay]').getAttribute('d'),one.getAttribute('d'),'Follow the entire source-to-target path above shared trunk halos');
  assert.equal(t.$('selection-count').textContent,selection);
  t.event(sibling,'pointerover');assert(!one.classList.contains('followed-wire'));assert(sibling.classList.contains('followed-wire'));
  t.event('diagram','pointerleave');assert.equal(t.$('diagram').querySelectorAll('.followed-wire').length,0);
  assert.equal(t.$('diagram').querySelectorAll('[data-wire-follow-overlay]').length,0);
  assert.equal((await t.project()).connections.reduce((n,g)=>n+g.controllers.length,0),3);
 }finally{t.close();}
});
