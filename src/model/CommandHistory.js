/**
 * @fileoverview
 * Atomic undo/redo transactions over immutable LogicDocument snapshots.
 * Dirty state compares content with an explicit savepoint, not a revision count.
 * Failed transactions leave both stacks and the current document untouched.
 *
 * @module CommandHistory
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';
import { LogicDocument } from './LogicDocument.js';
import { integer, text } from '../core/validation.js';
import { requireCondition } from '../core/LogicError.js';

/** Bounded command history for a single authoring session. */
export class CommandHistory {
  /** @type {LogicDocument} */ #document;
  /** @type {{label:string,before:LogicDocument,after:LogicDocument}[]} */ #past = [];
  /** @type {{label:string,before:LogicDocument,after:LogicDocument}[]} */ #future = [];
  /** @type {LogicDocument} */ #savepoint;
  /** @type {string} */ #saved;
  /** @type {number} */ #limit;

  /**
   * @param {LogicDocument} document Starting document.
   * @param {number} [limit=100] Maximum undoable transactions.
   * @throws {import('../core/LogicError.js').LogicError} For an invalid initial document or limit.
   */
  constructor(document, limit = 100) {
    requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'History requires a LogicDocument.');
    this.#limit = integer(limit, 'history limit', 1, 1000);
    this.#document = document;
    this.#savepoint = document;
    this.#saved = fingerprint(document);
    this.#checked=document;this.#dirty=false;
  }

  /** @returns {LogicDocument} Immutable current document. */
  get document() { return this.#document; }
  /** @returns {LogicDocument} Last confirmed save or initial immutable document. */
  get savepoint() { return this.#savepoint; }
  /** @returns {boolean} Whether current content differs from the savepoint. */
  get dirty() {
    if(this.#checked!==this.#document){
      this.#dirty=fingerprint(this.#document)!==this.#saved;
      this.#checked=this.#document;
    }
    return this.#dirty;
  }
  #checked;
  #dirty=false;
  /** @returns {boolean} Whether an undo is available. */
  get canUndo() { return this.#past.length > 0; }
  /** @returns {boolean} Whether a redo is available. */
  get canRedo() { return this.#future.length > 0; }
  /** @returns {string|null} Description of the next undoable command. */
  get undoLabel() { return this.#past.at(-1)?.label ?? null; }

  /**
   * Execute a whole transaction, committing only after its result is validated.
   * @param {string} label Command description.
   * @param {(document:LogicDocument)=>LogicDocument} transform Pure document transformation.
   * @returns {LogicDocument} Committed document.
   * @throws {Error} Propagates transaction failures without changing history.
   */
  execute(label, transform) {
    text(label, 'command label', 512);
    requireCondition(typeof transform === 'function', 'E_FORMAT', 'A transaction must be a function.');
    const next = transform(this.#document);
    requireCondition(next instanceof LogicDocument, 'E_FORMAT', 'A transaction must return a LogicDocument.');
    if (fingerprint(next) === fingerprint(this.#document)) return this.#document;
    this.#past.push({label, before: this.#document, after: next});
    if (this.#past.length > this.#limit) this.#past.shift();
    this.#future = [];
    this.#document = next;
    return next;
  }

  /** @returns {LogicDocument} Previous document, or current document when the stack is empty. */
  undo() {
    const command = this.#past.pop();
    if (command) { this.#future.push(command); this.#document = command.before; }
    return this.#document;
  }

  /** @returns {LogicDocument} Next document, or current document when the stack is empty. */
  redo() {
    const command = this.#future.pop();
    if (command) { this.#past.push(command); this.#document = command.after; }
    return this.#document;
  }

  /**
   * Mark a successfully persisted snapshot as the savepoint.
   * @param {LogicDocument} [document=this.document] Actual snapshot that was persisted.
   * @returns {void}
   * @remarks Passing the saved snapshot avoids marking later concurrent edits as saved.
   */
  markSaved(document = this.#document) {
    requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'Savepoint requires a LogicDocument.');
    this.#savepoint = document;
    this.#saved = fingerprint(document);
    this.#checked=document;this.#dirty=false;
  }
}

/**
 * @param {LogicDocument} document Immutable authoring document.
 * @returns {string} Stable content identity for this schema's ordered records.
 * @remarks This is not a cryptographic digest and is not used for trust decisions.
 */
function fingerprint(document) { return JSON.stringify(document.readOnly()); }
