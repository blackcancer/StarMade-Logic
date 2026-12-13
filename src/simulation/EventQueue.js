/**
 * @fileoverview Stable binary min-heap for time/sequence ordered simulator events.
 * @module EventQueue
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
/**
 * @typedef {object} SimulationEvent
 * @property {number} sequence Unique event identity within a reset session.
 * @property {number} at Ideal simulation time in integer server ticks.
 * @property {'signal'|'text'|'reset'|'collection'} kind Event kind.
 * @property {string} blockId Destination block identity.
 * @property {boolean} active Signal payload (unused by text events).
 * @property {string|null} text Raw text payload (unused by signal events).
 * @property {string|null} sourceId Sending block, or null for testbench input.
 * @property {string|null} edgeId Native connection identity, if any.
 * @property {number|null} cause Parent event identity.
 * @property {boolean} deferred True after the delay block's waiting phase.
 * @property {number} lineage Root input identity, retained across propagated and delayed events.
 */

/** Stable O(log n) event queue; events are owned by the simulator. */
export class EventQueue {
  /** @type {SimulationEvent[]} */ #heap = [];
  /** @returns {number} Pending event count. */
  get size() { return this.#heap.length; }
  /** @returns {SimulationEvent|undefined} Next event without removing it. */
  peek() { return this.#heap[0]; }
  /** @returns {SimulationEvent[]} Detached events in exact dispatch order. */
  snapshot() { return structuredClone([...this.#heap].sort((a,b) => a.at-b.at || a.sequence-b.sequence)); }
  /**
   * @param {SimulationEvent} event Fully validated internal event.
   * @returns {void}
   */
  push(event) {
    const heap = this.#heap; heap.push(event); let index = heap.length-1;
    while (index > 0) {
      const parent = Math.floor((index-1)/2);
      if (!before(heap[index],heap[parent])) break;
      [heap[index],heap[parent]] = [heap[parent],heap[index]]; index = parent;
    }
  }
  /** @returns {SimulationEvent|undefined} Remove and return the earliest event. */
  pop() {
    const heap = this.#heap; const first = heap[0]; const last = heap.pop();
    if (heap.length === 0) return first;
    heap[0] = last; let index = 0;
    while (true) {
      const left = 2*index+1; const right = left+1; let smallest = index;
      if (left < heap.length && before(heap[left],heap[smallest])) smallest = left;
      if (right < heap.length && before(heap[right],heap[smallest])) smallest = right;
      if (smallest === index) break;
      [heap[index],heap[smallest]] = [heap[smallest],heap[index]]; index = smallest;
    }
    return first;
  }
}
/**
 * @param {SimulationEvent} left Candidate event.
 * @param {SimulationEvent} right Other event.
 * @returns {boolean} Whether left precedes right.
 */
function before(left,right) { return left.at < right.at || (left.at === right.at && left.sequence < right.sequence); }
