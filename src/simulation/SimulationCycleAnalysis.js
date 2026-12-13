/**
 * @fileoverview Bounded, incremental periodicity analysis of the source-derived
 * deterministic simulator. A repeat proves a model cycle for the current initial
 * circuit and rail-contact preview only; external inputs invalidate that proof.
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';
import { LogicSimulator } from './LogicSimulator.js';
import { requireCondition } from '../core/LogicError.js';
import { integer,record } from '../core/validation.js';

/**
 * @typedef {object} CycleReport
 * @property {'running'|'cycle'|'stable'|'blocked'|'fault'|'limit'} status Result.
 * @property {number} steps Events examined.
 * @property {number|null} transientSteps Events before the repeating interval.
 * @property {number|null} periodSteps Events in one exact model cycle.
 * @property {number|null} periodTicks Tick period; null for untimed rail contacts.
 * @property {'server-tick'|'rail-contact'} timeUnit Qualification of elapsed time.
 * @property {string} reason Human-readable result qualification.
 */
export class SimulationCycleAnalysis {
  #simulator; #seen = new Map(); #characters = 0; #maxSteps; #maxCharacters; #stimuli = [];
  /** @type {CycleReport} */ #report;
  /**
   * @param {LogicDocument} document Immutable initial project.
   * @param {{railPreview?:boolean,maxSteps?:number,maxCharacters?:number,stimuli?:Array<{blockId:string,active?:boolean,text?:string|null,at?:number,afterStep?:number}>}} [options={}] Analysis budgets.
   */
  constructor(document,options = {}) {
    record(options,['railPreview','maxSteps','maxCharacters','stimuli'],'cycle analysis options');
    this.#maxSteps = integer(options.maxSteps ?? 4096,'cycle maxSteps',1,100000);
    this.#maxCharacters = integer(options.maxCharacters ?? 8000000,'cycle maxCharacters',1,32000000);
    this.#simulator = new LogicSimulator(document,{railPreview:options.railPreview === true});
    const stimuli = options.stimuli ?? [];
    requireCondition(Array.isArray(stimuli) && stimuli.length <= 128,'E_LIMIT','Cycle analysis accepts at most 128 explicit inputs.');
    for (const input of stimuli) {
      record(input,['blockId','active','text','at','afterStep'],'cycle input');
      if (Object.hasOwn(input,'afterStep')) {
        integer(input.afterStep,'input dispatch boundary',0,100000);
        requireCondition(!Object.hasOwn(input,'at'),'E_FORMAT','Choose an exact dispatch boundary or a tick, not both.');
        this.#stimuli.push({...input});
      } else if (Object.hasOwn(input,'text')) this.#simulator.setText(input.blockId,input.text,input.at);
      else this.#simulator.send(input.blockId,input.active,input.at);
    }
    this.#stimuli.sort((a,b)=>a.afterStep-b.afterStep);
    this.#report = {status:'running',steps:0,transientSteps:null,periodSteps:null,periodTicks:null,
      timeUnit:this.#simulator.snapshot(0).railPreview ? 'rail-contact' : 'server-tick',reason:'Analyzing the initial circuit; no external input assumed.'};
    this.#observe();
  }
  /** @returns {CycleReport} Detached bounded-analysis status. */
  report() { return {...this.#report}; }
  /** @returns {import('./LogicSimulator.js').SimulationSnapshot} Detached current state, including retained trace. */
  snapshot() { return this.#simulator.snapshot(); }
  /** @param {(snapshot:import('./LogicSimulator.js').SimulationSnapshot)=>void} [onStep] Optional recording sink. @returns {CycleReport} Execute at most 128 events, yielding to the worker host. */
  advance(onStep) {
    for (let count=0;count<128 && this.#report.status === 'running';count++) {
      if (this.#stimuli.length && this.#stimuli[0].afterStep <= this.#simulator.processed) this.#simulator.intervene(this.#stimuli.shift());
      else {
        if (this.#simulator.pending === 0) this.#simulator.enterRail();
        this.#simulator.step();
      }
      this.#report.steps = this.#simulator.processed;
      this.#observe();
      onStep?.(this.snapshot());
    }
    return this.report();
  }
  /** Stop on terminal states, a proven repeat, or the first exhausted budget. */
  #observe() {
    const status = this.#simulator.status;
    if (status === 'blocked' || status === 'fault') {
      this.#report.status = status; this.#report.reason = 'Circuit diagnostics prevent a periodicity proof.'; return;
    }
    if (this.#simulator.pending === 0 && this.#report.timeUnit !== 'rail-contact' && !(this.#stimuli.length && this.#stimuli[0].afterStep <= this.#simulator.processed)) {
      this.#report.status = 'stable'; this.#report.reason = this.#stimuli.length ? 'No event can reach the scheduled input dispatch boundary. Waiting for an external input.' : 'No pending event. Waiting for an external input; initial gate values are not auto-settled.'; return;
    }
    const signature = this.#simulator.cycleSignature()+JSON.stringify(this.#stimuli.map(input=>({...input,afterStep:input.afterStep-this.#simulator.processed})));
    const previous = this.#seen.get(signature);
    if (previous) {
      this.#report.status = 'cycle'; this.#report.transientSteps = previous.step;
      this.#report.periodSteps = this.#report.steps-previous.step;
      this.#report.periodTicks = this.#report.timeUnit === 'rail-contact' ? null : this.#simulator.time-previous.time;
      this.#report.reason = 'Exact deterministic model cycle; a new external input invalidates this result.'; return;
    }
    if (this.#report.steps >= this.#maxSteps || this.#characters+signature.length > this.#maxCharacters) {
      this.#report.status = 'limit'; this.#report.reason = 'Analysis budget reached without a proven cycle. Playback remains available.'; return;
    }
    this.#seen.set(signature,{step:this.#report.steps,time:this.#simulator.time}); this.#characters += signature.length;
  }
}
