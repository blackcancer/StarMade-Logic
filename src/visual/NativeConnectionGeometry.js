/**
 * @fileoverview StarMade ConnectionDrawer tube projection for the native 3D view.
 *
 * Port of the straight, eight-sided, radius-0.1 connection geometry at native
 * source revision e5a3b49. Coordinates here are local block centres, NOT storage
 * coordinates; the storage offset must already have been removed by the adapter.
 * No curve routing, state coloring or inferred connections are introduced.
 *
 * @module NativeConnectionGeometry
 * @author Blackcancer <init-sys-rev@hotmail.com>
 */
'use strict';
/** @typedef {{x:number,y:number,z:number}} Point3 */
/** @param {number[]} a First vector. @param {number[]} b Second vector. @returns {number[]} Cross product. */
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
/** @param {number[]} v Vector. @param {number[]} fallback Degenerate fallback. @returns {number[]} Unit vector. */
function unit(v,fallback){const length=Math.hypot(...v);return length===0?[...fallback]:v.map(x=>x/length);}
/**
 * Build an uncapped octagonal tube, matching the native quad winding and basis.
 * @param {Point3} start Controller block centre.
 * @param {Point3} end Controlled block centre.
 * @returns {{positions:number[],normals:number[],uvs:number[],indices:number[]}}
 * @throws {TypeError|RangeError} If coordinates are non-finite or coincident.
 */
export function nativeConnectionTube(start,end){
  if(!start||!end||![start.x,start.y,start.z,end.x,end.y,end.z].every(Number.isFinite))throw new TypeError('Finite connection endpoints are required');
  const forward=[end.x-start.x,end.y-start.y,end.z-start.z];
  if(Math.hypot(...forward)===0)throw new RangeError('Coincident connection endpoints');
  const up=unit(cross([.1,0,0],forward),[0,1,0]);
  const right=unit(cross(up,forward),[1,0,0]);
  const ring=Array.from({length:8},(_,i)=>{
    const angle=i*Math.PI/4,x=-.1*Math.sin(angle),y=.1*Math.cos(angle);
    return right.map((v,k)=>v*x+up[k]*y);
  });
  const positions=[],normals=[],uvs=[],indices=[];
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for(const [k,at,v] of [[i,start,0],[j,start,0],[j,end,1],[i,end,1]]){
      const r=ring[/** @type {number} */(k)],p=/** @type {Point3} */(at);
      positions.push(p.x+r[0],p.y+r[1],p.z+r[2]);normals.push(...r);
      uvs.push(/** @type {number} */(v),/** @type {number} */(k)/8);
    }
    const base=i*4;indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  return {positions,normals,uvs,indices};
}
/**
 * Apply the native drawing filter to a real, already-recorded connection.
 * @param {{position:Point3}|null|undefined} source Controller.
 * @param {{position:Point3}|null|undefined} target Controlled block.
 * @param {{drawLogicConnection:boolean}|null|undefined} sourceDefinition Native catalogue record.
 * @param {{drawLogicConnection:boolean}|null|undefined} targetDefinition Native catalogue record.
 * @returns {boolean} False for missing definitions, adjacency or disabled drawing.
 */
export function drawsNativeConnection(source,target,sourceDefinition,targetDefinition){
  if(!source||!target||!sourceDefinition?.drawLogicConnection||!targetDefinition?.drawLogicConnection)return false;
  return Math.abs(source.position.x-target.position.x)+Math.abs(source.position.y-target.position.y)+Math.abs(source.position.z-target.position.z)>1;
}
