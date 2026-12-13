/**
 * @fileoverview
 * Headless, reproducible simulation scenarios with timestamped stimuli, state
 * assertions and invariants checked after EVERY event, including transient states.
 * A passed scenario proves only this declared execution model, not the native game.
 * Failed preflight and incomplete execution are BLOCKED, never counted as passes.
 *
 * @module ScenarioRunner
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { LogicSimulator } from './LogicSimulator.js';
import { SIMULATION_MODEL,SIMULATION_REFERENCE } from './BehaviorRegistry.js';
import { requireCondition } from '../core/LogicError.js';
import { integer,record,text,array } from '../core/validation.js';

/** @typedef {{at:number,blockId:string,active?:boolean,text?:string|null}} ScenarioStimulus */
/** @typedef {{id:string,at:number,blockId:string,active?:boolean,text?:string|null}} ScenarioAssertion */
/** @typedef {{id:string,kind:'not-both-active',blockIds:[string,string]}} ScenarioInvariant */
/** @typedef {{format:'starmade-logic-scenario',schemaVersion:2,timeUnit:'server-tick',name:string,stimuli:ScenarioStimulus[],assertions:ScenarioAssertion[],invariants:ScenarioInvariant[],until:number}} LogicScenario */

/** @typedef {{id:string,at:number,blockId:string,status:'pass'|'fail'|'blocked',expected:{active?:boolean,text?:string|null},actual:import('./LogicSimulator.js').RunState|null}} AssertionResult */
/** @typedef {{id:string,status:'pass'|'fail'|'blocked',at:number|null,event:number|null,blockIds:string[]}} InvariantResult */
/**
 * @typedef {object} ScenarioResult
 * @property {string} format Result format marker.
 * @property {number} schemaVersion Result schema version.
 * @property {string} name Scenario name.
 * @property {string} model Ideal-event model identity.
 * @property {'server-tick'} timeUnit All scenario and result timestamps are nominal server ticks.
 * @property {string} reference Native source reference, not a game qualification.
 * @property {boolean} nativeGameQualified False for this release.
 * @property {'pass'|'fail'|'blocked'} status Overall campaign outcome.
 * @property {string|null} blockedReason Why complete execution was unavailable.
 * @property {AssertionResult[]} assertions Time-ordered state observations.
 * @property {InvariantResult[]} invariants First violating causal event per rule.
 * @property {import('./LogicSimulator.js').SimulationSnapshot} final Detached final state.
 * @property {import('./LogicSimulator.js').TraceEntry[]} trace Retained causal records.
 */

/**
 * Read and structurally validate a bounded scenario document.
 * @param {string} content JSON text, at most 2 MiB of UTF-8.
 * @returns {LogicScenario} Detached validated scenario.
 * @throws {Error} Invalid JSON or a contract violation.
 */
export function readScenario(content) {
  requireCondition(typeof content === 'string' && new TextEncoder().encode(content).length <= 2*1024*1024,'E_LIMIT','Scenario text exceeds 2 MiB or is not a string.');
  const value = JSON.parse(content); validateScenario(value); return value;
}

/**
 * Execute a whole scenario on a fresh runtime, leaving the project unchanged.
 * @param {import('../model/LogicDocument.js').LogicDocument} document Input circuit.
 * @param {LogicScenario} scenario Bounded scenario definition.
 * @param {import('./LogicSimulator.js').SimulatorOptions} [options={}] Execution budgets.
 * @returns {ScenarioResult} JSON-safe result with assertion outcomes, trace and qualification status.
 * @throws {Error} Invalid scenario references or inputs; execution faults are reported.
 */
export function runScenario(document,scenario,options = {}) {
  validateScenario(scenario);
  for (const entry of [...scenario.stimuli,...scenario.assertions]) document.block(entry.blockId);
  for (const rule of scenario.invariants) for (const id of rule.blockIds) document.block(id);
  const simulator = new LogicSimulator(document,options);
  /** @type {{id:string,at:number,blockId:string,status:'pass'|'fail'|'blocked',expected:object,actual:object|null}[]} */ const assertions = [];
  /** @type {{id:string,status:'pass'|'fail'|'blocked',at:number|null,event:number|null,blockIds:string[]}[]} */
  const invariants = scenario.invariants.map(rule => ({id:rule.id,status:'blocked',at:null,event:null,blockIds:[...rule.blockIds]}));
  let blocked = simulator.status === 'blocked';
  let blockedReason = blocked ? 'Circuit preflight failed.' : null;
  /** Check transient states; retain the first violating event for each invariant. @returns {void} */
  function inspectInvariants() {
    for (let i = 0; i < scenario.invariants.length; i++) {
      if (invariants[i].status === 'fail') continue;
      const rule = scenario.invariants[i];
      if (rule.blockIds.every(id => simulator.state(id).active)) {
        invariants[i] = {...invariants[i],status:'fail',at:simulator.time,event:simulator.lastEventId};
      } else invariants[i].status = 'pass';
    }
  }
  if (!blocked) {
    inspectInvariants();
    // Original ordering is a documented tie-breaker for stimuli at equal times.
    for (const input of scenario.stimuli) {
      if (Object.hasOwn(input,'active')) simulator.send(input.blockId,input.active,input.at);
      else simulator.setText(input.blockId,input.text,input.at);
    }
  }
  /** @param {number} at Inclusive deadline. @returns {void} */
  function advanceTo(at) {
    while (!blocked && simulator.pending > 0) {
      // A one-event slice keeps invariants sensitive to intra-timestamp glitches.
      const progress = simulator.advance({maxEvents:1,until:at});
      if (progress.reason === 'fault' || progress.reason === 'blocked') {
        blocked = true; blockedReason = simulator.fault()?.message ?? 'Execution blocked.'; break;
      }
      if (progress.processed > 0) inspectInvariants();
      if (progress.reason === 'time' || progress.reason === 'idle') break;
    }
    if (!blocked && simulator.time < at) simulator.advance({maxEvents:1,until:at});
  }
  for (const check of [...scenario.assertions].sort((a,b) => a.at-b.at)) {
    if (!blocked) advanceTo(check.at);
    const expected = {};
    if (Object.hasOwn(check,'active')) expected.active = check.active;
    if (Object.hasOwn(check,'text')) expected.text = check.text;
    const actual = blocked ? null : simulator.state(check.blockId);
    const pass = actual !== null && Object.entries(expected).every(([key,value]) => actual[key] === value);
    assertions.push({id:check.id,at:check.at,blockId:check.blockId,status:blocked ? 'blocked' : pass ? 'pass' : 'fail',expected,actual});
  }
  if (!blocked) advanceTo(scenario.until);
  if (blocked) for (const item of invariants) if (item.status !== 'fail') item.status = 'blocked';
  const failed = assertions.some(item => item.status === 'fail') || invariants.some(item => item.status === 'fail');
  return {format:'starmade-logic-scenario-result',schemaVersion:2,timeUnit:'server-tick',name:scenario.name,model:SIMULATION_MODEL,
    reference:SIMULATION_REFERENCE,nativeGameQualified:false,status:blocked ? 'blocked' : failed ? 'fail' : 'pass',
    blockedReason,assertions,invariants,final:simulator.snapshot(0),trace:simulator.trace()};
}

/**
 * Validate structure, identity and time bounds before any execution starts.
 * @param {LogicScenario} value Candidate scenario.
 * @returns {void}
 * @throws {import('../core/LogicError.js').LogicError} Invalid schema, identity or payload.
 */
function validateScenario(value) {
  record(value,['format','schemaVersion','timeUnit','name','stimuli','assertions','invariants','until'],'scenario');
  requireCondition(value.format === 'starmade-logic-scenario' && value.schemaVersion === 2 && value.timeUnit === 'server-tick','E_FORMAT','Unsupported scenario format/version.');
  text(value.name,'scenario name',512); integer(value.until,'scenario until',0,Number.MAX_SAFE_INTEGER);
  array(value.stimuli,'stimuli',10000); array(value.assertions,'assertions',10000); array(value.invariants,'invariants',1000);
  requireCondition(value.assertions.length+value.invariants.length > 0,'E_FORMAT','A scenario must contain at least one assertion or invariant.');
  const ids = new Set();
  for (const stimulus of value.stimuli) {
    record(stimulus,['at','blockId','active','text'],'stimulus'); validateStateCheck(stimulus,value.until);
    requireCondition(Object.hasOwn(stimulus,'active') !== Object.hasOwn(stimulus,'text'),'E_FORMAT','A stimulus must have exactly one payload: active or text.');
  }
  for (const check of value.assertions) {
    record(check,['id','at','blockId','active','text'],'assertion'); validateIdentity(check.id,ids); validateStateCheck(check,value.until);
  }
  for (const rule of value.invariants) {
    record(rule,['id','kind','blockIds'],'invariant'); validateIdentity(rule.id,ids);
    requireCondition(rule.kind === 'not-both-active' && Array.isArray(rule.blockIds) && rule.blockIds.length === 2 && rule.blockIds[0] !== rule.blockIds[1],
      'E_FORMAT','An invariant must declare not-both-active and two different block IDs.');
    for (const id of rule.blockIds) text(id,'invariant block ID',128);
  }
}
/** @param {ScenarioStimulus} entry Timestamped state payload. @param {number} until End time. @returns {void} */
function validateStateCheck(entry,until) {
  integer(entry.at,'stimulus/assertion tick',0,until); text(entry.blockId,'blockId',128);
  requireCondition(Object.hasOwn(entry,'active') || Object.hasOwn(entry,'text'),'E_FORMAT','A state check requires active or text.');
  if (Object.hasOwn(entry,'active')) requireCondition(typeof entry.active === 'boolean','E_FORMAT','Scenario active must be boolean.');
  if (Object.hasOwn(entry,'text') && entry.text !== null) text(entry.text,'scenario text');
}
/** @param {string} id Check identity. @param {Set<string>} seen Used IDs. @returns {void} */
function validateIdentity(id,seen) {
  text(id,'scenario check ID',128); requireCondition(id.length > 0 && !seen.has(id),'E_CONFLICT','Scenario check IDs must be non-empty and unique.'); seen.add(id);
}
