/**
 * @fileoverview Typed projection of archived metadata objects grouped by sector.
 * Delegates validation to the lossless archive model so both APIs use the game's
 * INT identifier, SHORT type, opaque Tag payload and optional SHORT subtype.
 * @author InitSysRev
 * @version 2.0.0
 */
import { Tag } from '../core/Tag.js';
import { type FloatingItemPosition } from '../objects/FloatingItems.js';
/** A distinct metadata object and its containing sector; the payload is detached. */
export interface FloatingItemEntry {
    id: number;
    type: number;
    subObjectId: number;
    payload: Tag;
    sector: FloatingItemPosition;
}
/** One archived sector, including sectors that currently contain no objects. */
export interface FloatingItemSectorData {
    position: FloatingItemPosition;
    items: FloatingItemEntry[];
}
/** Semantic archive projection; nextId is an identifier counter, never a quantity. */
export interface FloatingItemsData {
    version: number;
    nextId: number;
    format: 'modern' | 'legacy';
    sectors: FloatingItemSectorData[];
    items: FloatingItemEntry[];
}
/** Parses a complete metadata archive and returns a detached typed projection. */
export declare function parseFloatingItems(root: Tag): FloatingItemsData;
