/**
 * @fileoverview
 * Versioned .smlogic.json persistence with strict schema validation.
 * Packed native long keys and binary codecs intentionally never enter this file.
 * Unknown schema fields are rejected, not erased during an apparent successful save.
 *
 * @module ProjectFile
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';
import { LogicError, requireCondition } from '../core/LogicError.js';
import { MAX_PROJECT_BYTES } from '../core/validation.js';

/**
 * Parse project JSON atomically.
 * @param {string} input UTF-8-decoded JSON source.
 * @returns {LogicDocument} Validated immutable document.
 * @throws {LogicError} For malformed JSON, unsupported schema or resource overflow.
 */
export function readProject(input) {
  requireCondition(typeof input === 'string', 'E_FORMAT', 'Project input must be a string.');
  requireCondition(new TextEncoder().encode(input).length <= MAX_PROJECT_BYTES, 'E_LIMIT', 'Project exceeds the 64 MiB budget.');
  let parsed;
  try { parsed = JSON.parse(input.replace(/^\uFEFF/, '')); }
  catch { throw new LogicError('E_FORMAT', 'Project is not valid JSON.'); }
  return new LogicDocument(parsed);
}

/**
 * Serialize authoring state only; transient runtime/render state is never accepted.
 * @param {LogicDocument} document Persisted authoring snapshot.
 * @returns {string} Pretty-printed project JSON ending in a newline.
 * @throws {LogicError} For invalid input or resource overflow.
 */
export function writeProject(document) {
  requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'Only a LogicDocument can be saved.');
  const result = `${JSON.stringify(document.readOnly(), null, 2)}\n`;
  requireCondition(new TextEncoder().encode(result).length <= MAX_PROJECT_BYTES, 'E_LIMIT', 'Serialized project exceeds the 64 MiB budget.');
  return result;
}
