import { boundedInteger } from '../core/DecodeError.js';
/** Proposes mappings without applying them or falling back to an equal numeric ID. */
export function planBlockIdRemap(ids, source, target) {
    const entries = new Map();
    const destinations = new Map();
    for (const id of ids) {
        boundedInteger(id, 'source block ID', 8191);
        if (entries.has(id))
            continue;
        const mod = source.mods?.get(id);
        const typeName = source.config?.getById(id)?.xmlTypeName;
        const name = mod ? `${mod.modName}:${mod.blockName}` : typeName ?? null;
        const candidate = mod ? target.mods?.idOf(mod.modName, mod.blockName) : typeName ? target.config?.getByTypeName(typeName)?.id : undefined;
        if (name === null) {
            entries.set(id, { sourceId: id, name, status: 'missing-source' });
        }
        else if (candidate === undefined || candidate <= 0 || candidate > 8191) {
            entries.set(id, { sourceId: id, name, status: 'missing-target' });
        }
        else {
            const previous = destinations.get(candidate);
            if (previous !== undefined) {
                const first = entries.get(previous);
                entries.set(previous, { ...first, status: 'collision', targetId: candidate });
            }
            entries.set(id, { sourceId: id, name, status: previous === undefined ? 'matched' : 'collision', targetId: candidate });
            destinations.set(candidate, id);
        }
    }
    return [...entries.values()];
}
