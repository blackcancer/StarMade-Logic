/** @fileoverview Stored control-slot mappings with bounded, non-lossy immutable edits. */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { TagModelFile } from '../../core/TagModelFile.js';
/** Optional application bounds for assign(); decoding preserves every signed-byte stored slot. */
export interface SlotAssignmentOptions extends TagReadOptions {
    minSlot?: number;
    maxSlot?: number;
}
/** Immutable collection of stored slot IDs and packed block keys. */
export declare class SlotAssignment {
    readonly version: number;
    private readonly data;
    private readonly file;
    private readonly minSlot;
    private readonly maxSlot;
    /** Creates a validated collection; the leading byte is retained as the format's reserved version field. */
    constructor(version: number, slots: ReadonlyMap<number, bigint>, options?: SlotAssignmentOptions, source?: TagModelFile);
    /** Empty assignments with the usual ten-slot edit bounds. */
    static readonly EMPTY: SlotAssignment;
    /** Detached map, preserving stored order and signed-byte keys. */
    get slots(): ReadonlyMap<number, bigint>;
    /** Reads the real tuple strictly, retaining root/list/entry extensions and names. */
    static fromTag(tag: Tag, options?: SlotAssignmentOptions): SlotAssignment;
    /** Projects a private source snapshot without losing unmodeled slots. */
    private static fromFile;
    /** Detached complete record. */
    toTag(): Tag;
    /** Assigns within caller-selected bounds; input keys/counts are never rounded or wrapped. */
    assign(slot: number, position: bigint): SlotAssignment;
    /** Removes a stored key without mutating the source map or imposing assignment policy. */
    unassign(slot: number): SlotAssignment;
    /** Carries both edit bounds and binary limits to a validated revision. */
    private updated;
    /** JSON preserves full signed-long keys as decimal strings. */
    toJSON(): object;
    /** Human-readable collection summary. */
    toString(): string;
}
