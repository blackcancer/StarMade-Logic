/**
 * @fileoverview SMBpl Writer
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { SmbplFile } from './SmbplParser.js';
/**
 * Writes Smbpl to the StarMade binary representation.
 *
 * @param file - Input value for the writeSmbpl operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeSmbpl(file: SmbplFile): Buffer;
