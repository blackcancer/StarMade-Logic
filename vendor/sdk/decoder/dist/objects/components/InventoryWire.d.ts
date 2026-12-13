/** @fileoverview Strict inventory wire decoding with preserved stash/factory envelopes and opaque item payloads. */
import { Tag } from '../../core/Tag.js';
import { type TagReadOptions } from '../../core/TagParser.js';
import type { ItemMeta, ItemGroup, ItemStack } from './Inventory.js';
/** Decoded values are separate from the original private envelope snapshot. */
export interface InventoryWireItem {
    slot: number;
    type: number;
    count: number;
    meta?: ItemMeta;
    group?: ItemGroup;
}
/** A strict inventory plus its complete original wrapper bytes. */
export interface InventoryWireData {
    items: InventoryWireItem[];
    template: Buffer;
}
/** Copies an opaque Tag using the validated binary format, including typed empty lists. */
export declare function copyInventoryTag(tag: Tag, options?: TagReadOptions): Tag;
/** Encodes an inventory snapshot within the caller's output and traversal budgets. */
export declare function inventoryTagBytes(tag: Tag, options?: TagReadOptions): Buffer;
/** Recognizes actual format variants; anonymous legacy SDK tuples return undefined for compatibility. */
export declare function readInventoryWire(tag: Tag, maxSlots?: number, options?: TagReadOptions): InventoryWireData | undefined;
/** Writes named inv1 LISTs for new data and preserves the original wrapper/schema on edits. */
export declare function writeInventoryWire(items: readonly ItemStack[], template?: Buffer, options?: TagReadOptions): Tag;
