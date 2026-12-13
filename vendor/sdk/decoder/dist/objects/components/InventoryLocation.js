/** @fileoverview Inventories are located by block position; their kind is a separate property. */
import { boundedInteger } from '../../core/DecodeError.js';
import { validateBlockPosition, blockPositionKey } from '../../smd3/BlockCoordinates.js';
/** Immutable location within one entity; multiple cargo inventories may have the same kind. */
export class InventoryLocation {
    kind;
    inventory;
    position;
    /** Captures the inventory's kind and signed-int32 storage position. */
    constructor(kind, position, inventory) {
        this.kind = kind;
        this.inventory = inventory;
        boundedInteger(kind, 'inventory kind', 0x7fffffff);
        validateBlockPosition(position);
        this.position = Object.freeze({ ...position });
        Object.freeze(this);
    }
    /** Stable position key, independent of inventory kind. */
    get key() { return blockPositionKey(this.position); }
}
