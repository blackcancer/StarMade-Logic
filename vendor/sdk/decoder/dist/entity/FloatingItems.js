/**
 * @fileoverview Typed projection of archived metadata objects grouped by sector.
 * Delegates validation to the lossless archive model so both APIs use the game's
 * INT identifier, SHORT type, opaque Tag payload and optional SHORT subtype.
 * @author InitSysRev
 * @version 2.0.0
 */
import { TagType } from '../core/TagType.js';
import { FloatingItemsArchive } from '../objects/FloatingItems.js';
/** Parses a complete metadata archive and returns a detached typed projection. */
export function parseFloatingItems(root) {
    if (root.type !== TagType.STRUCT) {
        throw new TypeError(`FloatingItems: expected STRUCT root, got ${root.type}`);
    }
    const archive = FloatingItemsArchive.fromTag(root);
    const sectors = archive.sectors.map(group => ({ position: group.position,
        items: group.items.map(item => ({ id: item.id, type: item.blockType, subObjectId: item.subObjectId,
            payload: item.payload, sector: group.position })),
    }));
    return { version: archive.version, nextId: archive.nextId, format: archive.format,
        sectors, items: sectors.flatMap(group => group.items) };
}
