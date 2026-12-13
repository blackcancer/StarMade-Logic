/**
 * @fileoverview SectorItemsObject business object
 *
 * High-level wrapper around SECTORS_ITEMS.ITEMS (VARBINARY ~5 KB).
 *
 * Models the free-floating item collection in a sector, matching
 * the FreeItem / Sector.loadItems pattern from Java.
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type FreeItem } from './SectorItems.js';
export { type FreeItem };
/**
 * Represents the SectorItemsObject model used by StarMade database object parsing.
 */
export declare class SectorItemsObject {
    #private;
    /** Detached item records, preserving all persisted fields. */
    get items(): ReadonlyArray<FreeItem>;
    /**
     * Creates a SectorItemsObject instance.
     *
     * @param items - Input value for the constructor operation.
     */
    private constructor();
    /**
     * Decodes SECTORS_ITEMS.ITEMS bytes.
     * Returns an empty instance for null/empty input.
     */
    static fromBytes(data: Buffer | Uint8Array | null | undefined): SectorItemsObject;
    /** Creates an empty SectorItemsObject. */
    static empty(): SectorItemsObject;
    /** Creates from an explicit list of items. */
    static from(items: FreeItem[]): SectorItemsObject;
    /**
     * Returns the number of values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get size(): number;
    /**
     * Reports whether isEmpty is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isEmpty(): boolean;
    /** All items of a given block type. */
    byType(blockType: number): FreeItem[];
    /** Total count of a given block type across all stacks. */
    totalCount(blockType: number): number;
    /** All distinct block types present. */
    get types(): number[];
    /**
     * Adds a new item stack. Respects MAX_ITEMS_PER_SECTOR limit.
     */
    withItem(item: FreeItem): SectorItemsObject;
    /**
     * Removes all items of a given block type.
     */
    withoutType(blockType: number): SectorItemsObject;
    /**
     * Replaces all items of a given block type with a single merged stack
     * at position (0, 0, 0), keeping their shared metadata ID.
     * Rejects different metadata IDs or a total outside the signed 32-bit format.
     */
    withMerged(blockType: number): SectorItemsObject;
    /** Removes all items. */
    cleared(): SectorItemsObject;
    /** Encodes to VARBINARY bytes for SECTORS_ITEMS.ITEMS. */
    toBytes(): Buffer;
    /** Detached JSON projection; nonfinite IEEE-754 coordinates remain explicit strings. */
    toJSON(): {
        items: unknown[];
    };
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
