import { blockReferenceKey } from './model.js';
/** Temporary mesh/triangle/instance lookup. Re-register rebuilt geometry; stale snapshots never resolve. */
export class InspectionHitIndex {
    bindings = new WeakMap();
    bind(object, document, resolve) {
        this.bindings.set(object, { document, resolve });
    }
    bindBlock(object, document, ref) {
        this.bind(object, document, () => ({ ref, face: null }));
    }
    bindTriangles(object, document, triangles) {
        const table = triangles.slice();
        this.bind(object, document, hit => hit.faceIndex == null ? undefined : table[hit.faceIndex]);
    }
    bindInstances(object, document, refs) {
        const table = refs.slice();
        this.bind(object, document, hit => {
            const ref = hit.instanceId === undefined ? undefined : table[hit.instanceId];
            return ref && { ref, face: null };
        });
    }
    unbind(object) { this.bindings.delete(object); }
    resolve(document, intersection) {
        let object = intersection.object;
        while (object) {
            const binding = this.bindings.get(object);
            if (binding) {
                if (binding.document !== document)
                    return undefined;
                const hit = binding.resolve(intersection);
                const block = hit && document.resolve(hit.ref);
                if (!block)
                    return undefined;
                return { ...block, face: hit.face, documentId: document.id, revision: document.revision, point: intersection.point.clone(), space: 'scene' };
            }
            object = object.parent;
        }
        return undefined;
    }
}
/** Cell selection survives remeshing; reconcile explicitly when adopting another snapshot. */
export class InspectionSelection {
    refs = new Map();
    set(ref, selected = true) {
        const key = blockReferenceKey(ref);
        if (selected)
            this.refs.set(key, Object.freeze({ entityId: ref.entityId, position: Object.freeze([...ref.position]) }));
        else
            this.refs.delete(key);
    }
    has(ref) { return this.refs.has(blockReferenceKey(ref)); }
    values() { return [...this.refs.values()]; }
    clear() { this.refs.clear(); }
    reconcile(document) {
        for (const [key, ref] of this.refs)
            if (!document.resolve(ref))
                this.refs.delete(key);
    }
}
//# sourceMappingURL=picking.js.map