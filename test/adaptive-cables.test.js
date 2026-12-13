/** @fileoverview Paper-space edits never create or merge native links. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {network} from '../web/network.js';
import {appFixture} from './support/app-fixture.mjs';

function fixture(){
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
 data.blocks=Array.from({length:4},(_,x)=>({...data.blocks[0],id:'n'+(x+1),position:{x,y:0,z:0},layout:{x:(x%2)*650,y:x<2?0:600}}));
 data.nextId=1000;
 data.connections=[{id:'one',target:data.blocks[1].position,controllers:[{id:'a',position:data.blocks[0].position}]},{id:'rest',target:data.blocks[3].position,controllers:Array.from({length:300},(_,i)=>({id:'c'+i,position:data.blocks[2].position}))}];
 return new LogicDocument(data);
}
const draw=document=>network({document,edges:document.getEdges(),byId:new Map(document.readOnly().blocks.map(b=>[b.id,b]))},true);
test('adaptive waypoint constraints preserve every automatic neighbour and identify obstructed paths',()=>{
 const d=fixture(),base=draw(d),[a]=base.routes;
 const locked=d.setRoute('c0',base.routes[1].points.slice(2,-2).map(([x,y])=>({x,y})));
 assert.deepEqual(draw(locked).routes[1].points,base.routes[1].points);
 assert(!draw(locked).routes[1].failed);
 const pivot={x:a.from.x+350,y:-90};
 const routed=draw(d.setWaypoints('a',[pivot]));
 assert.match(routed.svg('all'),/data-waypoint="a"/);
 assert(routed.minY<=pivot.y);
 assert.deepEqual(routed.routes.slice(1).map(r=>r.points),base.routes.slice(1).map(r=>r.points));
 const impossible=draw(d.setWaypoints('a',[{x:a.from.x+40,y:a.from.y+30}]));
 assert.match(impossible.svg('all'),/data-routing-error="a"/);
 assert.doesNotMatch(impossible.svg('all'),/data-wire="true" data-edge-id="a"/);
 assert.match(draw(d.setRoute('a',[{x:0,y:0},{x:1,y:0}])).svg('all'),/data-routing-error="a"/);
});
test('adaptive menu locks, shifts, unlocks and restores the original connection',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const d=fixture(),panel=$('diagram');
  Object.defineProperties(panel,{clientWidth:{value:20000},clientHeight:{value:20000}});
  await t.open(d);click('link-detail');
  const wire=()=>panel.querySelector('[data-wire][data-edge-id=a]');
  function run(label,x,y){
   event(wire(),'contextmenu',{clientX:x,clientY:y});
   const item=[...$('native-context-menu').children].find(b=>b.textContent===label);
   assert(item,label);item.click();
  }
  const cells=JSON.parse(wire().dataset.cells);
  const mid=cells.find((p,i)=>i>0&&p.x-cells[i-1].x>100);
  run('Lock route',mid.x-50,mid.y);assert(wire().hasAttribute('data-route-locked'));
  run('Move segment',mid.x-50,mid.y);
  event(panel,'pointermove',{clientX:mid.x-50,clientY:mid.y-32});
  event(panel,'pointerdown',{button:0,clientX:mid.x-50,clientY:mid.y-32});
  assert(JSON.parse(wire().dataset.cells).some(p=>p.y===mid.y-32));
  run('Unlock route',mid.x-50,mid.y-32);
  assert.deepEqual(await t.project(),d.snapshot());
  run('Add waypoint',mid.x-50,mid.y);
  event(panel,'pointerdown',{button:0,clientX:mid.x-50,clientY:mid.y-70});
  assert(panel.querySelector('[data-waypoint=a]'));
  run('Automatic route',mid.x-50,mid.y-70);
  assert.deepEqual(await t.project(),d.snapshot());assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
