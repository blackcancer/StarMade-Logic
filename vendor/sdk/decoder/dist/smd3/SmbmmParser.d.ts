/**
 * @fileoverview SMBmm Parser
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * SmbmmParser — parser for .smbmm files (blueprint mod mappings).
 *
 * Format: empty file for vanilla blueprints. Non-empty game files contain modName~blockName~shortId text, optionally
 * zlib-compressed in older files. The earlier SDK integer-pair layout requires
 * explicit compatibility mode; opaque preservation is also explicitly selected.
 *
 * Java source: BlueprintEntry.writeModMappings() / ModMappings
 */
import { type NamespacedBlockMapping } from './BlueprintModMappings.js';
import { type FormatLimits } from '../core/FormatLimits.js';
/** Actual namespace text and explicit compatibility/opaque payload categories. */
export type SmbmmFormat = 'empty' | 'text' | 'zlibText' | 'int32Pairs' | 'unknown';
/** Explicit compatibility/recovery choices; current game text is the strict default. */
export interface SmbmmParseOptions extends FormatLimits {
    legacyInt32Pairs?: boolean;
    mode?: 'strict' | 'preserve';
}
/**
 * Describes the ModMapping data shape used by StarMade blueprint and segment file parsing.
 */
export interface ModMapping {
    from: number;
    to: number;
}
/**
 * Describes the SmbmmFile data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmbmmFile {
    /** File size */
    size: number;
    /** True when the file is empty (blueprint vanilla) */
    isEmpty: boolean;
    /** Parsed mapping format. */
    format?: SmbmmFormat;
    /** High-level old→new block ID mappings when the payload is parseable. */
    mappings?: ModMapping[];
    /** Actual game-format namespace records, separate from the older SDK's invented integer pairs. */
    namespacedMappings?: NamespacedBlockMapping[];
    /** @deprecated raw fallback bytes for unknown payloads. Prefer mappings. */
    raw: Uint8Array;
}
/**
 * Parses Smbmm for StarMade blueprint and segment file parsing.
 *
 * @param data - Input value for the parseSmbmm operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSmbmm(data: Buffer | Uint8Array, options?: SmbmmParseOptions): SmbmmFile;
