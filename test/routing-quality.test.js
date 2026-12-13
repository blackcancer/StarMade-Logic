/** @fileoverview Geometric acceptance: direct connections, obstacle safety and identity invariance. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';
import {defaultRailClock,exportSchematicSvg} from '../src/index.js';
import {fixture} from './helpers.js';
const block=(id,x,y,type=407)=>({id,type,layout:{x,y}});
const edge=(id,controllerId,targetId)=>({id,controllerId,targetId});
const bendCount=routes=>routes.reduce((n,r)=>n+Math.max(0,r.points.length-2),0);
test('aligned clear terminals connect directly, including non-grid translations',()=>{
 for(const [x,y] of [[0,0],[3,7],[-103,-69]]){
  const r=routeSchematicWires([block('a',x,y),block('b',x+300,y)],[edge('ab','a','b')],120,72).routes[0];
  assert.deepEqual(r.points,[{x:x+100,y:y+41},{x:x+320,y:y+41}]);assert.equal(r.bridges,0);
 }
});
test('renaming opaque identities cannot change wire geometry or quality',()=>{
 const doc=defaultRailClock(),blocks=doc.snapshot().blocks,edges=doc.getEdges();
 const names=new Map(blocks.map((b,i)=>[b.id,'r'+String(blocks.length-i).padStart(3,'0')]));
 const original=routeSchematicWires(blocks,edges,120,72);
 const renamed=routeSchematicWires(blocks.map(b=>({...b,id:names.get(b.id)})),edges.map(e=>({...e,controllerId:names.get(e.controllerId),targetId:names.get(e.targetId)})),120,72);
 const paths=r=>r.routes.map(w=>[w.edgeId,w.path]).sort();assert.deepEqual(paths(renamed),paths(original));
 assert.equal(original.routes.filter(r=>r.unrouted).length,0,'Every clock connection must be drawn');
 assert(bendCount(original.routes)<180,'Clock must improve on the audited 222 bends');
 assert(original.routes.reduce((n,r)=>n+r.bridges,0)<66,'Clock must improve on the audited 66 crossings');
});

test('routing cache ignores electrical state but protects geometry from caller mutations',()=>{
 const blocks=[block('a',0,0),block('b',300,0)],edges=[edge('ab','a','b')];
 const original=routeSchematicWires(blocks,edges,120,72);
 original.routes[0].points[0].x=999;original.inputs.clear();
 const again=routeSchematicWires(blocks.map(b=>({...b,active:true,label:'renamed'})),edges,120,72);
 assert.equal(again.routes[0].points[0].x,100);assert.equal(again.inputs.size,2);
 for(let i=0;i<10;i++)routeSchematicWires([block('a',i+1,0),block('b',301+i,0)],edges,120,72);
 assert.deepEqual(routeSchematicWires(blocks,edges,120,72),again);
});
test('coincident layouts and duplicate geometric connections have deterministic diagnostics',()=>{
 const blocks=[block('a',0,0),block('b',0,0),block('c',300,0)];
 const edges=[edge('z','b','c'),edge('y','a','c'),edge('x','a','c')];
 const r=routeSchematicWires(blocks,edges,120,72);
 assert.equal(r.routes.length,3);assert(r.routes.every(w=>w.unrouted&&w.path===''));
 assert.deepEqual(r,routeSchematicWires(blocks,[...edges].reverse(),120,72));
});

test('an occluded terminal is diagnosed without pretending its native connection vanished',()=>{
 const document=fixture().updateBlock('n2',{layout:{x:0,y:0}}),svg=exportSchematicSvg(document);
 assert.equal(document.getEdges().length,1);
 assert.match(svg,/data-routing-error=/);assert.match(svg,/Unrouted connection/);
 assert.doesNotMatch(svg,/data-wire="true"/);
 assert.equal((svg.match(/data-port="input"/g)??[]).length,2);
});

test('short feedback paths remain clear when a different network spans their row',()=>{
 const doc=defaultRailClock(),result=routeSchematicWires(doc.snapshot().blocks,doc.getEdges(),120,72);
 for(const id of ['n48','n56']){
  const route=result.routes.find(r=>r.edgeId===id);assert(!route.unrouted);
  let length=0;
  for(let i=1;i<route.points.length;i++){
   const a=route.points[i-1],b=route.points[i];length+=Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
   for(const other of result.routes){if(other.net===route.net)continue;
    for(let j=1;j<other.points.length;j++){
     const c=other.points[j-1],d=other.points[j];if((a.y===b.y)===(c.y===d.y))continue;
     const h=a.y===b.y?[a,b]:[c,d],v=a.y===b.y?[c,d]:[a,b];
     const crosses=v[0].x>Math.min(h[0].x,h[1].x)&&v[0].x<Math.max(h[0].x,h[1].x)&&h[0].y>Math.min(v[0].y,v[1].y)&&h[0].y<Math.max(v[0].y,v[1].y);
     assert(!crosses,`${id} has an avoidable crossing with ${other.edgeId}`);
    }
   }
  }
  assert(length<500,'A short feedback must not become a long exterior detour');
 }
});

test('widely scattered symbols keep a direct route without allocating the whole lattice',()=>{
 const blocks=[block('a',0,0),block('b',300,0),...Array.from({length:32},(_,i)=>block('far'+i,1000+i*317,1000+i*211))];
 const [wire]=routeSchematicWires(blocks,[edge('ab','a','b')],120,72).routes;
 assert.deepEqual(wire.points,[{x:100,y:41},{x:320,y:41}]);
 assert.equal(wire.unrouted,false);
});
