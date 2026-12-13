/**
 * @fileoverview SmbmmWriter
 *
 * Encoder for .smbmm files (blueprint mod mappings).
 * For vanilla blueprints: empty buffer.
 * For modded blueprints: write high-level mappings when available, otherwise
 * preserve raw bytes from parse.
 *
 * Java source: BlueprintEntry.writeModMappings()
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import type { SmbmmFile } from './SmbmmParser.js';
import { type FormatLimits } from '../core/FormatLimits.js';
/**
 * Encodes a .smbmm file.
 * Vanilla blueprints (isEmpty=true) produce an empty buffer.
 * Modded blueprints prefer typed old→new mappings and preserve raw bytes as
 * fallback for unknown payloads.
 */
export declare function writeSmbmm(file: SmbmmFile, options?: FormatLimits): Buffer;
/** Convenience: produces an empty .smbmm (vanilla blueprint). */
export declare function emptyModMappings(): Buffer;
