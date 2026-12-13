import type { BlockPosition } from '../ElementPosition.js';
import type { Inventory } from './Inventory.js';
/** Immutable location within one entity; multiple cargo inventories may have the same kind. */
export declare class InventoryLocation {
    readonly kind: number;
    readonly inventory: Inventory;
    readonly position: Readonly<BlockPosition>;
    /** Captures the inventory's kind and signed-int32 storage position. */
    constructor(kind: number, position: BlockPosition, inventory: Inventory);
    /** Stable position key, independent of inventory kind. */
    get key(): string;
}
