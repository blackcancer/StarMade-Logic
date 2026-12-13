/**
 * @fileoverview
 * Typed failures for StarMade-Logic's offline document and adapter boundaries.
 * No game engine, renderer or file-system dependency is introduced here.
 *
 * @module LogicError
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';

/** A recoverable domain failure with a stable machine-readable code. */
export class LogicError extends Error {
  /**
   * @param {string} code Stable error identifier (E_FORMAT, E_RANGE, E_CONFLICT, ...).
   * @param {string} message Human-readable English explanation.
   * @param {object} [details={}] Structured diagnostic context.
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'LogicError';
    this.code = code;
    this.details = structuredClone(details);
  }
}

/**
 * Reject an invalid operation without mutating the document.
 * @param {unknown} condition Condition that must be truthy.
 * @param {string} code Stable failure identifier.
 * @param {string} message Failure explanation.
 * @returns {asserts condition}
 * @throws {LogicError} When the condition is false.
 */
export function requireCondition(condition, code, message) {
  if (!condition) throw new LogicError(code, message);
}
