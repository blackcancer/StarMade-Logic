/**
 * @fileoverview SMBph Writer
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import { BlueprintHeader } from './SmentParser.js';
import type { BlueprintHeaderInput } from './SmentParser.js';
/**
 * Writes Smbph to the StarMade binary representation.
 *
 * @param headerInput - Input value for the writeSmbph operation.
 * @param gameVersion - Input value for the writeSmbph operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeSmbph(headerInput: BlueprintHeader | BlueprintHeaderInput, gameVersion?: string): Buffer;
