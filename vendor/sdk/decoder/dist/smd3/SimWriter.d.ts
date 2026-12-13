/** @fileoverview Strict simulation writer retaining the source envelope and all unedited metadata. */
import type { TagReadOptions } from '../core/TagParser.js';
import { type SimFile } from './SimParser.js';
/**
 * Writes a parsed DTO or explicit immutable simulation snapshot; bare DTOs use their semantic fields.
 * Parsed DTO edits and its live simulation accessor share one state, so nested edits are never ignored.
 * An optional explicit output budget validates the entire result, including the original envelope.
 */
export declare function writeSim(file: SimFile, options?: TagReadOptions): Buffer;
