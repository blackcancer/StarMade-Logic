/** @fileoverview No two native relationships may use the same visible cable. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock} from '../src/index.js';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';

function verify(blocks,edges){
 const {routes}=routeSchematicWires(blocks,edges,120,72);
 assert.equal(routes.length,edges.length);
 const segments=[];
 for(const route of routes){
  assert(!route.unrouted,route.edgeId);
  const edge=edges.find(e=>e.id===route.edgeId);
  assert.equal(route.target,edge.targetId);
  assert.equal(route.net,edge.controllerId);
  const coords=[...route.path.matchAll(/[MLQ](-?[\d.]+) (-?[\d.]+)(?: (-?[\d.]+) (-?[\d.]+))?/g)].map(m=>m[3]?[+m[3],+m[4]]:[+m[1],+m[2]]);
  assert.deepEqual(coords[0],Object.values(route.points[0]));
  assert.deepEqual(coords.at(-1),Object.values(route.points.at(-1)));
  for(let i=1;i<coords.length;i++){
   const a=coords[i-1],b=coords[i];
   for(const [c,d,id] of segments){
    if(id===route.edgeId)continue;
    const det=p=>(p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]);
    if(det(c)||det(d))continue;
    const axis=a[0]===b[0]?1:0;
    assert(Math.max(Math.min(a[axis],b[axis]),Math.min(c[axis],d[axis]))>=Math.min(Math.max(a[axis],b[axis]),Math.max(c[axis],d[axis])),route.edgeId+' shares a cable with '+id);
   }
   segments.push([a,b,route.edgeId]);
  }
 }
}
test('clock connections have independent strokes, even with a common controller',()=>{
 const doc=defaultRailClock();verify(doc.snapshot().blocks,doc.getEdges());
});
test('five cables can enter and leave a single contact independently',()=>{
 for(const reverse of [false,true]){
  const blocks=[{id:'hub',type:666,layout:{x:reverse?600:0,y:260}}];
  const edges=[];
  for(let i=0;i<5;i++){
   const id='b'+i;blocks.push({id,type:409,layout:{x:reverse?0:600,y:i*130}});
   edges.push({id,controllerId:reverse?id:'hub',targetId:reverse?'hub':id});
  }
  verify(blocks,edges);
 }
});
test('external endpoints on a shared row retain their separate identities',()=>{
 const blocks=[{id:'hub',type:409,layout:{x:0,y:0}}];
 const edges=[{id:'a',controllerId:'hub',targetId:null},{id:'b',controllerId:'hub',targetId:null}];
 const {routes}=routeSchematicWires(blocks,edges,120,72);
 assert(routes.every(r=>!r.unrouted));
 assert.notDeepEqual(routes[0].points.at(-1),routes[1].points.at(-1));
});
test('a blocked link cannot add bridges to a later independent route',()=>{
 const blocks=[[0,0],[0,0],[300,0],[0,220],[300,220]].map(([x,y],i)=>({id:String(i),type:408,layout:{x,y}}));
 const {routes}=routeSchematicWires(blocks,[{id:'a',controllerId:'0',targetId:'2'},{id:'b',controllerId:'3',targetId:'4'}],120,72);
 assert(routes[0].unrouted);
 assert.equal(routes[1].bridges,0);
 assert.equal(routes[1].unrouted,false);
});

test('blocked connections keep their two actual references in the drawing',async()=>{
 const {LogicDocument,exportSchematicSvg}=await import('../src/index.js');
 let doc=LogicDocument.create();
 for(let i=0;i<3;i++)doc=doc.addBlock({x:i,y:0,z:0},410).updateBlock('n'+(i+1),{layout:{x:i===2?350:0,y:0}});
 const svg=exportSchematicSvg(doc.updateBlock('n1',{label:'A & B'}).connect('n1','n3'));
 assert.match(svg,/data-routing-error="[^"]+" data-controller-id="n1" data-target-id="n3"/);
 assert.match(svg,/A &amp; B → NOT3/);
 assert.doesNotMatch(svg,/data-wire="true"/);
});

test('long references and external endpoints are preserved in the full title',async()=>{
 const {LogicDocument,exportSchematicSvg}=await import('../src/index.js');
 let doc=LogicDocument.create();
 for(let i=0;i<2;i++)doc=doc.addBlock({x:i,y:0,z:0},410).updateBlock('n'+(i+1),{layout:{x:0,y:0},label:'LONG_REFERENCE_FOR_TESTING_'+i});
 const data=doc.connect('n1','n2').snapshot();
 data.connections[0].target.x=100;
 const output=exportSchematicSvg(new LogicDocument(data));
 assert.match(output,/LONG_REFERENCE_FOR_TESTING_0 → EXTERNAL/);
 data.connections[0].target.x=1;data.connections[0].controllers[0].position.x=100;
 assert.match(exportSchematicSvg(new LogicDocument(data)),/EXTERNAL → LONG_REFERENCE_FOR_TESTING_1/);
});
