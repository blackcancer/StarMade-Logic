/** @fileoverview Geometric channel routing, whole-network ordering and directed controller fan-out. */
'use strict';
import {schematicContacts} from './SchematicSymbols.js';
const GRID=16, GAP=10;
const point=(x,y)=>({x,y});
const horizontal=(a,b)=>a.y===b.y;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const between=(v,a,b,clearance=0)=>v>Math.min(a,b)+clearance&&v<Math.max(a,b)-clearance;
const contains=(v,a,b)=>v>=Math.min(a,b)&&v<=Math.max(a,b);
const overlap=(a,b,c,d)=>Math.min(Math.max(a,b),Math.max(c,d))-Math.max(Math.min(a,b),Math.min(c,d));
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const location=(a,b)=>a.y-b.y||a.x-b.x;
/** Remove zero-length and collinear segments, preserving exact contact coordinates. */
function compact(points){const out=[];for(const p of points){const last=out.at(-1),before=out.at(-2);if(last&&same(last,p))continue;if(before&&(before.x===last.x&&last.x===p.x||before.y===last.y&&last.y===p.y))out.pop();out.push(point(p.x,p.y));}return out;}
/** Interior of a reserved symbol rectangle, not its boundary channel. */
function obstructs(a,b,r){return horizontal(a,b)?between(a.y,r.top,r.bottom)&&overlap(a.x,b.x,r.left,r.right)>0:between(a.x,r.left,r.right)&&overlap(a.y,b.y,r.top,r.bottom)>0;}
/** The heap's tie order follows coordinates, never document identities. */
function push(heap,item){heap.push(item);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p].score<=item.score)break;heap[i]=heap[p];i=p;}heap[i]=item;}
function pop(heap){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].score<heap[child].score)child++;if(last.score<=heap[child].score)break;heap[i]=heap[child];i=child;}heap[i]=last;}return first;}
/** Interior perpendicular crossing, with room for a bridge away from a bend/contact. */
function crossing(a,b,c,d){if(horizontal(a,b)===horizontal(c,d))return null;const h=horizontal(a,b)?[a,b]:[c,d],v=horizontal(a,b)?[c,d]:[a,b];return between(v[0].x,h[0].x,h[1].x,8)&&between(h[0].y,v[0].y,v[1].y,8)?point(v[0].x,h[0].y):null;}
/** Search cost: foreign overlaps and corners forbidden; clear crossing and bend penalties. */
function wireCost(a,b,segments,edgeId){
 let cost=distance(a,b);
 const h=horizontal(a,b);
 for(const s of segments){
  const c=s.a,d=s.b;
  if(s.lead && s.edgeId!==edgeId && Math.min(distance(a,s.pin),distance(b,s.pin))<GAP)return Infinity;
  if(h?Math.max(c.x,d.x)<Math.min(a.x,b.x)||Math.min(c.x,d.x)>Math.max(a.x,b.x)
      :Math.max(c.y,d.y)<Math.min(a.y,b.y)||Math.min(c.y,d.y)>Math.max(a.y,b.y))continue;
  if(s.edgeId===edgeId)continue;
  if(s.lead){
   if(h?contains(a.y,c.y,d.y):contains(a.x,c.x,d.x))return Infinity;
  }else if(h===horizontal(c,d)){
   const shared=h?overlap(a.x,b.x,c.x,d.x):overlap(a.y,b.y,c.y,d.y);
   const gap=h?Math.abs(a.y-c.y):Math.abs(a.x-c.x);
   if(gap===0||shared>0&&gap<GRID)return Infinity;
  }else{
   if(h?!contains(a.y,c.y,d.y):!contains(a.x,c.x,d.x))continue;
   const hit=h?point(c.x,a.y):point(a.x,c.y);
   if(distance(hit,c)<GAP||distance(hit,d)<GAP)return Infinity;
   if(same(hit,a))continue;
   cost+=s.local?1600:320;
  }
 }
 return cost;
}
/** A rectilinear visibility lattice uses exact port ordinates and obstacle clearance channels. */
function lattice(rectangles,terminals){
 const xs=new Set(),ys=new Set();
 const channelCount=8;
 for(const r of rectangles)for(let lane=0;lane<channelCount;lane++){xs.add(r.left-GAP-lane*GRID);xs.add(r.right+GAP+lane*GRID);ys.add(r.top-GAP-lane*GRID);ys.add(r.bottom+GAP+lane*GRID);}
 for(const t of terminals){xs.add(t.start.x);xs.add(t.end.x);ys.add(t.start.y);ys.add(t.end.y);
  for(const p of t.edge.waypoints??[]){xs.add(p.x);ys.add(p.y);}
 }
 const x=[...xs].sort((a,b)=>a-b),y=[...ys].sort((a,b)=>a-b),free=new Map();
 return {x,y,clear(a,b,key,target,input){
  if(!free.has(target))free.set(target,new Map());
  const lanes=free.get(target),scoped=key;
  if(!lanes.has(scoped))lanes.set(scoped,!rectangles.some(r=>{
   if(!obstructs(a,b,r))return false;
   const corridor=r.id===target&&((horizontal(a,b)&&a.y===input.y&&Math.max(a.x,b.x)<=input.x)||(a.x===input.x&&b.x===input.x&&input.x<=r.left+6));
   return !corridor;
  }));return lanes.get(scoped);
 }};
}
/** Bounded A* with an admissible lower bound. */
function findRoute(start,end,grid,segments,edgeId,target,previous){
 const {x,y}=grid,w=x.length,sx=x.indexOf(start.x),sy=y.indexOf(start.y),ex=x.indexOf(end.x),ey=y.indexOf(end.y);
 // Index each visited row/column lazily. Parallel segments outside the
 // clearance band and perpendicular segments ending before it cannot interact.
 const rows=new Map(),columns=new Map(),corners=new Map();
 function candidates(p,vertical){
  const lanes=vertical?columns:rows,axis=vertical?'x':'y',value=p[axis];
  if(!lanes.has(value))lanes.set(value,segments.filter(({a,b})=>
   value>=Math.min(a[axis],b[axis])-GRID && value<=Math.max(a[axis],b[axis])+GRID));
  return lanes.get(value);
 }
 // Use compact numeric tables on small lattices and sparse storage on
 // widely scattered layouts. Missing costs and parents read as undefined.
 const storage=length=>length<=262144?new Array(length):Object.create(null);
 const costs=storage(w*y.length*4),heap=[],best=storage(w*y.length*3),parents=storage(w*y.length*3),initial=(sy*w+sx)*3+2;push(heap,{i:sx,j:sy,d:2,g:0,key:initial,score:distance(start,end)});best[initial]=0;
 let terminal=null,visits=0;
 while(heap.length&&visits++<50000){
  const current=pop(heap);if(current.g!==best[current.key])continue;
  if(current.i===ex&&current.j===ey){terminal=current.key;break;}
  const a=point(x[current.i],y[current.j]);
  for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const i=current.i+di,j=current.j+dj;if(i<0||j<0||i>=x.length||j>=y.length)continue;
   const b=point(x[i],y[j]),node=j*w+i,d=di===0?1:0,key=node*3+d;
   if(current.d===2&&previous&&(start.x-previous.x)*di+(start.y-previous.y)*dj<0)continue;
   const from=current.j*w+current.i,edge=Math.min(from,node)*2+d;
   // At a bend a crossing would resemble a junction. Leave room on both
   // sides of every jump, including when a lattice vertex lies on a wire.
   if(current.d!==2&&current.d!==d){
    if(!corners.has(from))corners.set(from,candidates(a,false).some(s=>
      !s.lead&&a.x>Math.min(s.a.x,s.b.x)-GAP&&a.x<Math.max(s.a.x,s.b.x)+GAP&&
      a.y>Math.min(s.a.y,s.b.y)-GAP&&a.y<Math.max(s.a.y,s.b.y)+GAP));
    if(corners.get(from))continue;
   }
   if(!grid.clear(a,b,edge,target,end))continue;
   const directed=edge*2+Number(from<node);costs[directed]??=wireCost(a,b,candidates(a,d),edgeId);
   const g=current.g+costs[directed]+(current.d===2||current.d===d?0:24);
   if(g>=(best[key]??Infinity))continue;
   best[key]=g;parents[key]=current.key;push(heap,{i,j,d,key,g,score:g+distance(b,end)});
  }
 }
 if(terminal===null)return null;
 const points=[];let key=terminal;
 while(key!==undefined){const node=Math.floor(key/3);points.push(point(x[node%w],y[Math.floor(node/w)]));key=parents[key];}
 return compact(points.reverse());
}
/** Join constrained legs. Only the final leg may enter the target collar.
 * Forbid doubling back at a waypoint so compacting cannot erase a mandatory stop. */
function throughPins(t,grid,segments){
 const pins=t.edge.waypoints??[];
 const cells=[t.start];
 for(const next of [...pins,t.end]){
  const leg=findRoute(cells.at(-1),next,grid,segments,t.edge.id,next===t.end?t.edge.targetId:null,cells.at(-2));
  if(!leg)return null;
  cells.push(...leg.slice(1));
 }
 return compact(cells);
}
/** List physical wire segments; authoring identities are carried only for connectivity. */
function segmentsOf(routes){const out=[];for(const r of routes)if(!r.unrouted)for(let i=1;i<r.cells.length;i++)out.push({a:r.cells[i-1],b:r.cells[i],net:r.net,edgeId:r.edgeId,local:distance(r.points[0],r.points.at(-1))<300});return out;}
/** The later stroke jumps, even when both links originate at one controller. */
function finish(routes){
 for(let i=0;i<routes.length;i++){
  const r=routes[i],bridges=[];
  if(r.unrouted)continue;
  for(let segment=0;segment<r.cells.length-1;segment++)for(let j=0;j<i;j++){
   const prior=routes[j];if(prior.unrouted)continue;
   for(let k=1;k<prior.cells.length;k++){const hit=crossing(r.cells[segment],r.cells[segment+1],prior.cells[k-1],prior.cells[k]);if(hit)bridges.push({segment,...hit});}
  }
  r.bridges=bridges.length;const start=r.points[0],end=r.points.at(-1);
  r.path=`M${start.x} ${start.y} L${pathWithBridges(r.cells,bridges).slice(1)} L${end.x} ${end.y}`;
 }
 return routes;
}
/** Quality is lexicographic: no missing paths, then crossings, then bends, then length. */
function physicalCrossings(routes){
 const segments=segmentsOf(routes),hits=new Map();
 for(let i=0;i<segments.length;i++)for(let j=0;j<i;j++){
  const a=segments[i],b=segments[j];if(a.edgeId===b.edgeId)continue;const hit=crossing(a.a,a.b,b.a,b.b);
  if(hit){const nets=[a.net,b.net].sort();hits.set(JSON.stringify([...nets,hit.x,hit.y]),nets);}
 }return [...hits.values()];
}
function quality(routes){return [routes.filter(r=>r.unrouted).length,physicalCrossings(routes).length,routes.reduce((n,r)=>n+Math.max(0,r.points.length-2),0),routes.reduce((n,r)=>n+r.points.slice(1).reduce((v,p,i)=>v+distance(p,r.points[i]),0),0)];}
function better(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return false;}
/** @param {object[]} points Route points. @param {Array<{segment:number,x:number,y:number}>} bridges Crossings. @returns {string} SVG path with standard jump arcs. */
export function pathWithBridges(points,bridges){
  let result=`M${points[0].x} ${points[0].y}`;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],axis=horizontal(a,b)?'x':'y',sign=Math.sign(b[axis]-a[axis]);
    const hits=bridges.filter(hit=>hit.segment===i-1).sort((u,v)=>sign*(u[axis]-v[axis]));
    // Nearby jumps share one arch, including the halo clearance. Never backtrack.
    for(let j=0;j<hits.length;j++){
      const first=hits[j];let last=first;
      while(j+1<hits.length&&Math.abs(hits[j+1][axis]-last[axis])<=18)last=hits[++j];
      const before=first[axis]-sign*6,after=last[axis]+sign*6,centre=(before+after)/2;
      if(axis==='x')result+=` L${before} ${a.y} Q${centre} ${a.y-7} ${after} ${a.y}`;
      else result+=` L${a.x} ${before} Q${a.x+7} ${centre} ${a.x} ${after}`;
    }
    result+=` L${b.x} ${b.y}`;
  }
  return result;
}
/** Recheck the complete polyline against today's collars, obstacles and occupied lanes.
 * The SVG bridge layer is always rebuilt, even for an unchanged channel. */
function clearPath(t,cells,rectangles,segments){
 if(!same(cells[0],t.start)||!same(cells.at(-1),t.end))return false;
 for(let i=1;i<cells.length;i++){
  const a=cells[i-1],b=cells[i];
  if(i>1&&horizontal(cells[i-2],a)===horizontal(a,b))return false;
  for(let j=1;j<i-1;j++){
   const c=cells[j-1],d=cells[j];
   if(overlap(a.x,b.x,c.x,d.x)>=0&&overlap(a.y,b.y,c.y,d.y)>=0)return false;
  }
  if(rectangles.some(r=>obstructs(a,b,r)&&!(r.id===t.edge.targetId&&
    ((horizontal(a,b)&&a.y===t.end.y&&Math.max(a.x,b.x)<=t.end.x)||
     (a.x===t.end.x&&b.x===t.end.x&&t.end.x<=r.left+6)))))return false;
  if(!Number.isFinite(wireCost(a,b,segments,t.edge.id)))return false;
  // A corner cannot double as an unmarked crossing.
  if(segments.some(s=>!s.lead&&[a,b].some(p=>p.x>Math.min(s.a.x,s.b.x)-GAP&&p.x<Math.max(s.a.x,s.b.x)+GAP&&
    p.y>Math.min(s.a.y,s.b.y)-GAP&&p.y<Math.max(s.a.y,s.b.y)+GAP)))return false;
 }
 return true;
}
function makeRoute(t,cells){
 const points=cells?compact([t.output,point(t.output.x,t.start.y),...cells,point(t.input.x,t.end.y),t.input]):[t.output,t.input];
 return {cells,edgeId:t.edge.id,net:t.net,target:t.edge.targetId,points,path:'',bridges:0,unrouted:cells===null};
}
/**
 * Exact terminals and geometrically ordered networks. Alternate whole-network schedules
 * reroute congested connections; identities and insertion order never set the geometry.
 * Impossible routes remain explicitly disconnected on paper, with a diagnostic.
 * @param {ReadonlyArray<object>} blocks Block layout records.
 * @param {ReadonlyArray<object>} edges Directed native edges.
 * @param {number} width Symbol footprint width.
 * @param {number} height Symbol footprint height.
 * @returns {{routes:object[],inputs:Map<string,object[]>,junctions:object[]}} Presentation only.
 */
function computeRoutes(blocks,edges,width,height,previous,reused,headers,progress=undefined){
 const byId=new Map(blocks.map(b=>[b.id,b])),position=id=>byId.get(id)?.layout??point(-100000,-100000);
 const order=(a,b)=>location(position(a.controllerId),position(b.controllerId))||location(position(a.targetId),position(b.targetId))||a.id.localeCompare(b.id);
 const internal=edges.filter(e=>byId.has(e.controllerId)||byId.has(e.targetId)).sort(order);
 const inputs=new Map(blocks.map(b=>{const c=b.contact??schematicContacts(b.type);return [b.id,[{edgeId:null,x:b.layout.x+c.input,y:b.layout.y+c.y}]];}));
 const left=Math.min(0,...blocks.map(b=>b.layout.x))-96,right=Math.max(0,...blocks.map(b=>b.layout.x))+width+96;
 const rectangles=blocks.map(b=>({id:b.id,left:b.layout.x+14,right:b.layout.x+width-14,top:b.layout.y-6,bottom:b.layout.y+height+6+(b.extraHeight??0)}));
 rectangles.push(...headers);
 const outside=new Map();
 function external(x,y){
  while(outside.has(x+','+y))y+=GRID;
  outside.set(x+','+y,true);
  return point(x,y);
 }
 const contacts=internal.map(e=>{
  const from=byId.get(e.controllerId),to=byId.get(e.targetId),output=from?point(from.layout.x+(from.contact??schematicContacts(from.type)).output,from.layout.y+(from.contact??schematicContacts(from.type)).y):external(left,to.layout.y+41);
  const pin=to?inputs.get(to.id)[0]:external(right,from.layout.y+41),input=point(pin.x,pin.y);
  return {edge:e,net:e.controllerId??'external:'+e.id,output,input,start:point(from?from.layout.x+width-14+GAP:output.x,output.y),end:input};
 });
 // Spread relationships in geometric order, independently at either end.
 // The contact is unique. Only the short lead inside its collar fans out.
 for(const side of ['output','input']){
  const pins=new Map(),source=side==='output';
  for(const t of contacts){
   const id=source?t.edge.controllerId:t.edge.targetId;
   if(!byId.has(id))continue;
   if(!pins.has(id))pins.set(id,[]);
   pins.get(id).push(t);
  }
  for(const group of pins.values()){
   if(group.length<2)continue;
   group.forEach((t,index)=>{
    const offset=(index-(group.length-1)/2)*GRID;
    if(source){
     t.start.y+=offset;
     t.start.x+=Math.min(index,group.length-index-1)*GRID;
    }
    else t.end=point(byId.get(t.edge.targetId).layout.x+14-GAP-Math.min(index,group.length-index-1)*GRID,t.input.y+offset);
   });
  }
 }
 // Retain every native fan position so a hidden branch cannot shift a locked neighbour.
 const terminals=contacts.filter(t=>!t.edge.crossReference||!t.edge.controllerId||!t.edge.targetId);
 /** @type {Array<object>} */
 const reserved=terminals.flatMap(t=>[{a:t.output,b:t.start,pin:t.start,edgeId:t.edge.id,lead:true},{a:t.end,b:t.input,pin:t.end,edgeId:t.edge.id,lead:true}]);
 const clearStub=t=>!rectangles.some(r=>
    r.id!==t.edge.controllerId&&overlap(t.output.x,t.start.x,r.left,r.right)>0&&Math.max(t.output.y,t.start.y)>r.top&&Math.min(t.output.y,t.start.y)<r.bottom ||
    r.id!==t.edge.targetId&&overlap(t.end.x,t.input.x,r.left,r.right)>0&&Math.max(t.input.y,t.end.y)>r.top&&Math.min(t.input.y,t.end.y)<r.bottom);
 const fixed=[],pending=[];
 // Explicit locks have priority. Never silently reroute a locked cable.
 for(const t of terminals){
  const cells=t.edge.route;
  if(!cells)continue;
  const route=makeRoute(t,clearStub(t)&&clearPath(t,cells,rectangles,reserved)?cells:null);
  fixed.push(route);reserved.push(...segmentsOf([route]));
 }
 for(const t of terminals){
  if(t.edge.route)continue;
  const old=previous?.paths.get(t.edge.id);
  if(old&&old.net===t.net&&old.target===t.edge.targetId&&old.pins===JSON.stringify([t.edge.waypoints,t.edge.route])&&
     !previous.vacated.some(r=>old.cells.slice(1).some((b,i)=>obstructs(old.cells[i],b,r)))&&
     same(t.output,old.points[0])&&same(t.input,old.points.at(-1))&&clearStub(t)&&clearPath(t,old.cells,rectangles,reserved)){
   const route=makeRoute(t,old.cells);
   reused.push(t.edge.id);fixed.push(route);reserved.push(...segmentsOf([route]));
  }else pending.push(t);
 }
 if(!pending.length)return {routes:finish(fixed),inputs,junctions:[]};
 const grid=lattice(rectangles,terminals),groups=[];
 for(const t of pending){let group=groups.find(g=>g[0].net===t.net);if(!group){group=[];groups.push(group);}group.push(t);}
 const span=g=>g.reduce((n,t)=>n+distance(t.output,t.input),0);
 const schedules=[pending.map(t=>[t]).sort((a,b)=>span(a)-span(b))];
 if(pending.length<=64)schedules.unshift(groups);
 const routeGroup=(group,segments)=>{
  const routes=[];
  for(const t of [...group].sort((a,b)=>Math.abs(b.start.y-b.output.y)-Math.abs(a.start.y-a.output.y))){
   const cells=clearStub(t)&&!same(t.start,t.end)?throughPins(t,grid,segments):null;
   const route=makeRoute(t,cells);routes.push(route);
   segments.push(...segmentsOf([route]));
  }return routes;
 };
 let winner=[],score=null;
 for(const schedule of schedules){
  const routes=[],segments=[...reserved];
  for(const group of schedule){
   routes.push(...routeGroup(group,segments));
   // Only the first schedule advances the count. Later passes can replace
   // these candidates, so never expose provisional paths as actual wires.
   if(score===null)progress?.(routes.length,pending.length);
  }
  const next=quality(routes);if(score===null||better(next,score)){winner=routes;score=next;}
 }
 // Rip up whole crowded networks, not individual named connections. Other routes
 // remain fixed, so an improvement cannot move a new conflict into an unseen net.
 const physical=physicalCrossings(winner),congestion=group=>physical.filter(nets=>nets.includes(group[0].net)).length;
 const crowded=groups.map(group=>({group,count:congestion(group)})).filter(item=>item.count>0).sort((a,b)=>b.count-a.count).slice(0,3);
 for(const {group} of crowded){
  const remaining=winner.filter(r=>r.net!==group[0].net),replacement=routeGroup(group,[...reserved,...segmentsOf(remaining)]),byEdge=new Map(replacement.map(r=>[r.edgeId,r]));
  const candidate=winner.map(r=>byEdge.get(r.edgeId)??r),next=quality(candidate);
  if(better(next,score)){winner=candidate;score=next;}
 }
 if(reused.length&&winner.some(r=>r.unrouted)){
  // Give a congested edit a global retry before reporting a missing route.
  const retry=computeRoutes(blocks,edges,width,height,null,[],headers);
  if(retry.routes.filter(r=>r.unrouted).length<fixed.concat(winner).filter(r=>r.unrouted).length){
   reused.length=0;return retry;
  }
 }
 return {routes:finish(fixed.concat(winner)),inputs,junctions:[]};
}

// Bounded geometry-only cache: state playback and reference edits cannot trigger routing.
const routeCache=new Map();
/**
 * @param {ReadonlyArray<object>} blocks Geometry and identities.
 * @param {ReadonlyArray<object>} edges Directed connections.
 * @param {number} width Symbol footprint width.
 * @param {number} height Symbol footprint height.
 * @param {any} [session] Optional editor-local history.
 * @param {any[]} [headers] Reserved frame captions.
 * @returns {{routes:object[],inputs:Map<string,object[]>,junctions:object[]}} Detached routing result.
 */
export function routeSchematicWires(blocks,edges,width,height,session,headers=[]){
 const key=JSON.stringify([width,height,headers,blocks.map(b=>[b.id,b.type,b.layout.x,b.layout.y,b.extraHeight,b.contact]),edges.map(e=>[e.id,e.controllerId,e.targetId,e.waypoints,e.route,e.crossReference])]);
 const cache=session?(session.cache??=new Map()):routeCache;
 const reused=[];
 const positions=new Map(blocks.map(b=>[b.id,b]));
 const previous=session?.previous;
 if(previous)previous.vacated=previous.obstacles.filter(r=>!positions.has(r.id)||!same(positions.get(r.id).layout,r.position)||positions.get(r.id).extraHeight!==r.extraHeight);
 if(!cache.has(key)){
  const result=computeRoutes(blocks,edges,width,height,previous,reused,headers,session?.progress);
  if(cache.size>=8)cache.delete(cache.keys().next().value);
  cache.set(key,result);
 }
 const result=cache.get(key);
 if(session){
  const pins=new Map(edges.map(e=>[e.id,JSON.stringify([e.waypoints,e.route])]));
  const obstacles=blocks.map(({id,layout:p,extraHeight})=>({id,extraHeight,position:point(p.x,p.y),left:p.x+14-GAP-1,right:p.x+width-14+GAP+1,top:p.y-6-GAP-1,bottom:p.y+height+6+GAP+1+(extraHeight??0)}));
  const paths=new Map(result.routes.filter(r=>!r.unrouted).map(r=>[r.edgeId,{...r,pins:pins.get(r.edgeId)}]));
  session.previous={paths,obstacles};
  session.reused=reused;
 }
 return structuredClone(result);
}

/** Apply one user constraint between the fixed ends of an adaptive track.
 * @param {any} edge Directed link.
 * @param {any} start Exit collar.
 * @param {any} end Entry collar.
 * @param {any[]} rectangles Reserved component and fan envelopes.
 * @param {any[]} reserved Remaining strokes.
 */
export function constrainCable(edge,start,end,rectangles,reserved){
 const t={edge,start,end};
 const cells=edge.route??throughPins(t,lattice(rectangles,[t]),reserved);
 return cells&&clearPath(t,cells,rectangles,reserved)?cells:null;
}
