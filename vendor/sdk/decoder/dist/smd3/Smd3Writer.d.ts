import type { Smd3File, SegmentData, BlockData } from './Smd3Parser.js';
/**
 * Validates and packs all 32 bits of a block.
 * @param block - Complete block fields; absent extra means zero.
 * @returns An unsigned 32-bit word.
 * @throws {DecodeError} For non-integer or out-of-range fields.
 */
export declare function encodeBlockWord(block: BlockData): number;
/**
 * Writes validated version 7 segments to their region cells.
 * @param file - A complete region, not a partial recovery result.
 * @param segVersion - Must equal 7; other versions are not writable.
 * @returns A new file buffer. The input model is not modified.
 * @throws {DecodeError} For incomplete input, invalid coordinates, colliding cells,
 * mixed regions, an unsupported version, or a compressed record exceeding 48 KiB.
 * @remarks Legacy input block values are migrated semantically to v7. Keep a backup.
 */
export declare function writeSmd3(file: Smd3File, segVersion?: number): Buffer;
/**
 * Creates an empty segment with independent block objects.
 * @param x - Entity block x, aligned to 32 when written.
 * @param y - Entity block y, aligned to 32 when written.
 * @param z - Entity block z, aligned to 32 when written.
 * @returns A mutable segment containing 32,768 independent air blocks.
 */
export declare function emptySegment(x?: number, y?: number, z?: number): SegmentData;
/** @returns An empty complete version 7 region. */
export declare function emptySmd3File(): Smd3File;
/**
 * Replaces a single block by value, then refreshes the derived non-air count.
 * @param segment - Segment to edit in place.
 * @param x - Local x coordinate, 0..31.
 * @param y - Local y coordinate, 0..31.
 * @param z - Local z coordinate, 0..31.
 * @param block - New value; the supplied object is copied, never shared.
 * @throws {DecodeError} For invalid block fields or local coordinates.
 * @remarks The timestamp is left unchanged; callers control edit timestamps.
 */
export declare function setBlock(segment: SegmentData, x: number, y: number, z: number, block: BlockData): void;
