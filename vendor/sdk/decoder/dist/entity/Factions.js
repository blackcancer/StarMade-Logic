import { FactionManager } from '../objects/Factions.js';
/** Reads the same complete layout as the editable model, without losing nested faction entries. */
export function parseFactions(root, options = {}) {
    const manager = FactionManager.fromTag(root, options);
    const factions = manager.all.map(faction => ({ id: faction.id, name: faction.name,
        factionType: faction.isNPC ? 1 : 0, memberCount: faction.memberCount }));
    return { version: manager.version, factions, totalCount: factions.length };
}
