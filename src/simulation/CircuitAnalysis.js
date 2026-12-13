/**
 * @fileoverview
 * Compile a document's explicit control edges and spatial Display dependencies.
 * A Display source must be adjacent to a signal controller, whose explicit links
 * address the destination Displays. A direct Display -> Display edge is not a
 * text-transfer instruction. Multiple adjacent sources are rejected in this lot
 * rather than selecting an arbitrary source order.
 *
 * @module CircuitAnalysis
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';
import { requireCondition } from '../core/LogicError.js';
import { positionKey } from '../core/validation.js';
import { blockBehavior } from './BehaviorRegistry.js';
import { analyzeRailTopology } from './RailAnalysis.js';

/** @typedef {{code:string,severity:'error'|'warning',message:string,blockId?:string,edgeId?:string}} CircuitDiagnostic */
/** @typedef {{triggerId:string,sourceId:string,targetId:string,edgeId:string}} DisplayLink */

/**
 * Compute the simulation-relevant identity, ignoring names and diagram layout.
 * @param {LogicDocument} document Authoring document.
 * @returns {string} Deterministic equality token, not a cryptographic hash.
 */
export function simulationFingerprint(document) {
  const data = document.readOnly();
  return JSON.stringify({profile:data.profile,templateVersion:data.templateVersion,bounds:data.bounds,
    blocks:data.blocks.map(({layout,label,locked,...block}) => block),
    connections:data.connections.map(group=>({...group,controllers:group.controllers.map(({colour,waypoints,route,crossReference,...endpoint})=>endpoint)})),
    texts:data.texts,filters:data.filters,production:data.production,productionLimits:data.productionLimits,fillUpFilters:data.fillUpFilters});
}

/**
 * Inspect support without modifying the circuit or silently dropping endpoints.
 * @param {LogicDocument} document Immutable authoring document.
 * @param {{railPreview?:boolean}} [options={}] Explicit manual rail-contact preview.
 * @returns {{diagnostics:CircuitDiagnostic[],displayLinks:DisplayLink[],rail:ReturnType<typeof analyzeRailTopology>,canSimulate:boolean}} Detached compilation report.
 * @throws {import('../core/LogicError.js').LogicError} Invalid document input.
 */
export function analyzeCircuit(document,options = {}) {
  requireCondition(document instanceof LogicDocument,'E_FORMAT','Circuit analysis requires a LogicDocument.');
  const data = document.readOnly(); const edges = document.getEdges();
  const rail = analyzeRailTopology(document);
  const railCount = data.blocks.filter(block=>block.type===662).length;
  const route = rail.cycles[0] ?? [];
  const railOutputs = new Map(route.map(id=>[id,new Set(edges.filter(edge=>edge.controllerId===id).map(edge=>edge.targetId))]));
  const sharedOutputs = route.some((id,index)=>[...railOutputs.get(id)].some(target=>railOutputs.get(route[(index+1)%route.length]).has(target)));
  const railPreview = options.railPreview === true && railCount > 0 && rail.links.length === railCount && rail.cycles.length === 1 && route.length === railCount && !sharedOutputs;
  /** @type {CircuitDiagnostic[]} */ const diagnostics = [];
  /** @type {DisplayLink[]} */ const displayLinks = [];
  const byId = new Map(data.blocks.map(block => [block.id,block]));
  const byPosition = new Map(data.blocks.map(block => [positionKey(block.position),block]));
  if (data.profile !== 'starmade-open-e5a3b49') diagnostics.push({code:'E_PROFILE',severity:'error',message:`Unsupported simulation profile: ${data.profile}.`});
  if (data.blocks.length > 5000 || edges.length > 25000) {
    diagnostics.push({code:'E_LIMIT',severity:'error',message:'This simulator supports at most 5000 blocks and 25000 edges per session; authoring data is preserved.'});
    return {diagnostics,displayLinks,rail:{links:[],cycles:[],controllers:[]},canSimulate:false};
  }
  const participants = new Set(); const seen = new Set();
  /** @type {Map<string,typeof edges>} */ const outgoing = new Map();
  for (const edge of edges) {
    if (edge.controllerId === null || edge.targetId === null) {
      diagnostics.push({code:'E_EXTERNAL_SIGNAL',severity:'error',edgeId:edge.id,message:`Edge ${edge.id} has an external endpoint; no false value is invented.`});
      continue;
    }
    participants.add(edge.controllerId); participants.add(edge.targetId);
    const pair = `${edge.controllerId}>${edge.targetId}`;
    if (seen.has(pair)) diagnostics.push({code:'E_DUPLICATE_SIGNAL',severity:'error',edgeId:edge.id,message:`Duplicate edge ${edge.id} would make event multiplicity ambiguous.`});
    seen.add(pair);
    const list = outgoing.get(edge.controllerId) ?? []; list.push(edge); outgoing.set(edge.controllerId,list);
    if (blockBehavior(byId.get(edge.controllerId).type).kind === 'door') {
      diagnostics.push({code:'E_OUTPUT_CONTROLLER',severity:'error',edgeId:edge.id,message:'A door or forcefield receives electrical state but cannot originate a logic signal.'});
    }
    if (blockBehavior(byId.get(edge.controllerId).type).kind === 'display') {
      diagnostics.push({code:'E_DISPLAY_CONTROLLER',severity:'error',edgeId:edge.id,message:'A Display cannot originate signal propagation. Put the source Display next to a signal block, then connect that signal block to its destination Display.'});
    }
  }
  for (const block of data.blocks) {
    const behavior = blockBehavior(block.type);
    if (!behavior.supported) {
      const previewBlock = railPreview && (block.type===662 || block.type===672);
      diagnostics.push({code:previewBlock ? 'W_RAIL_PREVIEW' : participants.has(block.id) ? 'E_UNSUPPORTED_BLOCK' : 'W_PASSIVE_BLOCK',severity:previewBlock ? 'warning' : participants.has(block.id) ? 'error' : 'warning',blockId:block.id,
        message:previewBlock ? `${block.id}: manual rail-contact preview; dock motion and speed are not simulated.` : `${block.id}: ${behavior.name}. ${behavior.reason}${participants.has(block.id) ? '' : ' Isolated block retained as context only.'}`});
      continue;
    }
    const targets = (outgoing.get(block.id) ?? []).filter(edge => blockBehavior(byId.get(edge.targetId).type).kind === 'display');
    if (targets.length === 0 || behavior.kind === 'display' || behavior.kind === 'door') continue;
    const {x,y,z} = block.position;
    const neighbors = [{x:x+1,y,z},{x:x-1,y,z},{x,y:y+1,z},{x,y:y-1,z},{x,y,z:z+1},{x,y,z:z-1}]
      .map(point => byPosition.get(positionKey(point))).filter(value => value && blockBehavior(value.type).kind === 'display');
    if (neighbors.length !== 1) {
      diagnostics.push({code:neighbors.length === 0 ? 'E_DISPLAY_SOURCE_MISSING' : 'E_DISPLAY_SOURCE_AMBIGUOUS',severity:'error',blockId:block.id,
        message:`${block.id} controls a Display but has ${neighbors.length} adjacent source Displays; exactly one is required by this simulation subset.`});
      continue;
    }
    for (const target of targets) {
      if (target.targetId === neighbors[0].id) {
        diagnostics.push({code:'E_DISPLAY_SELF_WRITE',severity:'error',blockId:block.id,message:'The source Display is also a destination. Native mutation order is not qualified for this configuration.'});
      } else displayLinks.push({triggerId:block.id,sourceId:neighbors[0].id,targetId:target.targetId,edgeId:target.id});
    }
  }
  return {diagnostics,displayLinks,rail,canSimulate:!diagnostics.some(value => value.severity === 'error')};
}
