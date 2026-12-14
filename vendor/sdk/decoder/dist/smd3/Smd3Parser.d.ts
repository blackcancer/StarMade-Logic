import type { DecodeDiagnostic } from '../core/DecodeError.js';
import type { IcoSideNormals } from './IcoGeometry.js';
/** Number of cells in the 16 x 16 x 16 region table. */
export declare const HEADER_SLOT_COUNT = 4096;
/** Four header bytes followed by 4,096 four-byte entries. */
export declare const HEADER_SIZE: number;
/** Fixed storage sector size in bytes. */
export declare const SEGMENT_SECTOR: number;
/** Stored sector offsets are one-based. */
export declare const OFFSET_SHIFT = 1;
/** Dense block array: zlib before v7, raw LZ4 in v7. */
export declare const DATA_AVAILABLE = 1;
/** Explicitly empty segment. */
export declare const DATA_EMPTY = 2;
/** Uniform raw block value. */
export declare const DATA_SINGLE = 3;
/** Palette with packed indices. */
export declare const DATA_BITMAP = 4;
/** Uniform value restricted by the game's three side planes. */
export declare const DATA_SINGLE_SIDE_EDGE = 5;
/** Segment width in blocks for this SMD3 implementation. */
export declare const CHUNK_DIM = 32;
/** Number of block positions per segment. */
export declare const BLOCK_COUNT: number;
/** First version using 32-bit block values. */
export declare const VERSION_4BYTE = 7;
/** Decoded block fields; absent extra is equivalent to zero. */
export interface BlockData {
    /** Block identifier: 0 is air, 0..8191 in v7. */
    type: number;
    /** Canonical health byte, 0..127. Dense v2 health saturates at 127. */
    hp: number;
    /** Canonical orientation, 0..31. Supply v2Styles for historical shape migration. */
    orientation: number;
    /** Canonical activation bit, inverted from storage for dense v2. */
    active: boolean;
    /** Reserved bits 26..31, preserved even when their meaning is unknown. */
    extra?: number;
}
/** Segment position is in entity block coordinates, not segment indices. */
export interface SegmentData {
    x: number;
    y: number;
    z: number;
    lastChanged: bigint;
    version: number;
    blocks: BlockData[];
    /** Derived statistic; writers always recompute content instead of trusting it. */
    blockCount: number;
}
/** Parsed region with explicit completeness information. */
export interface Smd3File {
    headerVersion: number;
    segments: SegmentData[];
    usedSlots: number;
    /** False means at least one record was omitted in explicit recovery mode. */
    complete?: boolean;
    diagnostics?: DecodeDiagnostic[];
}
/** Per-operation budgets; zero budgets are allowed and reject non-empty input. */
export interface Smd3ParseOptions {
    mode?: 'strict' | 'recover';
    maxInputBytes?: number;
    maxBlocks?: number;
    sideNormals?: IcoSideNormals;
    /** Snapshot from createSmd3V2Styles. Without a known style the four stored orientation bits are retained. */
    v2Styles?: Uint8Array;
    /** Explicit migration aid for v7 files written by SDK <=1.4.0; never auto-detected. */
    legacyV7ZlibBigEndian?: boolean;
}
/**
 * Decodes a region without modifying its bytes.
 * @param data - Complete .smd3 file contents.
 * @param options - Strict/recovery policy, geometry context and resource limits.
 * @returns Validated segments and explicit diagnostics for recovered omissions.
 * @throws {DecodeError} On malformed input, missing geometry context, or budget exhaustion.
 * @remarks Default limits are 256 MiB of input and 16,777,216 decoded blocks.
 */
export declare function parseSmd3(data: Buffer | Uint8Array, options?: Smd3ParseOptions): Smd3File;
/**
 * Snapshots the historical type-to-style mapping for direct and worker decoding.
 * Pass BlockConfig or an iterable of its definitions. Unknown types keep their nibble.
 */
export declare function createSmd3V2Styles(catalogue: Iterable<{
    id: number;
    blockStyle: number;
}>): Uint8Array;
/** Decodes one unsigned big-endian v2 value, retaining original fields alongside the canonical projection. */
export declare function decodeSmd3V2Word(raw: number, styles?: Uint8Array): BlockData & {
    raw: number;
    rawHp: number;
    rawOrientation: number;
};
/** Compact one already bounded record for demand-driven readers. */
export declare function decodeSmd3RecordWords(record: Buffer, options?: Smd3ParseOptions, nativeWords?: Buffer): Omit<SegmentData, 'blocks'> & {
    words: Uint32Array;
};
/**
 * Splits all 32 bits of a v7 block without discarding reserved fields.
 * @param word - Unsigned or signed 32-bit block word.
 * @returns An independent block value; zero extra is omitted for API compatibility.
 */
export declare function decodeBlockWord(word: number): BlockData;
/**
 * Converts a validated block index to local coordinates.
 * @param index - Integer in [0, 32767].
 * @returns Local x, y, z coordinates.
 * @throws {DecodeError} If index is outside the segment.
 */
export declare function indexToPos(index: number): {
    x: number;
    y: number;
    z: number;
};
/**
 * Converts validated local coordinates to a block index.
 * @param x - Integer in [0, 31].
 * @param y - Integer in [0, 31].
 * @param z - Integer in [0, 31].
 * @returns The x-fastest block index.
 * @throws {DecodeError} If any coordinate is invalid.
 */
export declare function posToIndex(x: number, y: number, z: number): number;
/**
 * Returns a block at local coordinates (a borrowed mutable object).
 * @param segment - Decoded segment.
 * @param x - Local block x.
 * @param y - Local block y.
 * @param z - Local block z.
 * @returns The stored block, or undefined for an incomplete caller-created array.
 * @throws {DecodeError} For invalid coordinates.
 */
export declare function getBlock(segment: SegmentData, x: number, y: number, z: number): BlockData | undefined;
