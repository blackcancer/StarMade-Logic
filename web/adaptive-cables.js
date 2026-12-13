/** @fileoverview Preserve exact fan endpoints while editing an adaptive lane. */
import {constrainCable} from '../src/visual/SchematicRouting.js';

const xy=([x,y])=>({x,y});
export function cableCells(points){
 return points.slice(2,-2).map(xy);
}
export function editTracks(routes,blocks){
 const constrained=routes.filter(r=>r.edge.route||r.edge.waypoints);
 if(!constrained.length)return;
 const obstacles=blocks.map(n=>{
  const {x,y,height=72}=n.module??n;
  return {left:x-4,right:x+124,top:y-4,bottom:y+height+4};
 });
 // Keep edited paths clear of the terminal fans, including diagonal leads.
 for(const n of blocks){
  const half=5*Math.max(n.ins.length,n.outs.length);
  obstacles.push({left:n.x-15,right:n.x+135,top:n.input[1]-half-2,bottom:n.input[1]+half+2});
 }
 const reserved=[];
 function reserve(r){
  const cells=cableCells(r.points);
  for(let i=1;i<cells.length;i++)reserved.push({a:cells[i-1],b:cells[i],edgeId:r.edge.id});
 }
 for(const r of routes)if(!r.edge.route&&!r.edge.waypoints)reserve(r);
 for(const r of constrained){
  const cells=cableCells(r.points);
  // Unmodified adaptive channels already have guaranteed separation (8 units).
  // Classic manual clearance is larger, so keep an exact lock on its own lane.
  if(JSON.stringify(r.edge.route)===JSON.stringify(cells)){reserve(r);continue;}
  const path=constrainCable(r.edge,cells[0],cells.at(-1),obstacles,reserved);
  if(!path){r.failed=true;continue;}
  r.points.splice(2,r.points.length-4,...path.map(p=>[p.x,p.y]));
  reserve(r);
 }
}
