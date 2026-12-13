/**
 * @fileoverview Direct controller selection colours from StarMade BuildModeDrawer.
 * Source: StarMade-Open BuildModeDrawer.java:679–683,932–1010. RGB components
 * are rounded to 8-bit CSS colours; only direct controlled elements are marked.
 * @module SelectionRelations
 */
export const SELECTION_COLORS=Object.freeze({selected:'#e69933',controlled:'#661ae6'});
/** @param {Array<{controllerId:string,targetId:string}>} edges Document links.
 * @param {string[]} selectedIds Explicit selected blocks.
 * @returns {Map<string,'selected'|'controlled'>} Selected blocks take precedence.
 */
export function selectionRelations(edges,selectedIds){
  const selected=new Set(selectedIds),result=new Map();
  for(const edge of edges)if(selected.has(edge.controllerId))result.set(edge.targetId,'controlled');
  for(const id of selected)result.set(id,'selected');
  return result;
}
