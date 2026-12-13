/**
 * @fileoverview Native editing grid with short segments that survive near-plane clipping.
 * Long GridHelper primitives disappear in Chromium/SwiftShader when their
 * endpoints lie outside the view. Cell-sized segments preserve the same grid
 * while keeping nearby lines visible. The grid has 128 cells at every zoom.
 * @module editing-grid
 */
import * as THREE from 'three';
/** @param {number} size World-space tile width. @returns {THREE.LineSegments} Owned grid geometry/material. */
export function createEditingGrid(size){
  if(!Number.isFinite(size)||size<=0)throw new RangeError('Grid size must be positive and finite');
  const divisions=128,half=size/2,step=size/divisions,positions=[],colors=[];
  const major=new THREE.Color(0x566779),minor=new THREE.Color(0x2a3d55);
  for(let line=0;line<=divisions;line++){
    const cross=-half+line*step,color=line===divisions/2?major:minor;
    for(let cell=0;cell<divisions;cell++){
      const a=-half+cell*step,b=a+step;
      positions.push(a,0,cross,b,0,cross,cross,0,a,cross,0,b);
      for(let vertex=0;vertex<4;vertex++)colors.push(color.r,color.g,color.b);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  return new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({vertexColors:true,toneMapped:false}));
}
