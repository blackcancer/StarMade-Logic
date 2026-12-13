/**
 * @fileoverview Serializable worker protocol around an isolated simulation session.
 * Each message processes at most 128 events. Epochs belong to the host and prevent
 * stale worker results from being applied after the authoring topology changes.
 * @module SimulationSession
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';
import { LogicSimulator } from './LogicSimulator.js';
import { integer,record } from '../core/validation.js';
import { requireCondition } from '../core/LogicError.js';

/**
 * @typedef {object} SessionCommand
 * @property {'load'|'reset'|'send'|'text'|'step'|'next'|'batch'|'breakpoints'|'snapshot'|'trace'} op Operation.
 * @property {import('../model/LogicDocument.js').LogicSnapshot} [project] Load payload.
 * @property {string} [blockId] Target identity.
 * @property {boolean} [active] Signal value.
 * @property {string|null} [text] Raw text value.
 * @property {string[]} [ids] Breakpoint identities.
 * @property {number} [at] Optional ideal stimulus time.
 * @property {number} [epoch] Client document/session epoch.
 * @property {number} [requestId] Client request identity.
 * @property {boolean} [respectBreakpoints] Stop automatic next before a breakpoint.
 * @property {boolean} [railPreview] Enable explicit untimed rail-contact stepping.
 */

/** One message-driven worker runtime. No caller can access its mutable internals. */
export class SimulationSession {
  /** @type {LogicSimulator|null} */ #simulator = null;
  /**
   * @param {SessionCommand} command JSON-safe worker command.
   * @returns {{snapshot:import('./LogicSimulator.js').SimulationSnapshot,progress:import('./LogicSimulator.js').AdvanceResult|null,trace?:import('./LogicSimulator.js').TraceEntry[]}} Detached response payload.
   * @throws {Error} Invalid command or execution state.
   */
  handle(command) {
    record(command,['op','project','blockId','active','text','ids','at','epoch','requestId','railPreview','respectBreakpoints'],'session command');
    if (command.respectBreakpoints !== undefined) requireCondition(typeof command.respectBreakpoints === 'boolean','E_FORMAT','respectBreakpoints must be boolean.');
    if (command.epoch !== undefined) integer(command.epoch,'epoch',0,Number.MAX_SAFE_INTEGER);
    if (command.requestId !== undefined) integer(command.requestId,'requestId',0,Number.MAX_SAFE_INTEGER);
    /** @type {import('./LogicSimulator.js').AdvanceResult|null} */ let progress = null;
    if (command.op === 'load') this.#simulator = new LogicSimulator(new LogicDocument(command.project),{railPreview:command.railPreview===true});
    else {
      requireCondition(this.#simulator !== null,'E_STATE','Load a project before executing simulation commands.');
      switch (command.op) {
        case 'reset': this.#simulator.reset(); break;
        case 'send': this.#simulator.send(command.blockId,command.active,command.at); break;
        case 'text': this.#simulator.setText(command.blockId,command.text,command.at); break;
        case 'step': this.#simulator.step(); break;
        case 'next':
          if(this.#simulator.pending===0 && this.#simulator.snapshot(0).railPreview)this.#simulator.enterRail();
          if (command.respectBreakpoints === true) progress = this.#simulator.advance({maxEvents:1});
          else this.#simulator.step();
          break;
        case 'batch': progress = this.#simulator.advance({maxEvents:128}); break;
        case 'breakpoints': this.#simulator.setBreakpoints(command.ids); break;
        case 'snapshot': case 'trace': break;
        default: requireCondition(false,'E_FORMAT',`Unknown simulation operation: ${command.op}.`);
      }
    }
    return {snapshot:this.#simulator.snapshot(),progress,...(command.op === 'trace' ? {trace:this.#simulator.trace()} : {})};
  }
}
