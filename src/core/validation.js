/**
 * @fileoverview
 * Browser-safe validation and coordinate utilities for the shared circuit model.
 * Coordinates remain unpacked here: native long-key encoding belongs exclusively
 * to the Decoder adapter. Signed 16-bit limits prevent native key aliasing.
 *
 * @module validation
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';
import { requireCondition } from './LogicError.js';

/** @typedef {{x:number,y:number,z:number}} Position */
/** @type {number} Maximum number of blocks in an authoring document. */
export const MAX_BLOCKS = 100_000;
/** @type {number} Maximum number of directed connections. */
export const MAX_LINKS = 500_000;
/** @type {number} Maximum project JSON size, measured as UTF-8 bytes. */
export const MAX_PROJECT_BYTES = 64 * 1024 * 1024;

/**
 * Validate an inclusive integer range.
 * @param {unknown} value Candidate value.
 * @param {string} name Field label.
 * @param {number} min Inclusive minimum.
 * @param {number} max Inclusive maximum.
 * @returns {number} Validated integer.
 * @throws {import('./LogicError.js').LogicError} For fractions, NaN, infinity or overflow.
 */
export function integer(value, name, min, max) {
  requireCondition(typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max,
    'E_RANGE', `${name} must be an integer in [${min}, ${max}].`);
  return value;
}

/**
 * Validate a bounded string without coercion.
 * @param {unknown} value Candidate value.
 * @param {string} name Field label.
 * @param {number} [max=65535] Maximum UTF-16 code units (not a native MUTF-8 limit).
 * @returns {string} Original string.
 * @throws {import('./LogicError.js').LogicError} When invalid.
 */
export function text(value, name, max = 65535) {
  requireCondition(typeof value === 'string' && value.length <= max, 'E_FORMAT', `${name} must be a string of at most ${max} code units.`);
  return value;
}

/**
 * Validate a plain record and reject unknown keys to prevent silent project loss.
 * @param {unknown} value Record to inspect.
 * @param {string[]} keys Permitted own enumerable keys.
 * @param {string} name Field label.
 * @returns {void}
 * @throws {import('./LogicError.js').LogicError} For non-records or unknown fields.
 */
export function record(value, keys, name) {
  requireCondition(value !== null && typeof value === 'object' && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null),
  'E_FORMAT', `${name} must be a plain object.`);
  for (const key of Object.keys(value)) {
    requireCondition(keys.includes(key), 'E_FORMAT', `Unsupported field ${name}.${key}.`);
  }
}

/**
 * Validate a native-representable position.
 * @param {Position} value Coordinates.
 * @param {string} [name='position'] Field label.
 * @returns {Position} Original validated position.
 * @throws {import('./LogicError.js').LogicError} When invalid.
 */
export function position(value, name = 'position') {
  record(value, ['x', 'y', 'z'], name);
  for (const axis of ['x', 'y', 'z']) integer(value[axis], `${name}.${axis}`, -32768, 32767);
  return value;
}

/**
 * Build an unambiguous in-memory coordinate key; this is not a native packed key.
 * @param {Position} point Unpacked coordinates.
 * @returns {string} Coordinate key.
 */
export function positionKey(point) { return `${point.x},${point.y},${point.z}`; }

/**
 * Validate a finite 2D authoring position.
 * @param {{x:number,y:number}} point Screen-independent diagram coordinates.
 * @returns {void}
 * @throws {import('./LogicError.js').LogicError} When either coordinate is invalid.
 */
export function layout(point) {
  record(point, ['x', 'y'], 'layout');
  for (const axis of ['x', 'y']) requireCondition(Number.isFinite(point[axis]) && Math.abs(point[axis]) <= 1e7,
    'E_RANGE', 'Diagram coordinates must be finite and within +/-10000000.');
}

/**
 * Validate an array and its resource budget.
 * @param {unknown} value Candidate array.
 * @param {string} name Field label.
 * @param {number} max Maximum number of entries.
 * @returns {void}
 * @throws {import('./LogicError.js').LogicError} When invalid or over budget.
 */
export function array(value, name, max) {
  requireCondition(Array.isArray(value) && value.length <= max, 'E_LIMIT', `${name} must be an array with at most ${max} entries.`);
}

/**
 * Measure the byte length used by Java DataOutput.writeUTF.
 * @param {string} value Source text, including possible isolated UTF-16 surrogates.
 * @returns {number} Modified UTF-8 payload size, excluding the 2-byte length.
 * @remarks This checks representability only; Decoder owns binary serialization.
 */
export function modifiedUtfLength(value) {
  let size = 0;
  for (let i = 0; i < value.length; i++) {
    const unit = value.charCodeAt(i);
    size += unit === 0 ? 2 : unit <= 0x7f ? 1 : unit <= 0x7ff ? 2 : 3;
  }
  return size;
}
