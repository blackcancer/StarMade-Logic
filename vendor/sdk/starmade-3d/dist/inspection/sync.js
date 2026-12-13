import { Group, Matrix4 } from 'three';
import { blockReferenceKey } from './model.js';
import { compareInspectionDocuments } from './analysis.js';
import { entityWorldMatrix } from './spatial.js';
import { InspectionHitIndex, InspectionSelection } from './picking.js';
/** Optional per-cell synchronizer; hosts may use the same document/diff contracts for chunk batching. */
export class InspectionScene {
    build;
    root = new Group();
    hits = new InspectionHitIndex();
    selection = new InspectionSelection();
    visuals = new Map();
    document;
    filter = () => true;
    filterDirty = false;
    constructor(build) {
        this.build = build;
    }
    setFilter(filter) { this.filter = filter; this.filterDirty = true; }
    sync(document) {
        const visible = new Map(document.query(this.filter).map(b => [blockReferenceKey(b.ref), b]));
        const dirty = new Set();
        const previous = this.document;
        const diff = previous && compareInspectionDocuments(previous, document);
        const all = !previous || previous.id !== document.id || this.filterDirty;
        if (all)
            for (const key of visible.keys())
                dirty.add(key);
        if (diff)
            for (const change of diff.blocks) {
                // A shape may touch any of the 26 surrounding cells, not only six axial neighbours.
                for (let x = -1; x <= 1; x++)
                    for (let y = -1; y <= 1; y++)
                        for (let z = -1; z <= 1; z++) {
                            const p = change.ref.position;
                            dirty.add(blockReferenceKey({ entityId: change.ref.entityId, position: [p[0] + x, p[1] + y, p[2] + z] }));
                        }
            }
        const prepared = new Map();
        try {
            for (const [key, block] of visible)
                if (dirty.has(key) || !this.visuals.has(key))
                    prepared.set(key, this.build({ document, block, visible }));
        }
        catch (error) {
            for (const visual of prepared.values())
                visual.dispose();
            throw error;
        }
        const changed = [];
        for (const [key, entry] of this.visuals)
            if (!visible.has(key) || prepared.has(key)) {
                this.hits.unbind(entry.wrapper);
                this.root.remove(entry.wrapper);
                entry.visual.dispose();
                this.visuals.delete(key);
                changed.push(key);
            }
        for (const [key, visual] of prepared) {
            const wrapper = new Group();
            wrapper.add(visual.object);
            this.root.add(wrapper);
            this.visuals.set(key, { visual, wrapper });
            if (!changed.includes(key))
                changed.push(key);
        }
        const transforms = [];
        for (const [key, entry] of this.visuals) {
            const block = visible.get(key);
            const matrix = entityWorldMatrix(document, block.ref.entityId);
            matrix.multiply(new Matrix4().makeTranslation(...block.ref.position));
            if (!entry.wrapper.matrix.equals(matrix))
                transforms.push(key);
            entry.wrapper.matrixAutoUpdate = false;
            entry.wrapper.matrix.copy(matrix);
            entry.wrapper.matrixWorldNeedsUpdate = true;
            this.hits.bindBlock(entry.wrapper, document, block.ref);
        }
        if (previous && previous.id !== document.id)
            this.selection.clear();
        this.selection.reconcile(document);
        this.root.updateMatrixWorld(true);
        this.document = document;
        this.filterDirty = false;
        const lighting = all || diff.blocks.length > 0 || diff.entities.length > 0;
        return { geometry: changed, transforms, lighting, bounds: lighting };
    }
    /** Overlay factory receives selected cells; avoids mutating shared materials. */
    selectedObjects() {
        return this.selection.values().flatMap(ref => {
            const visual = this.visuals.get(blockReferenceKey(ref));
            return visual ? [visual.wrapper] : [];
        });
    }
    dispose() {
        for (const entry of this.visuals.values()) {
            this.hits.unbind(entry.wrapper);
            entry.visual.dispose();
            this.root.remove(entry.wrapper);
        }
        this.visuals.clear();
        this.selection.clear();
        this.document = undefined;
    }
}
//# sourceMappingURL=sync.js.map