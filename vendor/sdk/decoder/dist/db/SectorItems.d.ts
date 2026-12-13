/**
 * @fileoverview Sector Items DB — SECTORS_ITEMS.ITEMS decoder/encoder
 *
 * Covers the VARBINARY column of the SECTORS_ITEMS table in the StarMade HSQLDB.
 *
 * SECTORS_ITEMS.ITEMS (VARBINARY ~5 KB)
 *   Written by SectorItemTable.getItemBinaryString() via DataOutputStream.
 *   Each FreeItem entry is exactly 22 bytes (big-endian):
 *     short  blockType  (2)
 *     int    count      (4)
 *     float  posX       (4)  — local position in sector
 *     float  posY       (4)
 *     float  posZ       (4)
 *     int    metaId     (4)
 *   Total: 2 + 4 + 4 + 4 + 4 + 4 = 22 bytes per item.
 *
 * Note: Sector.itemDataSize = 22 (confirmed from SectorItemTable usage).
 *
 * @author InitSysRev
 * @version 1.1.0
 */
/** Byte size of a single FreeItem entry on disk. */
export declare const FREE_ITEM_BYTE_SIZE = 22;
/** Maximum items per sector (itemArraySize / itemDataSize). */
export declare const MAX_ITEMS_PER_SECTOR: number;
/**
 * Describes the FreeItem data shape used by StarMade database object parsing.
 */
export interface FreeItem {
    /** Block type ID (short; signed negative = buy order in shop context). */
    blockType: number;
    /** Stack count. */
    count: number;
    /** Local sector X position (float). */
    posX: number;
    /** Local sector Y position (float). */
    posY: number;
    /** Local sector Z position (float). */
    posZ: number;
    /** Meta ID (used for variant / color / etc.). -1 = none. */
    metaId: number;
}
/**
 * Decodes `SECTORS_ITEMS.ITEMS` (VARBINARY).
 *
 * Returns an empty array for null/empty input.
 * Entirely zero records and trailing zero-byte padding are ignored.
 * Other records, including type zero with metadata or signed-zero floats, are preserved.
 */
export declare function decodeSectorItems(data: Buffer | Uint8Array | null | undefined): FreeItem[];
/**
 * Encodes a list of FreeItems into VARBINARY bytes for `SECTORS_ITEMS.ITEMS`.
 *
 * Rejects values exceeding `MAX_ITEMS_PER_SECTOR` rather than truncating them.
 * Does NOT pad to the full column size — the DB driver handles that.
 */
export declare function encodeSectorItems(items: FreeItem[]): Buffer;
