/** @fileoverview Adaptive schematic tracks for large native circuits. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LogicDocument,SmtplAdapter} from '../src/index.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {network} from '../web/network.js';
import {appFixture} from './support/app-fixture.mjs';

test('detailed memory preserves every directed identity, symbol, port and native layout order',async()=>{
 const doc=new SmtplAdapter(await loadDecoder()).read(new Uint8Array(await readFile('test/fixtures/starmadedock/1-bit-memory.smtpl')),'Memory');
 const edges=doc.getEdges(),byId=new Map(doc.readOnly().blocks.map(b=>[b.id,b]));
 const plan=network({edges,byId},true),svg=plan.svg('all',null);
 assert.match(svg.slice(0,200),/data-routing-detail="adaptive"/);
 assert.equal((svg.match(/data-port="/g)??[]).length,3742);
 assert.equal((svg.match(/data-wire-arrow=/g)??[]).length,7753);
 assert.deepEqual([...svg.matchAll(/data-wire="true" data-edge-id="([^"]+)" data-controller-id="([^"]+)" data-target-id="([^"]+)"/g)].map(m=>m.slice(1)),edges.map(e=>[e.id,e.controllerId,e.targetId]));
 for(const axis of ['x','y']){
  const nodes=[...plan.nodes.values()].sort((a,b)=>a.block.layout[axis]-b.block.layout[axis]);
  nodes.slice(1).forEach((n,i)=>{if(nodes[i].block.layout[axis]<n.block.layout[axis])assert(nodes[i][axis]<n[axis]);});
 }
 for(const r of plan.routes){
  assert.deepEqual(r.points[0],r.from.output);assert.deepEqual(r.points.at(-1),r.to.input);
 }
 assert.equal(plan.nodes.get('n1155').outs.length,257);
 for(const n of plan.nodes.values()){
  const tracks=n.ins.concat(n.outs);
  for(const r of tracks){
   assert(r.points[4][1]<Math.min(r.points[2][1],r.points[7][1])||r.from.row!==r.to.row);
  }
 }
 assert.equal(new Set(plan.nodes.get('n1155').outs.map(r=>r.points[2][1])).size,257);
});

test('adaptive layout separates coincident symbols and remote terminals without moving authored blocks',()=>{
 const byId=new Map(['a','b','c'].map((id,i)=>[id,{id,type:405,layout:{x:i===2?100:0,y:-10}}]));
 const p={x:4,y:3,z:2};
 const edges=[{id:'one',controllerId:'a',targetId:'a'},{id:'ext',controllerId:null,controller:p,targetId:'b'},{id:'pair',controllerId:'b',targetId:'c'}];
 const plan=network({edges,byId},true);
 assert.notEqual(plan.nodes.get('a').y,plan.nodes.get('b').y);
 assert.equal(byId.get('a').layout.y,-10);
 assert.match(plan.svg('all',null),/EXT 4, 3, 2/);
 assert.equal(plan.routes[0].points.length,10);
 assert.deepEqual(plan.routes[0].points[1],[plan.nodes.get('a').x+120,plan.nodes.get('a').output[1]]);
});

test('large schematic ports change real connections and support undo, filtering and export',async()=>{
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
 data.blocks=Array.from({length:3},(_,x)=>({...data.blocks[0],id:'n'+(x+1),position:{x,y:0,z:0},layout:{x:200*x,y:0}}));
 data.nextId=10000;
 data.connections=[{id:'g',target:data.blocks[0].position,controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:data.blocks[1].position}))}];
 const t=await appFixture(),{$,event,click}=t;
 try{
  const panel=$('diagram');
  Object.defineProperties(panel,{clientWidth:{value:20000},clientHeight:{value:20000}});
  await t.open(new LogicDocument(data));click('link-detail');
  const port=(id,side)=>panel.querySelector('[data-block-id='+id+'] [data-port='+side+']');
  assert.equal(panel.querySelectorAll('[data-port]').length,6);
  assert($('sheet-controls').hidden);
  assert.equal($('link-map').getAttribute('aria-pressed'),'false');
  event(port('n1','output'),'pointerdown',{button:0});
  event(port('n3','input'),'pointerdown',{button:0});
  assert.equal((await t.project()).connections.flatMap(g=>g.controllers).length,302);
  $('link-direction').value='in';event('link-direction','change');
  assert.equal(panel.querySelectorAll('[data-wire]').length,1);
  assert.equal(panel.querySelector('[data-wire]').dataset.controllerId,'n1');
  click('undo');await t.flush();
  assert.equal((await t.project()).connections.flatMap(g=>g.controllers).length,301);
  $('link-direction').value='all';event('link-direction','change');
  click('svg');await t.flush();
  assert.equal((await t.downloads.at(-1).text()).match(/data-wire="true"/g).length,301);
  click('link-map');assert.equal(panel.querySelectorAll('[data-port]').length,0);
  click('link-detail');assert.equal(panel.querySelectorAll('[data-port]').length,6);
  click('link-detail');assert(!$('sheet-controls').hidden);
 }finally{t.close();}
});
