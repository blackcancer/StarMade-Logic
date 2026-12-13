/** @fileoverview Network colours, junction semantics and parallel wiring separation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock,exportSchematicSvg,writeProject} from '../src/index.js';
import {schematicWireColour} from '../src/visual/SchematicAppearance.js';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';
test('network colours are stable identities, not activation or reference labels',()=>{
 for(const id of ['','n1','n2','external:long-controller-42','é'])assert.match(schematicWireColour(id),/^#[0-9a-f]{6}$/);
 assert.notEqual(schematicWireColour('n1'),schematicWireColour('n2'));
 const doc=defaultRailClock(),before=writeProject(doc),svg=exportSchematicSvg(doc),edited=exportSchematicSvg(doc.updateBlock('n2',{label:'MASTER_CLOCK',active:false}));
 const colours=value=>[...value.matchAll(/<path data-wire="true"[^>]+/g)].map(match=>match[0].match(/data-net="([^"]+)".*?stroke="([^"]+)"/).slice(1));
 assert.deepEqual(colours(svg),colours(edited));assert.equal(writeProject(doc),before);
 assert(new Set(colours(svg).map(row=>row[1])).size>=8);
 for(const [net,colour] of colours(svg))assert.equal(colour,schematicWireColour(net));
 assert.equal((svg.match(/data-wire-halo="true"/g)??[]).length,doc.getEdges().length);
 assert.doesNotMatch(svg,/data-junction=/);
 assert.equal((svg.match(/data-wire-arrow="true"/g)??[]).length,doc.getEdges().length);
});
test('different networks use separated parallel lanes when free space is available',()=>{
 const blocks=[{id:'a',layout:{x:0,y:0}},{id:'b',layout:{x:0,y:160}},{id:'c',layout:{x:520,y:0}},{id:'d',layout:{x:520,y:160}}];
 const edges=[{id:'ac',controllerId:'a',targetId:'d'},{id:'bd',controllerId:'b',targetId:'c'}];
 const result=routeSchematicWires(blocks,edges,120,72);
 const longSegments=route=>route.points.slice(1).map((b,i)=>[route.points[i],b]).filter(([a,b])=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>=64);
 for(const [a,b] of longSegments(result.routes[0]))for(const [c,d] of longSegments(result.routes[1])){
  const horizontal=a.y===b.y;if(horizontal!==(c.y===d.y))continue;
  const axis=horizontal?'x':'y',cross=horizontal?'y':'x';
  const overlap=Math.min(Math.max(a[axis],b[axis]),Math.max(c[axis],d[axis]))-Math.max(Math.min(a[axis],b[axis]),Math.min(c[axis],d[axis]));
  if(overlap>=32)assert(Math.abs(a[cross]-c[cross])>=16,'Distinct parallel wires must not merge');
 }
 assert.equal(result.junctions.length,0,'A crossing between two sources is not a junction');
 assert(result.routes.every(route=>!route.unrouted),'Both connections remain routed');
 assert(result.routes.reduce((sum,route)=>sum+route.bridges,0)<=1,'This two-network fixture needs no more than one crossing');
 assertClearRoutes(blocks,edges,result.routes);
});
test('different sources remain separated except at their shared destination contact',()=>{
 const doc=defaultRailClock(),{routes}=routeSchematicWires(doc.snapshot().blocks,doc.getEdges(),120,72);
 for(let i=0;i<routes.length;i++)for(let j=0;j<i;j++){
  const p=routes[i],q=routes[j];if(p.net===q.net)continue;
  for(let a=1;a<p.points.length;a++)for(let b=1;b<q.points.length;b++){
   const [u,v,s,t]=[p.points[a-1],p.points[a],q.points[b-1],q.points[b]],h=u.y===v.y;
   if(h!==(s.y===t.y))continue;const axis=h?'x':'y',cross=h?'y':'x';
   const overlap=Math.min(Math.max(u[axis],v[axis]),Math.max(s[axis],t[axis]))-Math.max(Math.min(u[axis],v[axis]),Math.min(s[axis],t[axis]));
   const sharedTerminal=p.target===q.target&&a===p.points.length-1&&b===q.points.length-1;
   if(sharedTerminal){assert.deepEqual(p.points.at(-1),q.points.at(-1));continue;}
   if(overlap>0)assert.notEqual(u[cross],s[cross],`${p.net} overlaps ${q.net}`);
   if(overlap>=32)assert(Math.abs(u[cross]-s[cross])>=16,`${p.net} too close to ${q.net}`);
  }
 }
});
test('nearby symbols route through the nearest clear channel without a forced exterior detour',()=>{
 for(const upper of [false,true]){
  const blocks=[{id:'a',layout:{x:0,y:0}},{id:'b',layout:{x:300,y:0}},{id:'overlap',layout:{x:110,y:0}}];
  if(upper)blocks.push({id:'lower-obstacle',layout:{x:0,y:400}});
  const {routes}=routeSchematicWires(blocks,[{id:'ab',controllerId:'a',targetId:'b'}],120,72);
  assert.equal(routes.length,1);const points=routes[0].points;
  assert.deepEqual(points[0],{x:100,y:41});assert.equal(points.at(-1).x,320);
  assert.equal(routes[0].unrouted,false);
  assertClearRoutes(blocks,[{id:'ab',controllerId:'a',targetId:'b'}],routes);
  assert(points.some(p=>p.y<0||p.y>72),'Wire must pass around the intervening symbol');
  for(let i=1;i<points.length;i++)assert(points[i-1].x===points[i].x||points[i-1].y===points[i].y);
 }
});
test('nearby bridges share one arch and never double back, in either direction',async()=>{
 const {pathWithBridges}=await import('../src/visual/SchematicRouting.js');
 for(const vertical of [false,true])for(const reverse of [false,true]){
  const p=n=>vertical?{x:0,y:n}:{x:n,y:0};
  const points=reverse?[p(100),p(0)]:[p(0),p(100)];
  const path=pathWithBridges(points,[30,38,54,84].map(n=>({segment:0,...p(n)})));
  assert.equal((path.match(/ Q/g)??[]).length,2);
  const expected=vertical?(reverse?'L0 60 Q7 42 0 24':'L0 24 Q7 42 0 60'):(reverse?'L60 0 Q42 -7 24 0':'L24 0 Q42 -7 60 0');
  assert(path.includes(expected));
 }
});
test('actual crossings have exactly one bridge owner independently of connection insertion order',()=>{
 const document=defaultRailClock(),blocks=document.snapshot().blocks,edges=document.getEdges();
 // Preserve the original crossing fixture independently of the automatic layout.
 blocks.forEach((b,i)=>{b.layout={x:(i%8)*210,y:Math.floor(i/8)*115};});
 const first=routeSchematicWires(blocks,edges,120,72),second=routeSchematicWires(blocks,[...edges].reverse(),120,72);
 assert.deepEqual(first,second);let crossings=0;
 const arches=route=>[...route.path.matchAll(/ L(-?[\d.]+) (-?[\d.]+) Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/g)].map(match=>match.slice(1).map(Number));
 const bridgesAt=(route,x,y)=>arches(route).some(([ax,ay,cx,cy,bx,by])=>ay===by?y===ay&&x>Math.min(ax,bx)&&x<Math.max(ax,bx):x===ax&&y>Math.min(ay,by)&&y<Math.max(ay,by));
 for(let i=0;i<first.routes.length;i++)for(let j=0;j<i;j++){
  const a=first.routes[i],b=first.routes[j];if(a.net===b.net||a.unrouted||b.unrouted)continue;
  for(let u=1;u<a.points.length;u++)for(let v=1;v<b.points.length;v++){
   const p=a.points[u-1],q=a.points[u],r=b.points[v-1],s=b.points[v];if((p.y===q.y)===(r.y===s.y))continue;
   const h=p.y===q.y?[p,q]:[r,s],vertical=p.y===q.y?[r,s]:[p,q],x=vertical[0].x,y=h[0].y;
   if(x<=Math.min(h[0].x,h[1].x)+8||x>=Math.max(h[0].x,h[1].x)-8||y<=Math.min(vertical[0].y,vertical[1].y)+8||y>=Math.max(vertical[0].y,vertical[1].y)-8)continue;
   crossings++;assert.equal(Number(bridgesAt(a,x,y))+Number(bridgesAt(b,x,y)),1,`Exactly one arch at ${x},${y}`);
  }
 }
 assert(crossings>0,'Fixture must exercise real crossings');
});

/** Independent segment/rectangle intersection oracle: skip only the terminal's own symbol. */
function assertClearRoutes(blocks,edges,routes){
 for(const route of routes){const edge=edges.find(item=>item.id===route.edgeId);assert(!route.unrouted);
  for(let i=1;i<route.points.length;i++){
   const a=route.points[i-1],b=route.points[i];assert(a.x===b.x||a.y===b.y,'Every segment is orthogonal');
   for(const block of blocks){
    if(i===1&&block.id===edge.controllerId||i===route.points.length-1&&block.id===edge.targetId)continue;
    const left=block.layout.x+14,right=block.layout.x+106,top=block.layout.y-6,bottom=block.layout.y+78;
    const hit=a.y===b.y?a.y>top&&a.y<bottom&&Math.min(a.x,b.x)<right&&Math.max(a.x,b.x)>left:a.x>left&&a.x<right&&Math.min(a.y,b.y)<bottom&&Math.max(a.y,b.y)>top;
    assert(!hit,`${route.edgeId} enters symbol ${block.id}`);
   }
  }
 }
}
