/**
 * @fileoverview
 * Detached run-state storage used by the bounded event simulator.
 * This module stores state only: it does NOT evaluate gates, propagate signals,
 * interpret Display commands or claim game timing parity.
 * Persisted initial text and activation cannot be mutated through this API.
 *
 * @module RuntimeState
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';
import { LogicDocument } from './LogicDocument.js';
import { requireCondition } from '../core/LogicError.js';
import { positionKey, text } from '../core/validation.js';

/** Mutable state storage for one explicitly reset simulation/scenario session. */
export class RuntimeState {
  /** @type {Map<string,{active:boolean,text:string|null}>} */ #states = new Map();
  /**
   * @param {LogicDocument} document Authoring snapshot used as the initial state.
   */
  constructor(document) { this.reset(document); }

  /**
   * Discard all transient state and restore a document's initial values.
   * @param {LogicDocument} document Authoring snapshot.
   * @returns {void}
   * @throws {import('../core/LogicError.js').LogicError} For invalid input.
   */
  reset(document) {
    requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'RuntimeState requires a LogicDocument.');
    const snapshot = document.readOnly();
    const texts = new Map(snapshot.texts.map(entry => [positionKey(entry.position), entry.initial]));
    this.#states = new Map(snapshot.blocks.map(block => [block.id, {active:block.active, text:texts.get(positionKey(block.position)) ?? null}]));
  }

  /**
   * @param {string} id Stable block identity.
   * @returns {{active:boolean,text:string|null}} Detached current-state record.
   * @throws {import('../core/LogicError.js').LogicError} For an unknown identity.
   */
  get(id) {
    requireCondition(this.#states.has(id), 'E_NOT_FOUND', `No run-state for ${id}.`);
    return {...this.#states.get(id)};
  }

  /**
   * Apply an activation result supplied by a simulator or explicit test scenario.
   * @param {string} id Stable block identity.
   * @param {boolean} active Current activation state.
   * @returns {void}
   * @throws {import('../core/LogicError.js').LogicError} For invalid state or missing block.
   */
  setActive(id, active) {
    const state = this.get(id);
    requireCondition(typeof active === 'boolean', 'E_FORMAT', 'Runtime activation must be boolean.');
    this.#states.set(id, {...state, active});
  }

  /**
   * Store current text without changing persisted initial text.
   * @param {string} id Stable block identity.
   * @param {string|null} current Current raw text, not HTML or rendered text.
   * @returns {void}
   * @throws {import('../core/LogicError.js').LogicError} For invalid state or missing block.
   */
  setText(id, current) {
    const state = this.get(id);
    if (current !== null) text(current, 'runtime text');
    this.#states.set(id, {...state, text:current});
  }
}
