/** @fileoverview Group indices are local to the snapshot. Members include all descendants. */
import {integer} from '../core/validation.js';
import {requireCondition} from '../core/LogicError.js';

/** Breadth-first order without recursive traversal of untrusted project data. */
export function groupTree(groups){
 const order=[],children=groups.map(()=>[]),owner=new Map(),sets=groups.map(g=>new Set(g.members));
 for(const [index,group] of groups.entries()){
  if('parent' in group){
   integer(group.parent,'group parent',0,groups.length-1);
   children[group.parent].push(index);
  }else order.push(index);
 }
 for(const i of order){
  const group=groups[i];
  for(const id of group.members){
   if('parent' in group)requireCondition(sets[group.parent].has(id),'E_FORMAT','Missing member in parent group.');
   requireCondition(owner.get(id)===group.parent,'E_CONFLICT','A selected block already belongs to a group. Partial overlap is not allowed.');
   owner.set(id,i);
  }
  for(const child of children[i])order.push(child);
 }
 requireCondition(order.length===groups.length,'E_FORMAT','Cycle in group hierarchy.');
 return {order,children,owner};
}

/** Remap retained ancestry, promoting children when their frame is removed. */
export function remapGroups(groups,keep,offset=0){
 const retained=groups.filter(keep),indices=new Map(retained.map((g,i)=>[g,i+offset]));
 return retained.map(group=>{
  const copy={...group};
  let parent=group.parent;
  while(parent!==undefined&&!indices.has(groups[parent]))parent=groups[parent].parent;
  if(parent===undefined)delete copy.parent;
  else copy.parent=indices.get(groups[parent]);
  return copy;
 });
}
