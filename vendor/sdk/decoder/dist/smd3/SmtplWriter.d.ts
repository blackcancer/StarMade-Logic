/**
 * @fileoverview SMtpl Writer
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import { BlueprintTemplate } from './SmtplParser.js';
import type { SmtplFileInput } from './SmtplParser.js';
/**
 * Writes Smtpl to the StarMade binary representation.
 *
 * @param fileInput - Input value for the writeSmtpl operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeSmtpl(fileInput: BlueprintTemplate | SmtplFileInput): Buffer;
