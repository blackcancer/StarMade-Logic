/**
 * @fileoverview
 * Deterministic, bounded, event-driven circuit simulation for StarMade-Logic.
 *
 * Executes the explicitly supported source-derived subset, NOT the full game.
 * - Stable FIFO order within one ideal integer server-tick timestamp.
 * - AND/OR read current controller states; NOT inverts the incoming event.
 * - Flip-flops toggle on every true event and ignore false events.
 * - Buttons auto-reset, non-repeating delays suppress repeated lineages,
 *   and random blocks use a reproducible seeded draw.
 * - Delegated delay inputs coalesce, with a nominal deadline of 14 server ticks.
 * - Spatial Display source selection and transactional text writes.
 * - Detached runtime state, causal traces, breakpoints and execution budgets.
 *
 * The initial snapshot is not settled automatically. Unknown connected blocks,
 * external endpoints and ambiguous Display sources block execution. Unsupported
 * text operations fault before any mutation in the triggering event. Native
 * collection expansion, signal-loop rules, actual server scheduling, random behavior,
 * physical Display block-data replacement and full Java regex remain unqualified.
 *
 * @module LogicSimulator
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';
import { RuntimeState } from '../model/RuntimeState.js';
import { LogicError,requireCondition } from '../core/LogicError.js';
import { integer,record,text } from '../core/validation.js';
import { blockBehavior,DELAY_TICKS,SIMULATION_MODEL,SIMULATION_REFERENCE } from './BehaviorRegistry.js';
import { analyzeCircuit,simulationFingerprint } from './CircuitAnalysis.js';
import { applyDisplayOperation } from './DisplayOperations.js';
import { EventQueue } from './EventQueue.js';
import { doorOutputCollections } from './DoorOutputs.js';

/** @typedef {import('./EventQueue.js').SimulationEvent} SimulationEvent */
/** @typedef {import('./DisplayOperations.js').DisplayBudgets} DisplayBudgets */
/** @typedef {{maxPending?:number,maxEvents?:number,traceLimit?:number,traceCharacterBudget?:number,maxTextCharacters?:number,randomSeed?:number,displayBudgets?:DisplayBudgets,railPreview?:boolean}} SimulatorOptions */
/** @typedef {{active:boolean,text:string|null}} RunState */
/** @typedef {{blockId:string,sourceId:string,edgeId:string,before:string|null,after:string,operation:string}} DisplayWrite */
/**
 * @typedef {object} TraceEntry
 * @property {number} event Event identity.
 * @property {number} dispatchIndex Chronological processing ordinal, independent from causal identity.
 * @property {number} at Ideal clock time.
 * @property {string} kind signal, text, delay, cancelled or fault.
 * @property {string} blockId Receiving block.
 * @property {string|null} sourceId Sending block, or testbench.
 * @property {string|null} edgeId Connection identity.
 * @property {number|null} cause Immediate causal event.
 * @property {RunState} before Detached state before this event.
 * @property {RunState} after Detached state after this event.
 * @property {DisplayWrite[]} writes Atomic Display writes caused by this event.
 * @property {{code:string,message:string}[]} diagnostics Event-specific diagnostics.
 */
/** @typedef {'idle'|'budget'|'time'|'breakpoint'|'fault'|'blocked'} AdvanceReason */
/** @typedef {{processed:number,reason:AdvanceReason}} AdvanceResult */
/** @typedef {{code:string,message:string,event:number}} SimulationFault */
/**
 * @typedef {object} SimulationSnapshot
 * @property {string} model Versioned ideal-event contract.
 * @property {'server-tick'} timeUnit Unit of all snapshot and trace timestamps.
 * @property {string} reference Full native source commit used for the subset.
 * @property {boolean} nativeGameQualified Always false in this release.
 * @property {'blocked'|'fault'|'ready'|'idle'} status Session state, not UI playback.
 * @property {number} time Ideal integer server-tick clock.
 * @property {number} pending Queue size including superseded delayed events.
 * @property {number} processed Number of attempted events.
 * @property {number} lastEventId Last causal event identity; zero denotes initial state.
 * @property {number} droppedTrace Trace records omitted by either trace budget.
 * @property {number} traceOmittedFromSnapshot Retained records not included in the bounded UI snapshot.
 * @property {number} traceCharacterBudget Maximum retained JSON UTF-16 units.
 * @property {number} maxTextCharacters Aggregate raw runtime-text budget.
 * @property {string} fingerprint Topology/state identity excluding presentation.
 * @property {SimulationFault|null} fault Terminal fault requiring reset.
 * @property {ReturnType<typeof analyzeCircuit>} analysis Compilation diagnostics.
 * @property {string[]} breakpoints Block IDs at which automatic playback stops.
 * @property {Array<RunState & {blockId:string}>} states Detached block states.
 * @property {Record<string,string>} displayVariables Entity-scoped transient Display variables.
 * @property {TraceEntry[]} trace Latest retained records; not necessarily complete.
 * @property {boolean} railPreview Whether explicit, untimed rail-contact stepping is available.
 * @property {string|null} railContactId Current manually entered rail.
 */

/** A frozen circuit topology and its isolated transient execution state. */
export class LogicSimulator {
  /** @type {LogicDocument} */ #document;
  /** @type {RuntimeState} */ #runtime;
  /** @type {ReturnType<typeof analyzeCircuit>} */ #analysis;
  /** @type {Map<string,import('../model/LogicDocument.js').LogicBlock>} */ #blocks;
  /** @type {Map<string,ReturnType<LogicDocument['getEdges']>>} */ #outgoing = new Map();
  /** @type {Map<string,string[]>} */ #incoming = new Map();
  /** @type {Map<string,import('./CircuitAnalysis.js').DisplayLink[]>} */ #displayLinks = new Map();
  #doors;
  #queue = new EventQueue();
  /** @type {Map<string,number>} */ #pendingDelays = new Map();
  /** @type {Map<string,number>} */ #buttonResets = new Map();
  /** @type {Map<string,Set<number>>} */ #nonRepeatingLineages = new Map();
  #randomSeed;
  #randomState;
  /** @type {Record<string,string>} */ #displayVariables = {};
  /** @type {Set<string>} */ #breakpoints = new Set();
  /** @type {TraceEntry[]} */ #trace = [];
  /** @type {number[]} */ #traceSizes = [];
  #traceCharacters = 0;
  #traceCharacterBudget;
  #maxTextCharacters;
  #textCharacters = 0;
  #pendingTextCharacters = 0;
  #droppedTrace = 0;
  #now = 0;
  #nextSequence = 1;
  #processed = 0;
  #lastEventId = 0;
  #maxPending;
  /** @type {string} */ #fingerprint;
  #maxEvents;
  #traceLimit;
  /** @type {DisplayBudgets} */ #displayBudgets;
  /** @type {{code:string,message:string,event:number}|null} */ #fault = null;
  #railPreview = false;
  #railContactIndex = -1;

  /**
   * @param {LogicDocument} document Authoring document retained by identity.
   * @param {SimulatorOptions} [options={}] Explicit workbench resource budgets.
   * @throws {LogicError} Invalid input or option values.
   */
  constructor(document,options = {}) {
    requireCondition(document instanceof LogicDocument,'E_FORMAT','Simulation requires a LogicDocument.');
    record(options,['maxPending','maxEvents','traceLimit','traceCharacterBudget','maxTextCharacters','randomSeed','displayBudgets','railPreview'],'simulator options');
    this.#maxPending = integer(options.maxPending ?? 20000,'maxPending',1,100000);
    this.#maxEvents = integer(options.maxEvents ?? 100000,'maxEvents',1,1000000);
    this.#traceLimit = integer(options.traceLimit ?? 2000,'traceLimit',1,20000);
    this.#traceCharacterBudget = integer(options.traceCharacterBudget ?? 1000000,'traceCharacterBudget',1,16000000);
    this.#maxTextCharacters = integer(options.maxTextCharacters ?? 2000000,'maxTextCharacters',1,16000000);
    this.#randomSeed = integer(options.randomSeed ?? 1,'randomSeed',0,4294967295);
    this.#randomState = this.#randomSeed;
    this.#displayVariables = {};
    this.#displayBudgets = structuredClone(options.displayBudgets ?? {});
    // Validates budgets without executing a command or using native-server defaults.
    applyDisplayOperation('',null,this.#displayBudgets);
    this.#document = document; this.#fingerprint = simulationFingerprint(document); this.#runtime = new RuntimeState(document);
    this.#analysis = analyzeCircuit(document,{railPreview:options.railPreview});
    this.#railPreview = options.railPreview === true && this.#analysis.rail.cycles.length > 0 && this.#analysis.canSimulate;
    this.#textCharacters = document.readOnly().texts.reduce((total,entry) => total+entry.initial.length,0);
    requireCondition(this.#textCharacters <= this.#maxTextCharacters,'E_LIMIT','Initial text exceeds the aggregate runtime-text budget.');
    this.#doors = doorOutputCollections(document);
    this.#blocks = new Map(document.readOnly().blocks.map(block => [block.id,block]));
    for (const edge of document.getEdges()) {
      if (edge.controllerId === null || edge.targetId === null) continue;
      const out = this.#outgoing.get(edge.controllerId) ?? []; out.push(edge); this.#outgoing.set(edge.controllerId,out);
      const incoming = this.#incoming.get(edge.targetId) ?? []; incoming.push(edge.controllerId); this.#incoming.set(edge.targetId,incoming);
    }
    for (const link of this.#analysis.displayLinks) {
      const list = this.#displayLinks.get(link.triggerId) ?? []; list.push(link); this.#displayLinks.set(link.triggerId,list);
    }
  }

  /** @returns {number} Ideal time in nominal server ticks, unrelated to wall time. */
  get time() { return this.#now; }
  /** @returns {number} Events waiting, including superseded delayed events. */
  get pending() { return this.#queue.size; }
  /** @returns {number} Processed events, including superseded events and faults. */
  get processed() { return this.#processed; }
  /** @returns {number} Last event identity, independent of dispatch order; zero for initial state. */
  get lastEventId() { return this.#lastEventId; }
  /** @returns {'blocked'|'fault'|'ready'|'idle'} Execution status, separate from UI playback. */
  get status() { return !this.#analysis.canSimulate ? 'blocked' : this.#fault ? 'fault' : this.pending > 0 ? 'ready' : 'idle'; }
  /** @returns {string} Identity excluding presentation-only edits. */
  get fingerprint() { return this.#fingerprint; }
  /** @returns {ReturnType<typeof analyzeCircuit>} Detached compilation diagnostics and spatial links. */
  analysis() { return structuredClone(this.#analysis); }
  /** @returns {{code:string,message:string,event:number}|null} Detached terminal fault, if any. */
  fault() { return structuredClone(this.#fault); }

  /**
   * @param {string} blockId Stable block identity.
   * @returns {RunState} Detached current state; never the authoring initial state.
   * @throws {LogicError} Unknown block.
   */
  state(blockId) { return this.#runtime.get(blockId); }

  /**
   * Explicitly restore initial values, time, queue and trace; retain breakpoints.
   * @returns {void}
   */
  reset() {
    this.#runtime.reset(this.#document);
    this.#queue = new EventQueue();
    this.#pendingDelays.clear();
    this.#buttonResets.clear();
    this.#nonRepeatingLineages.clear();
    this.#randomState = this.#randomSeed;
    this.#displayVariables = {};
    this.#trace = [];
    this.#traceSizes = [];
    this.#traceCharacters = 0;
    this.#pendingTextCharacters = 0;
    this.#textCharacters = this.#document.readOnly().texts.reduce((total,entry) => total+entry.initial.length,0);
    this.#droppedTrace = 0;
    this.#now = 0;
    this.#nextSequence = 1;
    this.#processed = 0;
    this.#lastEventId = 0;
    this.#fault = null;
    this.#railContactIndex = -1;
  }

  /**
   * Replace the breakpoint set atomically. Playback stops BEFORE these events.
   * @param {string[]} ids Block identities; an explicit step bypasses breakpoints.
   * @returns {void}
   * @throws {LogicError} Invalid or missing block identities.
   */
  setBreakpoints(ids) {
    requireCondition(Array.isArray(ids) && ids.length <= this.#blocks.size,'E_LIMIT','Invalid breakpoint list.');
    for (const id of ids) this.#document.block(id);
    this.#breakpoints = new Set(ids);
  }

  /**
   * Queue a testbench signal, not a saved activation change.
   * @param {string} blockId Signal destination.
   * @param {boolean} active Signal payload.
   * @param {number} [at=this.time] Ideal timestamp; must not precede the current clock.
   * @returns {number} Event identity.
   * @throws {LogicError} Unsupported target, invalid data, faulted session or queue limit.
   */
  send(blockId,active,at = this.#now) {
    const event = this.#signalEvent(blockId,active,at);
    this.#queue.push(event); return event.sequence;
  }
  /** @param {string} blockId Target. @param {boolean} active Payload. @param {number} at Tick. @returns {import('./EventQueue.js').SimulationEvent} Validated event. */
  #signalEvent(blockId,active,at) {
    this.#assertExecutable(); const block = this.#document.block(blockId);
    const behavior = blockBehavior(block.type);
    requireCondition(behavior.supported && behavior.kind !== 'display','E_UNSUPPORTED','Testbench signals require a supported signal block.');
    requireCondition(typeof active === 'boolean','E_FORMAT','Signal payload must be boolean.');
    integer(at,'event time',this.#now,Number.MAX_SAFE_INTEGER);
    this.#checkCapacity(1);
    const event = this.#event({at,kind:'signal',blockId,active,text:null,sourceId:null,edgeId:null,cause:null,deferred:false,lineage:0});
    return event;
  }

  /** Queue the next oriented rail contact for an explicit untimed preview. */
  enterRail() {
    this.#assertExecutable();
    requireCondition(this.#railPreview,'E_UNSUPPORTED','No closed rail-contact preview is available.');
    requireCondition(this.pending===0,'E_STATE','Process pending signal events before entering the next rail.');
    const route=this.#analysis.rail.cycles[0];
    const nextIndex=(this.#railContactIndex+1)%route.length;
    this.#checkCapacity(this.#railContactIndex<0 ? 1 : 2);
    const entered=route[nextIndex];
    this.#queue.push(this.#event({at:this.#now,kind:'signal',blockId:entered,active:true,text:null,sourceId:null,edgeId:null,cause:null,deferred:false,lineage:0}));
    if(this.#railContactIndex>=0){
      const left=route[this.#railContactIndex];
      this.#queue.push(this.#event({at:this.#now,kind:'signal',blockId:left,active:false,text:null,sourceId:null,edgeId:null,cause:null,deferred:false,lineage:0}));
    }
    this.#railContactIndex=nextIndex;
  }

  /**
   * Queue an explicit raw-text fixture edit; commands execute only on later copies.
   * @param {string} blockId Display identity.
   * @param {string|null} value Current raw fixture text, or no record.
   * @param {number} [at=this.time] Ideal timestamp.
   * @returns {number} Event identity.
   * @throws {LogicError} Invalid target, data or execution state.
   */
  setText(blockId,value,at = this.#now) {
    const event = this.#textEvent(blockId,value,at);
    this.#queue.push(event); return event.sequence;
  }
  /** @param {string} blockId Target. @param {string|null} value Payload. @param {number} at Tick. @returns {import('./EventQueue.js').SimulationEvent} Validated event. */
  #textEvent(blockId,value,at) {
    this.#assertExecutable(); const block = this.#document.block(blockId);
    requireCondition(blockBehavior(block.type).kind === 'display','E_UNSUPPORTED','Text stimuli require a Display module.');
    if (value !== null) text(value,'testbench text');
    requireCondition(this.#pendingTextCharacters+(value?.length ?? 0) <= this.#maxTextCharacters,'E_LIMIT','Pending text stimuli exceed the aggregate text budget.');
    integer(at,'event time',this.#now,Number.MAX_SAFE_INTEGER); this.#checkCapacity(1);
    const event = this.#event({at,kind:'text',blockId,active:false,text:value,sourceId:null,edgeId:null,cause:null,deferred:false,lineage:0});
    this.#pendingTextCharacters += value?.length ?? 0; return event;
  }

  /**
   * Process exactly one event. All mutations in that event commit together.
   * @returns {TraceEntry|null} Detached trace entry, or null for an empty queue.
   * @throws {LogicError} A blocked/faulted session must be reset or corrected first.
   * @remarks Unsupported command failures are recorded as terminal faults, not thrown.
   */
  step() {
    this.#assertExecutable(); const event = this.#queue.pop();
    if (!event) return null;
    return this.#dispatch(event);
  }

  /**
   * Apply a user intervention at this exact dispatch boundary, before pending events.
   * Existing event identities, FIFO order, timestamps and causality are preserved.
   * @param {{blockId:string,active?:boolean,text?:string|null}} input Explicit stimulus.
   * @returns {TraceEntry} The intervention's own event at the current tick.
   */
  intervene(input) {
    const event = Object.hasOwn(input,'text') ? this.#textEvent(input.blockId,input.text,this.#now) : this.#signalEvent(input.blockId,input.active,this.#now);
    return this.#dispatch(event);
  }
  /** @param {import('./EventQueue.js').SimulationEvent} event Next event. @returns {TraceEntry} Detached completed event. */
  #dispatch(event) {
    this.#now = event.at; const before = this.state(event.blockId);
    /** @type {TraceEntry} */ const trace = {event:event.sequence,dispatchIndex:this.#processed+1,at:event.at,kind:event.kind,blockId:event.blockId,
      sourceId:event.sourceId,edgeId:event.edgeId,cause:event.cause,before,after:{...before},writes:[],diagnostics:[]};
    try {
      requireCondition(this.#processed < this.#maxEvents,'E_EVENT_LIMIT','Session event budget exhausted. Reset the simulation to continue.');
      if (event.kind === 'text') {
        this.#pendingTextCharacters -= event.text?.length ?? 0;
        const total = this.#textCharacters-(before.text?.length ?? 0)+(event.text?.length ?? 0);
        requireCondition(total <= this.#maxTextCharacters,'E_LIMIT','Runtime text exceeds the aggregate text budget.');
        this.#runtime.setText(event.blockId,event.text); this.#textCharacters = total;
      }
      else if (event.kind === 'reset') {
        if (this.#buttonResets.get(event.blockId) === event.sequence) {
          this.#buttonResets.delete(event.blockId);
          this.#runtime.setActive(event.blockId,false);
        } else trace.kind = 'cancelled';
      } else if (event.kind === 'collection') this.#runtime.setActive(event.blockId,event.active);
      else this.#handleSignal(event,before,trace);
    } catch (error) {
      this.#fault = normalizeSimulationFault(error,event.sequence);
      trace.kind = 'fault'; trace.diagnostics.push({code:this.#fault.code,message:this.#fault.message});
    }
    this.#processed++; this.#lastEventId = event.sequence; trace.after = this.state(event.blockId); this.#record(trace);
    return structuredClone(trace);
  }

  /**
   * Execute a bounded slice, suitable for worker messages and scenario stepping.
   * @param {{maxEvents?:number,until?:number}} [options={}] Slice size and optional inclusive deadline.
   * @returns {AdvanceResult} Stop reason; budget is a yield, not success.
   * @throws {LogicError} Invalid slice bounds.
   */
  advance(options = {}) {
    record(options,['maxEvents','until'],'advance options');
    const budget = integer(options.maxEvents ?? 128,'slice maxEvents',1,10000);
    const until = options.until === undefined ? null : integer(options.until,'until',this.#now,Number.MAX_SAFE_INTEGER);
    if (this.status === 'blocked' || this.status === 'fault') return {processed:0,reason:this.status};
    let count = 0;
    while (count < budget) {
      const next = this.#queue.peek();
      if (!next || (until !== null && next.at > until)) {
        if (until !== null) this.#now = until;
        return {processed:count,reason:next ? 'time' : 'idle'};
      }
      if (this.#breakpoints.has(next.blockId)) return {processed:count,reason:'breakpoint'};
      this.step(); count++;
      if (this.#fault) return {processed:count,reason:'fault'};
    }
    return {processed:count,reason:this.pending > 0 ? 'budget' : 'idle'};
  }

  /**
   * Exact future-relevant state of the deterministic model, modulo clock origin
   * and event identities. Trace/counters/breakpoints are observer/resource state.
   * Only live lineages matter: no future event can revive an exhausted root.
   * @returns {string} Equality key, not a hash; callers must bound retained keys.
   */
  cycleSignature() {
    const queue = this.#queue.snapshot();
    const sequences = new Map(queue.map((event,index) => [event.sequence,index]));
    const lineages = new Map();
    for (const event of queue) if (!lineages.has(event.lineage)) lineages.set(event.lineage,lineages.size);
    const tokens = entries => [...entries].filter(([,sequence]) => sequences.has(sequence))
      .map(([blockId,sequence]) => [blockId,sequences.get(sequence)]).sort((a,b) => String(a[0]).localeCompare(String(b[0])));
    return JSON.stringify({
      states:[...this.#blocks.keys()].map(blockId => [blockId,this.state(blockId)]),
      queue:queue.map(({sequence,at,cause,lineage,...event}) => ({...event,in:at-this.#now,lineage:lineages.get(lineage)})),
      delays:tokens(this.#pendingDelays),resets:tokens(this.#buttonResets),
      nonRepeating:[...this.#nonRepeatingLineages].map(([blockId,seen]) => [blockId,[...seen].filter(id => lineages.has(id)).map(id => lineages.get(id)).sort((a,b) => a-b)])
        .filter(([,seen]) => seen.length > 0).sort((a,b) => String(a[0]).localeCompare(String(b[0]))),
      variables:Object.entries(this.#displayVariables).sort(([a],[b]) => a.localeCompare(b)),
      random:this.#randomState,rail:this.#railContactIndex,
    });
  }

  /** @returns {TraceEntry[]} Detached chronological trace, limited by traceLimit. */
  trace() { return structuredClone(this.#trace); }

  /**
   * @param {number} [traceCount=50] Latest trace records to include in worker/UI views.
   * @returns {SimulationSnapshot} JSON-safe state with explicit model and qualification labels.
   */
  snapshot(traceCount = Math.min(50,this.#traceLimit)) {
    integer(traceCount,'traceCount',0,this.#traceLimit);
    return {model:SIMULATION_MODEL,timeUnit:'server-tick',reference:SIMULATION_REFERENCE,nativeGameQualified:false,status:this.status,
      time:this.#now,pending:this.pending,processed:this.#processed,lastEventId:this.#lastEventId,droppedTrace:this.#droppedTrace,traceOmittedFromSnapshot:Math.max(0,this.#trace.length-traceCount),
      traceCharacterBudget:this.#traceCharacterBudget,maxTextCharacters:this.#maxTextCharacters,
      fingerprint:this.fingerprint,fault:this.fault(),analysis:this.analysis(),breakpoints:[...this.#breakpoints],
      states:[...this.#blocks.keys()].map(blockId => ({blockId,...this.state(blockId)})),displayVariables:{...this.#displayVariables},
      trace:traceCount === 0 ? [] : structuredClone(this.#trace.slice(-traceCount)),railPreview:this.#railPreview,
      railContactId:this.#railContactIndex<0 ? null : this.#analysis.rail.cycles[0][this.#railContactIndex]};
  }

  /**
   * @param {SimulationEvent} event Input event.
   * @param {RunState} before Initial target state.
   * @param {TraceEntry} trace Transaction-local causal record.
   * @returns {void}
   */
  #handleSignal(event,before,trace) {
    const kind = blockBehavior(this.#blocks.get(event.blockId).type).kind;
    if (kind === 'door') {
      const members = this.#doors.get(event.blockId);
      this.#checkCapacity(members.length);
      const updates = members.map(blockId => this.#event({...event,kind:'collection',blockId,sourceId:event.blockId,edgeId:null,cause:event.sequence}));
      this.#runtime.setActive(event.blockId,event.active);
      for (const update of updates) this.#queue.push(update);
      return;
    }
    if ((kind === 'delay' || kind === 'non-repeating-delay') && event.sourceId !== null && !event.deferred) {
      if (kind === 'non-repeating-delay') {
        const seen = this.#nonRepeatingLineages.get(event.blockId) ?? new Set();
        if (seen.has(event.lineage)) { trace.kind = 'cancelled'; return; }
      }
      this.#checkCapacity(1);
      const at = integer(event.at+DELAY_TICKS,'delayed tick',0,Number.MAX_SAFE_INTEGER);
      const delayed = this.#event({...event,at,cause:event.sequence,deferred:true});
      if (kind === 'delay') this.#pendingDelays.set(event.blockId,delayed.sequence);
      else {
        const seen = this.#nonRepeatingLineages.get(event.blockId) ?? new Set();
        seen.add(event.lineage); this.#nonRepeatingLineages.set(event.blockId,seen);
      }
      this.#queue.push(delayed);
      trace.kind = 'delay'; return;
    }
    if (event.deferred && kind === 'delay') {
      if (this.#pendingDelays.get(event.blockId) !== event.sequence) { trace.kind = 'cancelled'; return; }
      this.#pendingDelays.delete(event.blockId);
    }
    const incoming = (this.#incoming.get(event.blockId) ?? []).map(id => this.state(id).active);
    let next = event.active;
    if (kind === 'and') next = next && incoming.every(Boolean);
    if (kind === 'or') next = next || incoming.some(Boolean);
    if (kind === 'not') next = !next;
    if (kind === 'flip-flop') next = next ? !before.active : before.active;
    let nextRandomState = this.#randomState;
    if (kind === 'random') {
      // A fixed seed makes scenarios replayable while retaining the native 50% split.
      nextRandomState = (Math.imul(1664525,this.#randomState)+1013904223) >>> 0;
      next = nextRandomState > 0x7fffffff;
    }
    if (next === before.active) { this.#randomState = nextRandomState; return; }
    const outgoing = (this.#outgoing.get(event.blockId) ?? []).filter(edge => blockBehavior(this.#blocks.get(edge.targetId).type).kind !== 'display');
    // Native replacement eligibility is determined from the incoming signal
    // (inverted for NOT) before the collection manager computes the final state.
    const replace = (event.active !== before.active || kind === 'not') && (kind === 'not' ? !event.active : event.active);
    /** @type {DisplayWrite[]} */ const writes = [];
    const displayLinks = replace ? this.#displayLinks.get(event.blockId) ?? [] : [];
    // Reserve only the unaffected text first, then validate every prepared result.
    // This bounds transaction memory without rejecting a valid final aggregate
    // merely because an expanding target appears before a shrinking target.
    let nextTextCharacters = displayLinks.reduce((total,link) => total-(this.state(link.targetId).text?.length ?? 0),this.#textCharacters);
    let nextVariables = this.#displayVariables;
    for (const link of displayLinks) {
      const oldText = this.state(link.targetId).text;
      const result = applyDisplayOperation(this.state(link.sourceId).text,oldText,this.#displayBudgets,nextVariables);
      nextVariables = result.variables;
      nextTextCharacters += result.text.length;
      requireCondition(nextTextCharacters <= this.#maxTextCharacters,'E_LIMIT','Display fan-out exceeds the aggregate runtime-text budget.');
      writes.push({blockId:link.targetId,sourceId:link.sourceId,edgeId:link.edgeId,before:oldText,after:result.text,operation:result.operation});
      if (result.diagnostic) trace.diagnostics.push(result.diagnostic);
    }
    const needsReset = kind === 'button' && next;
    const resetAt = needsReset ? integer(event.at+DELAY_TICKS,'button reset tick',0,Number.MAX_SAFE_INTEGER) : null;
    this.#checkCapacity(outgoing.length+(needsReset ? 1 : 0));
    const reset = needsReset
      ? this.#event({...event,at:resetAt,kind:'reset',active:false,sourceId:event.blockId,edgeId:null,cause:event.sequence,deferred:false}) : null;
    const generated = outgoing.map(edge => this.#event({at:event.at,kind:'signal',blockId:edge.targetId,active:next,text:null,
      sourceId:event.blockId,edgeId:edge.id,cause:event.sequence,deferred:false,lineage:event.lineage}));
    // No validation or unsupported-operation failure is possible after this point.
    this.#textCharacters = nextTextCharacters;
    this.#displayVariables = nextVariables;
    this.#randomState = nextRandomState;
    this.#runtime.setActive(event.blockId,next);
    for (const write of writes) this.#runtime.setText(write.blockId,write.after);
    for (const child of generated) this.#queue.push(child);
    if (reset) { this.#buttonResets.set(event.blockId,reset.sequence); this.#queue.push(reset); }
    trace.writes = writes;
  }

  /** @returns {void} @throws {LogicError} For blocked or faulted sessions. */
  #assertExecutable() {
    requireCondition(this.#analysis.canSimulate,'E_UNSUPPORTED','Circuit preflight failed. Inspect simulation diagnostics.');
    requireCondition(this.#fault === null,'E_STATE','Simulation is faulted. Reset before sending more events.');
  }
  /** @param {number} extra Proposed additions. @returns {void} @throws {LogicError} Resource exhaustion. */
  #checkCapacity(extra) {
    requireCondition(this.pending+extra <= this.#maxPending,'E_QUEUE_LIMIT','Pending-event budget exceeded; event mutations were not committed.');
    // maxEvents + maxPending bounds every reachable sequence far below 2^53.
  }
  /** @param {Omit<SimulationEvent,'sequence'>} payload Validated payload. @returns {SimulationEvent} Internal event. */
  #event(payload) {
    const sequence = this.#nextSequence++;
    return {...payload,sequence,lineage:payload.lineage || sequence};
  }
  /** @param {TraceEntry} entry Committed causal record. @returns {void} */
  #record(entry) {
    const size = JSON.stringify(entry).length;
    if (size > this.#traceCharacterBudget) { this.#droppedTrace++; return; }
    while (this.#trace.length >= this.#traceLimit || this.#traceCharacters+size > this.#traceCharacterBudget) {
      this.#trace.shift(); this.#traceCharacters -= this.#traceSizes.shift(); this.#droppedTrace++;
    }
    this.#trace.push(entry); this.#traceSizes.push(size); this.#traceCharacters += size;
  }
}

/** Convert a thrown error into the stable, JSON-safe simulation fault contract. */
export function normalizeSimulationFault(error,event) {
  return {code:error.code ?? 'E_SIMULATION',message:error.message,event};
}
