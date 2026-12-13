/** @fileoverview Grid geometry contract independent of camera and native materials. */
import test from 'node:test';import assert from 'node:assert/strict';
import {createEditingGrid} from '../web/native/editing-grid.js';
test('editing grid covers every cell edge with short, unique, orthogonal segments at every scale',()=>{
 for(const size of [128,2048,.5]){
  const grid=createEditingGrid(size),positions=grid.geometry.attributes.position.array,colors=grid.geometry.attributes.color.array,step=size/128,segments=new Set();
  assert.equal(grid.isLineSegments,true);assert.equal(grid.material.vertexColors,true);assert.equal(grid.material.toneMapped,false);
  assert.equal(positions.length,129*128*12);assert.equal(colors.length,positions.length);
  for(let i=0;i<positions.length;i+=6){
   const a=[...positions.slice(i,i+3)],b=[...positions.slice(i+3,i+6)];
   assert.equal(a[1],0);assert.equal(b[1],0);assert.equal(Math.hypot(b[0]-a[0],b[2]-a[2]),step);
   assert(a[0]===b[0]||a[2]===b[2]);assert(a.every(v=>Math.abs(v)<=size/2));assert(b.every(v=>Math.abs(v)<=size/2));
   const key=[a,b].join(';');assert(!segments.has(key));segments.add(key);
   assert.deepEqual([...colors.slice(i,i+3)],[...colors.slice(i+3,i+6)]);
  }
  // The grid contains all 258 complete rows/columns, including both borders.
  assert.equal(segments.size,258*128);grid.geometry.computeBoundingBox();
  assert.deepEqual(grid.geometry.boundingBox.min.toArray(),[-size/2,0,-size/2]);
  assert.deepEqual(grid.geometry.boundingBox.max.toArray(),[size/2,0,size/2]);
  const minor=[...colors.slice(0,3)],major=[...colors.slice(64*128*12,64*128*12+3)];assert(major.every((value,axis)=>value>minor[axis]));
  grid.geometry.dispose();grid.material.dispose();
 }
});
test('editing grid refuses unusable dimensions',()=>{for(const size of [0,-1,Infinity,NaN])assert.throws(()=>createEditingGrid(size),RangeError);});
