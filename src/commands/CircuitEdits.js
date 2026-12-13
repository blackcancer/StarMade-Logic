/**
 * @fileoverview
 * Atomic circuit construction commands — ES2023, independent from the DOM/GPU.
 *
 * Bulk moves remap all attached metadata and both sides of every native link in
 * one pass. Duplication copies only internal links and attached authoring records;
 * boundary links are reported, never silently attached to the original circuit.
 * Stable identities, orientations and initial (not simulated) values are retained
 * on moves. Neither command rewrites the native binary format.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.6
 * @module CircuitEdits
 */
'use strict';
import {groupTree,remapGroups} from '../model/GroupTree.js';
import {turned,turnOrientation,nativeStyle} from './NativeTransform.js';
import { LogicDocument,pruneGroups } from '../model/LogicDocument.js';
import { LogicError, requireCondition } from '../core/LogicError.js';
import { integer, position, positionKey, layout, MAX_BLOCKS } from '../core/validation.js';
import { analyzeCircuit } from '../simulation/CircuitAnalysis.js';
import {blockReference} from '../visual/BlockReference.js';

/** @typedef {import('../core/validation.js').Position} Position */
/** @typedef {import('../model/LogicDocument.js').LogicBlock} LogicBlock */
/** @typedef {import('../model/LogicDocument.js').LogicSnapshot} LogicSnapshot */
const METADATA = /** @type {const} */ (['texts','filters','production','productionLimits','fillUpFilters']);
const AXES = /** @type {const} */ (['x','y','z']);

/**
 * Validate a nonempty set of existing blocks and preserve document ordering.
 * @param {LogicDocument} document Immutable circuit.
 * @param {readonly string[]} ids Unique selected block identities.
 * @returns {LogicBlock[]} Detached selected records in document order.
 * @throws {import('../core/LogicError.js').LogicError} Invalid/duplicate/missing IDs.
 */
function selectedBlocks(document, ids) {
  requireCondition(document instanceof LogicDocument,'E_FORMAT','A LogicDocument is required.');
  requireCondition(Array.isArray(ids) && ids.length > 0 && ids.length <= MAX_BLOCKS,'E_FORMAT','Select at least one block.');
  const wanted = new Set(ids);
  requireCondition(wanted.size === ids.length,'E_CONFLICT','Duplicate block identities in selection.');
  for (const id of wanted) document.block(id);
  return document.readOnly().blocks.filter(block => wanted.has(block.id));
}

/**
 * Add an integer translation without silently wrapping native 16-bit keys.
 * @param {Position} point Starting position.
 * @param {Position} delta Integer translation.
 * @returns {Position} Representable result.
 */
function translated(point, delta) {
  return position({x:point.x+delta.x,y:point.y+delta.y,z:point.z+delta.z});
}

// Keep only the most recent index, even with a long undo history.
let indexedSnapshot, lastIndex;
function placementIndex(data){
  if(indexedSnapshot!==data){
    const occupied=new Map(data.blocks.map(block=>[positionKey(block.position),block.id]));
    const reserved=new Set([...METADATA.flatMap(field=>data[field].map(entry=>positionKey(entry.position))),
      ...data.connections.flatMap(group=>[positionKey(group.target),...group.controllers.map(endpoint=>positionKey(endpoint.position))])]);
    indexedSnapshot=data;lastIndex={occupied,reserved};
  }
  return lastIndex;
}

/**
 * Check all destinations simultaneously, including orphan/external reservations.
 * @param {LogicSnapshot} data Complete authoring snapshot.
 * @param {Position[]} points Proposed destinations.
 * @param {Set<string>} [vacated=new Set()] IDs of blocks moved in this transaction.
 * @returns {void}
 * @throws {import('../core/LogicError.js').LogicError} Collision or range violation.
 */
function checkDestinations(data, points, vacated = new Set()) {
  const {occupied,reserved}=placementIndex(data);
  const movingKeys = vacated.size ? new Set(data.blocks.filter(b=>vacated.has(b.id)).map(b=>positionKey(b.position))) : vacated;
  const destinations = new Set();
  for (const point of points) {
    position(point);

    const key = positionKey(point),occupant = occupied.get(key);
    requireCondition(!destinations.has(key),'E_CONFLICT','Two selected blocks would occupy the same cell.');
    if(occupant&&!vacated.has(occupant))throw new LogicError('E_CONFLICT',`Cell ${key} is occupied by ${occupant}.`,{collision:{id:occupant,cell:key}});
    requireCondition(!reserved.has(key) || movingKeys.has(key),'E_CONFLICT',`Cell ${key} is referenced by existing metadata or a connection.`);
    destinations.add(key);
  }
}

/**
 * Validate a placement without changing the document or allocating an ID.
 * @param {LogicDocument} document Circuit to inspect.
 * @param {Position} point Candidate construction cell.
 * @returns {{valid:boolean,code:string|null,message:string}} Preview diagnostic.
 * @remarks This checks geometry/metadata reservations, not native block-pair rules.
 */
export function inspectPlacement(document, point) {
  try {
    requireCondition(document instanceof LogicDocument,'E_FORMAT','A LogicDocument is required.');
    checkDestinations(document.readOnly(),[point]);
    return {valid:true,code:null,message:`Free cell ${positionKey(point)}`};
  } catch (error) { return {valid:false,code:error.code ?? 'E_FORMAT',message:error.message}; }
}

/**
 * Translate all selected physical blocks and their attached records atomically.
 * @param {LogicDocument} document Source circuit.
 * @param {readonly string[]} ids Existing selected identities.
 * @param {Position} delta Integer translation; schematic coordinates stay fixed.
 * @returns {LogicDocument} New document, or original for a zero translation.
 * @throws {import('../core/LogicError.js').LogicError} Collision, overflow, bad IDs.
 */
export function moveBlocks(document, ids, delta) {
  const blocks = selectedBlocks(document,ids); position(delta,'translation');
  if (!delta.x && !delta.y && !delta.z) return document;
  return relocate(document,blocks,blocks.map(block=>translated(block.position,delta)),new Map());
}

/** Compile the stationary reservations once per drag. The command repeats
 * validation against the current document on release. */
export function dragValidator(document,ids,pivot){
  const data=document.readOnly(),{occupied,reserved}=placementIndex(data);
  const selected=new Set(ids),origin=document.block(pivot).position;
  const offsets=data.blocks.filter(b=>selected.has(b.id)).map(({position:p})=>[p.x-origin.x,p.y-origin.y,p.z-origin.z]);
  return point=>offsets.every(([dx,dy,dz])=>{
    const p={x:point.x+dx,y:point.y+dy,z:point.z+dz};
    const key=positionKey(p);
    return AXES.every(axis=>p[axis]>=-32768&&p[axis]<=32767)&&
      (selected.has(occupied.get(key))||!occupied.has(key)&&!reserved.has(key));
  });
}

/** Apply a signed quarter-turn or mirror about a selected cell, followed by translation. */
export function transformBlocks(document,ids,pivot,operation,delta={x:0,y:0,z:0},catalogue=new Map()){
  requireCondition(/^[+m-][xyz]$/.test(operation),'E_FORMAT','Unknown transform.');
  const blocks=selectedBlocks(document,ids);
  requireCondition(ids.includes(pivot),'E_FORMAT','Select the pivot block.');
  const center=document.block(pivot).position;
  position(delta,'translation');
  const points=blocks.map(block=>{
    const [x,y,z]=turned(AXES.map(axis=>block.position[axis]-center[axis]),operation);
    return translated(center,{x:x+delta.x,y:y+delta.y,z:z+delta.z});
  });
  const orientations=new Map(blocks.map(b=>[b.id,turnOrientation(nativeStyle(b.type,catalogue),b.orientation,operation)]));
  return relocate(document,blocks,points,orientations);
}

function relocate(document,blocks,points,orientations){
  const data=document.snapshot();
  checkDestinations(data,points,new Set(blocks.map(b=>b.id)));
  const mapping=new Map(blocks.map((block,index)=>[positionKey(block.position),points[index]]));
  const remap=point=>structuredClone(mapping.get(positionKey(point)) ?? point);
  for(const block of data.blocks){
    block.position=remap(block.position);
    block.orientation=orientations.get(block.id)??block.orientation;
  }
  for (const field of METADATA) for (const entry of data[field]) entry.position=remap(entry.position);
  for (const group of data.connections) {
    group.target=remap(group.target);
    for (const endpoint of group.controllers) endpoint.position=remap(endpoint.position);
  }
  return new LogicDocument(data);
}

/**
 * Translate only schematic positions as a single undoable transaction.
 * @param {LogicDocument} document Source circuit.
 * @param {readonly string[]} ids Selected blocks.
 * @param {{x:number,y:number}} delta Schematic displacement.
 * @returns {LogicDocument} Document with unchanged physical records.
 * @throws {import('../core/LogicError.js').LogicError} Invalid selection or layout.
 */
export function moveSymbols(document, ids, delta) {
  selectedBlocks(document,ids);layout(delta);
  if (!delta.x && !delta.y) return document;
  const data=document.snapshot(),wanted=new Set(ids);
  for (const block of data.blocks) if (wanted.has(block.id)) {
    requireCondition(!block.locked,'E_CONFLICT','Position is locked.');
    block.layout={x:block.layout.x+delta.x,y:block.layout.y+delta.y};layout(block.layout);
  }
  return new LogicDocument(data);
}

/**
 * Duplicate selected blocks, their metadata and internal links with fresh IDs.
 * @param {LogicDocument} document Source circuit; never mutated.
 * @param {readonly string[]} ids Existing selected block IDs.
 * @param {Position} delta Physical copy offset.
 * @param {{layoutOffset?:{x:number,y:number},copies?:number,rows?:number,outline?:boolean,rowOffset?:Position,resetLabels?:boolean}} [options={}] Additional columns and total rows. The original occupies the first cell.
 * @returns {{document:LogicDocument,ids:string[],omittedBoundaryLinks:number}} Result.
 * @throws {import('../core/LogicError.js').LogicError} Collision/overflow or exhausted IDs.
 * @remarks Source connections are not removed. Crossing links are omitted only on
 * the new copy. Adjacency is recomputed from the copied physical arrangement.
 */
export function duplicateBlocks(document, ids, delta, {layoutOffset={x:60,y:80},copies=1,rows=1,outline=false,rowOffset={x:0,y:0,z:0},resetLabels=false}={}) {
  const blocks=selectedBlocks(document,ids);position(delta,'copy offset');position(rowOffset,'row offset');layout(layoutOffset);
  integer(copies,'Copies',1,MAX_BLOCKS);integer(rows,'Rows',1,MAX_BLOCKS);
  requireCondition(typeof outline==='boolean','E_FORMAT','Outline must be a boolean.');
  const interior=outline?(copies-1)*Math.max(0,rows-2):0;
  const original=document.readOnly(),count=(copies+1)*rows-1-interior;
  requireCondition(original.blocks.length+blocks.length*count<=MAX_BLOCKS,'E_LIMIT','Copy exceeds the authoring block budget.');
  const offsets=[];
  for(let row=0;row<rows;row++){
    const stride=outline&&row>0&&row<rows-1?copies:1;
    for(let column=0;column<=copies;column+=stride){
      if(!row&&!column)continue;
      offsets.push({x:delta.x*column+rowOffset.x*row,y:delta.y*column+rowOffset.y*row,z:delta.z*column+rowOffset.z*row});
    }
  }
  checkDestinations(original,offsets.flatMap(offset=>blocks.map(block=>translated(block.position,offset))));
  const data=document.snapshot(),keys=new Set(blocks.map(block=>positionKey(block.position)));
  const used=new Set([...data.blocks.map(block=>block.id),...data.connections.flatMap(group=>[group.id,...group.controllers.map(endpoint=>endpoint.id)])]);
  const allocate=()=>{let id;do{integer(data.nextId,'nextId',1,Number.MAX_SAFE_INTEGER-2);id=`n${data.nextId++}`;}while(used.has(id));used.add(id);return id;};
  const newIds=[];
  const metadata=METADATA.map(field=>({field,entries:original[field].filter(entry=>keys.has(positionKey(entry.position)))}));
  let omittedBoundaryLinks=0;
  const groups=[];
  for(const group of original.connections){
    const targetSelected=keys.has(positionKey(group.target));
    const controllers=group.controllers.filter(endpoint=>keys.has(positionKey(endpoint.position)));
    omittedBoundaryLinks+=targetSelected ? group.controllers.length-controllers.length : controllers.length;
    if(targetSelected)groups.push({target:group.target,controllers});
  }
  const selectedIds=new Set(ids);
  const frames=remapGroups(original.groups??[],g=>g.members.every(id=>selectedIds.has(id)));
  for(const [index,offset] of offsets.entries()){
    const mapping=new Map();
    for(const block of blocks){
      const id=allocate();newIds.push(id);mapping.set(block.id,id);
      data.blocks.push({...block,id,label:resetLabels?'':block.label,position:translated(block.position,offset),
        layout:{x:block.layout.x+layoutOffset.x*(index+1),y:block.layout.y+layoutOffset.y*(index+1)}});
    }
    for(const note of original.annotations??[]){
      if(mapping.has(note.block))data.annotations.push({...note,block:mapping.get(note.block)});
    }
    if(frames.length)appendFrames(data,frames,mapping);
    for(const {field,entries} of metadata)for(const entry of entries){
      const copy={...structuredClone(entry),position:translated(entry.position,offset)};
      /** @type {Array<object>} */ (data[field]).push(copy);
    }
    // Preserve empty groups too, without linking across copies.
    for(const group of groups)data.connections.push({id:allocate(),target:translated(group.target,offset),
      controllers:group.controllers.map(endpoint=>{
        const copy={...endpoint,id:allocate(),position:translated(endpoint.position,offset)};
        for(const field of ['waypoints','route'])if(endpoint[field])copy[field]=endpoint[field].map(p=>({x:p.x+layoutOffset.x*(index+1),y:p.y+layoutOffset.y*(index+1)}));
        return copy;
      })});
  }
  return {document:new LogicDocument(data),ids:newIds,omittedBoundaryLinks};
}

/**
 * Delete a selection in one transaction; keep unrelated orphan records intact.
 * @param {LogicDocument} document Source circuit.
 * @param {readonly string[]} ids Selected block IDs.
 * @returns {LogicDocument} New circuit with explicit cascading deletion.
 */
export function removeBlocks(document, ids) {
  const blocks=selectedBlocks(document,ids),keys=new Set(blocks.map(block=>positionKey(block.position))),wanted=new Set(ids),data=document.snapshot();
  data.blocks=data.blocks.filter(block=>!wanted.has(block.id));
  pruneGroups(data,wanted);
  data.connections=data.connections.filter(group=>!keys.has(positionKey(group.target)));
  for(const group of data.connections) group.controllers=group.controllers.filter(endpoint=>!keys.has(positionKey(endpoint.position)));
  for(const field of METADATA) for(let i=data[field].length-1;i>=0;i--) if(keys.has(positionKey(data[field][i].position))) data[field].splice(i,1);
  return new LogicDocument(data);
}

/**
 * Grow or shrink the unrotated construction volume without shifting any record.
 * @param {LogicDocument} document Source circuit.
 * @param {Position} dimensions Inclusive cell counts, each from 1 to 32768.
 * @returns {LogicDocument} Updated bounds; source minimum remains unchanged.
 * @throws {import('../core/LogicError.js').LogicError} Would clip a block or overflow.
 * @remarks External endpoints/orphan metadata are preserved, not rebased or deleted.
 */
export function resizeVolume(document, dimensions) {
  requireCondition(document instanceof LogicDocument,'E_FORMAT','A LogicDocument is required.');
  const data=document.snapshot();
  for (const axis of AXES) {
    integer(dimensions?.[axis],`size.${axis}`,1,32768);
    requireCondition(data.blocks.every(block=>block.position[axis]>=0&&block.position[axis]<dimensions[axis]),'E_RANGE','Resizing would clip an existing block; rebasing is not implicit.');
    data.bounds.max[axis]=data.bounds.min[axis]+dimensions[axis]-1;
  }
  return new LogicDocument(data);
}

/**
 * Select an undirected component, including resolved Display source adjacency.
 * @param {LogicDocument} document Circuit to traverse.
 * @param {string} startId Starting block.
 * @returns {string[]} Component IDs in document order.
 * @remarks This is a selection aid, not a simulation or a new native connection.
 */
export function connectedBlocks(document,startId) {
  document.block(startId);
  const data=document.readOnly(),adj=new Map(data.blocks.map(block=>[block.id,new Set()]));
  const link=(a,b)=>{if(adj.has(a)&&adj.has(b)){adj.get(a).add(b);adj.get(b).add(a);}};
  for(const edge of document.getEdges())link(edge.controllerId,edge.targetId);
  for(const edge of analyzeCircuit(document).displayLinks)link(edge.triggerId,edge.sourceId);
  const visited=new Set([startId]),queue=[startId];
  for(let i=0;i<queue.length;i++)for(const id of adj.get(queue[i]))if(!visited.has(id)){visited.add(id);queue.push(id);}
  return data.blocks.filter(block=>visited.has(block.id)).map(block=>block.id);
}
/**
 * Translate an independent template including external endpoints and orphan metadata.
 * @param {LogicDocument} document Destination.
 * @param {LogicDocument} source Template.
 * @param {Position} delta Native offset.
 * @returns {{document:LogicDocument,ids:string[]}} Complete transaction.
 */
export function insertTemplate(document,source,delta){
  position(delta,'template offset');
  const data=document.snapshot(),incoming=source.snapshot();
  requireCondition(incoming.blocks.length>0,'E_FORMAT','This template has no blocks.');
  requireCondition(data.blocks.length+incoming.blocks.length<=MAX_BLOCKS,'E_LIMIT','Template exceeds the authoring block budget.');
  const points=new Map();
  const shift=point=>{
    const moved=translated(point,delta);
    points.set(positionKey(moved),moved);
    return moved;
  };
  const references=new Set(data.blocks.map(blockReference));
  const used=new Set([...data.blocks.map(b=>b.id),...data.connections.flatMap(g=>[g.id,...g.controllers.map(c=>c.id)])]);
  const allocate=()=>{
    let id;
    do{integer(data.nextId,'nextId',1,Number.MAX_SAFE_INTEGER-2);id='n'+data.nextId++;}while(used.has(id));
    used.add(id);return id;
  };
  const ids=[];
  const offset=data.blocks.length?data.blocks.reduce((x,b)=>Math.max(x,b.layout.x),-Infinity)+220-incoming.blocks.reduce((x,b)=>Math.min(x,b.layout.x),Infinity):0;
  const mapping=new Map();
  for(const block of incoming.blocks){
    if(block.label===block.id)block.label='';
    const original=block.id;block.id=allocate();ids.push(block.id);mapping.set(original,block.id);
    block.position=shift(block.position);block.layout.x+=offset;
    const base=blockReference(block);
    let name=base,n=2;
    while(references.has(name))name=base.slice(0,490)+'-'+n++;
    if(name!==base)block.label=name;
    references.add(name);
  }
  for(const note of incoming.annotations??[]){
    if(note.block===null)note.point.x+=offset;
    else note.block=mapping.get(note.block);
    (data.annotations??=[]).push(note);
  }
  if(incoming.groups)appendFrames(data,incoming.groups,mapping);
  for(const field of METADATA)for(const item of incoming[field])item.position=shift(item.position);
  for(const group of incoming.connections){
    group.id=allocate();group.target=shift(group.target);
    for(const endpoint of group.controllers){endpoint.id=allocate();endpoint.position=shift(endpoint.position);for(const field of ['waypoints','route'])for(const pin of endpoint[field]??[])pin.x+=offset;}
  }
  checkDestinations(data,[...points.values()]);
  for(const block of incoming.blocks)data.blocks.push(block);
  for(const group of incoming.connections)data.connections.push(group);
  for(const field of METADATA)for(const item of incoming[field])/** @type {Array<object>} */(data[field]).push(item);
  return {document:new LogicDocument(data),ids};
}

/** Find the first unclaimed physical cell, including external links and metadata.
 * @param {LogicDocument} document Current project. @param {number} y Active layer.
 * @returns {Position} Free cell.
 */
export function nextFreeCell(document,y){
 const data=document.readOnly(),occupied=new Set(data.blocks.map(b=>positionKey(b.position)));
 for(const field of METADATA)for(const record of data[field])occupied.add(positionKey(record.position));
 for(const group of data.connections){
  occupied.add(positionKey(group.target));
  for(const endpoint of group.controllers)occupied.add(positionKey(endpoint.position));
 }
 let index=0;
 const cell=()=>({x:index%32,y,z:Math.floor(index/32)});
 while(occupied.has(positionKey(cell())))index++;
 return cell();
}

export const inlineTypes=Object.freeze([407,406,410,408,409,667,405,993,979]);

/** Preview or commit a single split without changing reciprocal or sibling links.
 * @param {LogicDocument} document Original project.
 * @param {string} edgeId Exact native link. @param {number} type New gate.
 * @param {{x:number,y:number}} anchor Requested paper location.
 */
export function insertOnCable(document,edgeId,type,anchor){
 const edge=document.getEdges().find(e=>e.id===edgeId);
 requireCondition(edge?.controllerId&&edge.targetId,'E_FORMAT','Choose an internal connection.');
 requireCondition(inlineTypes.includes(type),'E_FORMAT','Choose an inline signal block.');
 const blocks=document.readOnly().blocks;
 const x=Math.round(anchor.x-60),y=Math.round(anchor.y-41);
 // Reserve the entire symbol and its leads, even next to off-grid neighbours.
 const columns=new Map();
 for(const b of blocks){
  const column=Math.floor((b.layout.x-x)/150);
  if(!columns.has(column))columns.set(column,[]);
  columns.get(column).push(b.layout);
 }
 let place;
 for(let ring=0;!place;ring++){
  for(let dx=-ring;dx<=ring&&!place;dx++){
   const dy=ring-Math.abs(dx);
   const nearby=[...columns.get(dx-1)??[],...columns.get(dx)??[]];
   for(const shift of [dy,-dy]){
    const p={x:x+dx*150,y:y+shift*100};
    if(!nearby.some(q=>Math.abs(p.x-q.x)<150&&Math.abs(p.y-q.y)<100)){place=p;break;}
   }
  }
 }
 const point=nextFreeCell(document,edge.controller.y);
 let result=document.addBlock(point,type);
 const id=result.readOnly().blocks.at(-1).id;
 result=result.updateBlock(id,{layout:place}).disconnect(edgeId).connect(edge.controllerId,id).connect(id,edge.targetId);
 if(edge.colour){
  for(const link of result.getEdges())if(link.controllerId===id||link.targetId===id)result=result.setWireColour(link.id,edge.colour);
 }
 return {id,document:result};
}

function appendFrames(data,frames,mapping){
 const dest=data.groups??=[],offset=dest.length;
 for(const frame of frames){
  const copy={...frame,members:frame.members.map(id=>mapping.get(id))};
  if('parent' in copy)copy.parent+=offset;
  dest.push(copy);
 }
}

/** Enclose complete siblings or create a child in the closest containing frame. */
export function nestSelection(document,members,settings){
 const data=document.snapshot(),groups=data.groups??=[],selected=new Set(members);
 const {order}=groupTree(groups);
 let parent;
 for(const i of order){
  const ids=new Set(groups[i].members);
  if(ids.size>selected.size&&members.every(id=>ids.has(id)))parent=i;
 }
 for(const group of groups){
  if(group.parent===parent&&group.members.every(id=>selected.has(id)))group.parent=groups.length;
 }
 const next={...settings,members};
 if(parent!==undefined)next.parent=parent;
 groups.push(next);
 return new LogicDocument(data);
}

/** Apply explicit membership and parent in one transaction. */
export function defineGroup(document,members,settings,index=null){
 const data=document.snapshot(),groups=data.groups??=[];
 const group={...settings,members};
 if(index===null)groups.push(group);
 else{
  integer(index,'group index',0,groups.length-1);
  groups[index]=group;
 }
 return new LogicDocument(data);
}

export function ungroup(document,index){
 const data=document.snapshot();
 integer(index,'group index',0,data.groups.length-1);
 data.groups=remapGroups(data.groups,(_,i)=>i!==index);
 if(!data.groups.length)delete data.groups;
 return new LogicDocument(data);
}

/** Copy only owned records and links with both endpoints inside this group. */
export function extractGroup(document,index){
 const frame=document.readOnly().groups[index];
 return extractSelection(document,frame.members,frame.name,index);
}

/** Extract a detached, internally wired selection without inventing external endpoints. */
export function extractSelection(document,members,name=document.name,root=null){
 selectedBlocks(document,members);
 const data=document.snapshot(),ids=new Set(members);
 data.name=name;
 delete data.revisions;
 if(data.annotations){
  data.annotations=data.annotations.filter(note=>ids.has(note.block));
  if(!data.annotations.length)delete data.annotations;
 }
 if(data.groups){
  const ancestors=new Set();
  if(root!==null){
   let i=data.groups[root].parent;
   while(i!==undefined){ancestors.add(i);i=data.groups[i].parent;}
  }
  data.groups=remapGroups(data.groups,(group,i)=>!ancestors.has(i)&&group.members.every(id=>ids.has(id)));
  if(!data.groups.length)delete data.groups;
 }
 data.blocks=data.blocks.filter(block=>ids.has(block.id));
 const keys=new Set(data.blocks.map(block=>positionKey(block.position)));
 const boundary=document.getEdges().filter(e=>ids.has(e.controllerId)!==ids.has(e.targetId)).length;
 data.connections=data.connections.filter(g=>keys.has(positionKey(g.target)));
 for(const group of data.connections)group.controllers=group.controllers.filter(c=>keys.has(positionKey(c.position)));
 for(const field of METADATA)data[field]=data[field].filter(entry=>keys.has(positionKey(entry.position)));
 return {document:new LogicDocument(data),boundary};
}

/** Translate a schematic group and only the routes fully inside it. */
export function moveGroup(document,index,delta){
 const ids=document.readOnly().groups[index].members;
 const data=moveSymbols(document,ids,delta).snapshot();
 const members=new Set(ids);
 const internal=new Set(document.getEdges().filter(e=>members.has(e.controllerId)&&members.has(e.targetId)).map(e=>e.id));
 for(const connection of data.connections)for(const edge of connection.controllers){
  if(!internal.has(edge.id))continue;
  for(const field of ['waypoints','route'])if(edge[field]){
   edge[field]=edge[field].map(point=>({x:point.x+delta.x,y:point.y+delta.y}));
  }
 }
 return new LogicDocument(data);
}

/** Add a sheet note, replace one or remove it within a single history entry. */
export function setAnnotation(document,note,index=null){
 const data=document.snapshot(),notes=data.annotations??=[];
 if(index===null)notes.push(note);
 else{
  integer(index,'annotation index',0,notes.length-1);
  if(note===null)notes.splice(index,1);
  else notes[index]=note;
 }
 if(!notes.length)delete data.annotations;
 return new LogicDocument(data);
}

/** Change the owner of an existing branch. Keep any common ancestors intact. */
export function reparentGroup(document,index,parent){
 const data=document.snapshot(),groups=data.groups,branch=groups[index];
 integer(index,'group index',0,groups.length-1);
 if(parent!==undefined)integer(parent,'group parent',0,groups.length-1);
 const owners=new Set();
 for(let i=parent;i!==undefined;i=groups[i].parent){
  requireCondition(i!==index,'E_CONFLICT','Cycle in group hierarchy.');
  owners.add(i);
 }
 const moving=new Set(branch.members);
 for(let i=branch.parent;i!==undefined;i=groups[i].parent){
  if(owners.has(i))break;
  groups[i].members=groups[i].members.filter(id=>!moving.has(id));
  requireCondition(groups[i].members.length,'E_CONFLICT','Ungroup the empty parent first.');
 }
 for(const i of owners){
  const existing=new Set(groups[i].members);
  for(const id of moving)if(!existing.has(id))groups[i].members.push(id);
 }
 if(parent===undefined)delete branch.parent;
 else branch.parent=parent;
 return new LogicDocument(data);
}
