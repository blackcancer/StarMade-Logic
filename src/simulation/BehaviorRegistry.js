/**
 * @fileoverview
 * Source-derived behavior catalogue for the first StarMade-Logic simulator.
 *
 * Reference: blackcancer/StarMade-Open e5a3b49d86943c4d618cea6512e28fa0b95901df,
 * ActivationCollectionManager.onActivate and SendableSegmentController.
 * This catalogue is intentionally closed: an unknown block is NOT a wire.
 * Rendering and binary decoding remain the responsibility of the two SDKs.
 *
 * @module BehaviorRegistry
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { DOOR_OUTPUTS } from './DoorOutputs.js';

/** @typedef {'activation'|'and'|'or'|'not'|'flip-flop'|'delay'|'non-repeating-delay'|'button'|'random'|'display'|'door'|'unsupported'} BehaviorKind */
/** @typedef {{type:number,name:string,kind:BehaviorKind,supported:boolean,reason:string}} BlockBehavior */

/** Full source pin, not a claim of native-game certification. */
export const SIMULATION_REFERENCE = 'e5a3b49d86943c4d618cea6512e28fa0b95901df';
/** The simulator's explicit, versioned execution contract. */
export const SIMULATION_MODEL = 'source-derived-ideal-ticks-v4';
/** Target duration of one server update, in milliseconds (NetUtil.UPDATE_RATE_SERVER). */
export const SERVER_TICK_MILLISECONDS = 37;
/** First nominal server tick satisfying the native `elapsed > 500 ms` condition. */
export const DELAY_TICKS = Math.floor(500 / SERVER_TICK_MILLISECONDS) + 1;

/** @type {ReadonlyArray<Readonly<BlockBehavior>>} */
const ENTRIES = Object.freeze([
  ...DOOR_OUTPUTS,
  {type:405,name:'Activation module',kind:'activation',supported:true,reason:''},
  {type:406,name:'Non-repeating delay',kind:'non-repeating-delay',supported:true,reason:'One delegated pulse per signal lineage, released after 14 nominal server ticks.'},
  {type:407,name:'Delay',kind:'delay',supported:true,reason:'Ideal server-tick clock; latest delegated input replaces the pending input. Server load can change real latency.'},
  {type:408,name:'AND',kind:'and',supported:true,reason:''},
  {type:409,name:'OR',kind:'or',supported:true,reason:''},
  {type:410,name:'NOT',kind:'not',supported:true,reason:''},
  {type:411,name:'Area trigger',kind:'unsupported',supported:false,reason:'Requires world-position and entity occupancy state.'},
  {type:412,name:'Step-on trigger',kind:'unsupported',supported:false,reason:'Requires collision and entity occupancy state.'},
  {type:413,name:'Area trigger controller',kind:'unsupported',supported:false,reason:'Requires native trigger collection state.'},
  {type:479,name:'Display module',kind:'display',supported:true,reason:'Raw text operations are simulated. Native 3D renders the result; physical block-data replacement is not simulated.'},
  {type:662,name:'Rail Basic',kind:'unsupported',supported:false,reason:'Track activation depends on a docked entity moving through the rail system.'},
  {type:666,name:'Button',kind:'button',supported:true,reason:'Rising input automatically resets after 14 nominal server ticks.'},
  {type:667,name:'Flip-flop',kind:'flip-flop',supported:true,reason:'Toggles on each received true event, not on a synthesized aggregate rising edge.'},
  {type:668,name:'Wireless logic',kind:'unsupported',supported:false,reason:'Cross-entity destinations and native signal lineage are not implemented.'},
  {type:670,name:'Logic remote',kind:'unsupported',supported:false,reason:'Requires remote-control destination metadata absent from the circuit document.'},
  {type:672,name:'Rail Speed Controller',kind:'unsupported',supported:false,reason:'Controls track speed using active linked activation modules; requires the rail/docking physics state.'},
  {type:979,name:'Random signal',kind:'random',supported:true,reason:'Seeded deterministic draw; the native game uses Math.random().' },
  {type:980,name:'Sensor',kind:'unsupported',supported:false,reason:'Requires live ship and world telemetry plus sensor configuration.'},
].map(entry => Object.freeze(/** @type {BlockBehavior} */ (entry))));
const BY_TYPE = new Map(ENTRIES.map(entry => [entry.type,entry]));

/**
 * Look up one immutable source-profile definition.
 * @param {number} type Native block type.
 * @returns {Readonly<BlockBehavior>} Definition; unrecognized types remain unsupported.
 */
export function blockBehavior(type) {
  return BY_TYPE.get(type) ?? Object.freeze({type,name:`Block ${type}`,kind:'unsupported',supported:false,reason:'No executable behavior is registered for this type.'});
}

/** @returns {ReadonlyArray<Readonly<BlockBehavior>>} Frozen catalogue for inspectors and palettes. */
export function behaviorCatalogue() { return ENTRIES; }

/**
 * Manual state controls supported by the electrical model. Gates compute their
 * output; a button is a momentary press. Native references: ActivationCollectionManager
 * onActivate and PlayerInteractionControlManager door/activation interactions.
 * @param {number} type Native block type.
 * @returns {'toggle'|'pulse'|null} Direct user action, never forced gate output.
 */
export function manualActivation(type) {
  const kind = blockBehavior(type).kind;
  if (kind === 'activation' || kind === 'door') return 'toggle';
  return kind === 'button' ? 'pulse' : null;
}
