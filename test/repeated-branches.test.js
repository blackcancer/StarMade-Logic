/** @fileoverview Parallel branches and feedback must keep their actual direction and contacts. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,defaultRailClock,exportSchematicSvg,simulationFingerprint} from '../src/index.js';
import {arrangeSymbols} from '../src/commands/DiagramLayout.js';
import {parallelPlan} from '../src/commands/ParallelBranches.js';
import {appFixture} from './support/app-fixture.mjs';

function stages(n=3){
 let d=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
 for(let i=0;i<n;i++)for(const type of [408,410,407])d=d.addBlock({x:type,y:0,z:i},type);
 for(let i=0;i<n;i++){
   const k=i*3+2;
   d=d.connect('n1','n'+k).connect('n'+k,'n'+(k+1)).connect('n'+(k+1),'n'+(k+2));
 }
 return d;
}
test('Rail Clock follows repeated stages in reverse travel order and needs no bridges',()=>{
 const d=defaultRailClock(),plan=parallelPlan(d);
 assert.deepEqual(plan.groups.map(g=>g[0]),['n7','n6','n12','n13']);
 assert.deepEqual(plan.groups.map(g=>g.length),[5,5,5,5]);
 const loc=id=>d.block('n'+id).layout;
 for(const [rail,gate,inverter,delay,button] of [[7,18,10,2,14],[6,21,9,5,17],[12,20,8,4,16],[13,19,11,3,15]]){
   const lane=[1,rail,gate,inverter,delay].map(i=>loc(i).x);
   assert(lane.every((x,i)=>!i||x>lane[i-1]));
   assert.equal(loc(inverter).y,loc(delay).y);assert.equal(loc(button).x,loc(inverter).x);
   assert(loc(button).y>loc(inverter).y);assert(loc(gate).y<loc(button).y);
 }
 const svg=exportSchematicSvg(d);assert.equal((svg.match(/data-bridge-count="0"/g)||[]).length,25);
 assert.deepEqual(arrangeSymbols(d).snapshot(),d.snapshot());
 const scrambled=d.snapshot();scrambled.blocks.reverse();scrambled.connections.reverse();
 for(const b of scrambled.blocks){b.label='Renamed '+b.id;b.layout={x:1,y:1};}
 const restored=arrangeSymbols(new LogicDocument(scrambled));
 for(const b of d.readOnly().blocks)assert.deepEqual(restored.block(b.id).layout,b.layout);
});
test('parallel recognition works with other gates, counts and labels and rejects shared or asymmetric branches',()=>{
 const d=stages(),out=arrangeSymbols(d);
 assert.equal(parallelPlan(d).groups.length,3);assert.equal(parallelPlan(stages(2)).groups.length,2);
 assert.equal(simulationFingerprint(out),simulationFingerprint(d));assert.deepEqual(out.getEdges(),d.getEdges());
 for(const e of out.getEdges())assert(out.block(e.controllerId).layout.x<out.block(e.targetId).layout.x);
 assert.equal(parallelPlan(stages(2).connect('n2','n6')),null);
 assert.equal(parallelPlan(stages(2).updateBlock('n4',{type:405})),null);
 const locked=d.updateBlock('n4',{locked:true});assert.deepEqual(arrangeSymbols(locked).block('n4').layout,locked.block('n4').layout);
 assert.deepEqual(arrangeSymbols(d,['n1','n2']).block('n3').layout,d.block('n3').layout);
});
test('a repeated branch selects five members and exports only internal edges without writing a group',async()=>{
 const t=await appFixture();
 try{
  const {click,$}=t;
  assert.equal($('pattern-list').children.length,4);$('pattern-list').querySelector('[data-pick-stage]').click();
  assert.equal($('selection-count').textContent,'5 selected');
  $('pattern-list').querySelector('[data-save-stage]').click();await t.flush();
  const part=new LogicDocument(JSON.parse(await t.downloads.at(-1).text()));
  assert.equal(part.blockCount,5);assert.equal(part.getEdges().length,5);
  assert.equal(part.readOnly().groups[0].members.length,5);
  assert($('undo').disabled);click('group-selection');click('group-apply');
  assert.equal($('pattern-list').children.length,3);click('undo');
  assert.equal($('pattern-list').children.length,4);click('new');assert($('patterns').hidden);
 }finally{t.close();}
});

test('analysis bounds and partial tracks retain unknown and external relationships',()=>{
 const d=stages(2).snapshot();
 d.blocks[1].position.x=-408;d.blocks[4].position.x=408;d.blocks[4].position.z=0;
 d.connections[0].target=d.blocks[1].position;d.connections[1].controllers[0].position=d.blocks[1].position;
 d.connections[3].target=d.blocks[4].position;d.connections[4].controllers[0].position=d.blocks[4].position;
 assert.equal(parallelPlan(new LogicDocument(d)).groups[0][0],'n2');
 d.connections[0].target={x:1000,y:0,z:0};assert.equal(parallelPlan(new LogicDocument(d)),null);
 const large=LogicDocument.create().snapshot();large.nextId=3000;
 large.blocks=Array.from({length:2001},(_,x)=>({...d.blocks[0],position:{x,y:0,z:0},id:'n'+(x+1)}));
 assert.equal(parallelPlan(new LogicDocument(large)),null);
 const clock=defaultRailClock().snapshot();
 // Retain a smaller closed cycle, with two upstream branches outside of it.
 const rail=clock.blocks.find(b=>b.id==='n13');
 rail.orientation=clock.blocks.find(b=>b.id==='n12').orientation;
 const other=clock.blocks.find(b=>b.id==='n6');
 other.orientation=clock.blocks.find(b=>b.id==='n12').orientation;
 assert.equal(parallelPlan(new LogicDocument(clock)).groups.length,4);
});
