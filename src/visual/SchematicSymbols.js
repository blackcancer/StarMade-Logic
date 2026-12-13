/** @fileoverview Compact electrical-style SVG symbols for schematic-only presentation. */
'use strict';
/** @param {number} type Native type. @returns {{input:number,output:number,y:number}} Contacts in node coordinates. */
export function schematicContacts(type){
  switch(type){
    case 666: case 399: return {input:48,output:69,y:50};
    case 405: case 993: return {input:41,output:75,y:41};
    case 662: return {input:29,output:87,y:41};
    default:return {input:20,output:100,y:41};
  }
}


import {vectors} from './SchematicVectors.js';
const glyphs=new Map();
for(const [types,kind,face,path] of /** @type {Array<[number[],string,string,string]>} */ (vectors)){
  for(const type of types)glyphs.set(type,Object.freeze({kind,face,markup:`<path d="${path}"/>`}));
}

/** @param {number} type Native type. @returns {{kind:string,markup:string,face?:string}} Local SVG geometry. */
export function schematicSymbol(type) {
  return glyphs.get(type) ?? {kind:'component',markup:`<rect x="10" y="5" width="56" height="31" rx="2"/><text x="38" y="26" text-anchor="middle" stroke="none" fill="currentColor" font-size="12" font-family="monospace">#${type}</text>`};
}

// VectorCraft body intersections on the contact axis, including the 20px inset.
const bodyContacts={408:[29,74],409:[35,85],406:[32,84],407:[32,84],667:[33,83]};
/** @param {number} type Native type. @returns {number[]} Symbol outline along the port axis. */
export function schematicBodyContacts(type){
  const contact=schematicContacts(type);
  return bodyContacts[type]??(contact.input===20?[30,86]:[contact.input,contact.output]);
}
