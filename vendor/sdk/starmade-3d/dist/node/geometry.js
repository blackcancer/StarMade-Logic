import { resolve } from 'node:path';
import { GeometryPool, GeometrySelection, SegmentCache, streamGeometry, captureGeometry, diffGeometry, applyGeometry } from 'starmade-decoder';
import { segmentFromStarMadeWords } from '../inspection/streaming.js';
/** One per stream. Coordinates are in blueprint space, before the viewer's centering transform. */
export class GeometryView {
    selection = new GeometrySelection();
    offsets = new Map();
    focus(camera, radius = Infinity) {
        // Replace the function so Decoder re-ranks pending work on camera moves.
        this.selection.priority = ({ origin, slot, entityPath }) => {
            if (!origin)
                return 0;
            const offset = this.offsets.get(entityPath) ?? { x: 0, y: 0, z: 0 };
            const width = slot === undefined ? 512 : 32;
            const distance = (axis) => {
                const d = camera[axis] - origin[axis] - offset[axis];
                return Math.max(0, -d, d - width);
            };
            const d = Math.hypot(distance('x'), distance('y'), distance('z'));
            return d > radius ? false : -d;
        };
    }
}
/** A single writer per cache directory. Busy workers never block another viewer. */
export class BlueprintGeometryHost {
    cache;
    pool;
    busy = false;
    constructor(directory, workers = 2, memoryBytes = 32 * 1024 ** 2, diskBytes = 256 * 1024 ** 2) {
        this.cache = new SegmentCache({ directory, memoryBytes, diskBytes });
        this.pool = new GeometryPool(workers);
    }
    async *stream(source, { view, signal, parallel, onProgress, segmentOptions } = {}) {
        const pool = parallel && !this.busy ? this.pool : undefined;
        if (pool)
            this.busy = true;
        try {
            for await (const event of streamGeometry(source, {
                pool, cache: this.cache, signal, onProgress, segmentOptions, selection: view?.selection,
                workingBytes: this.pool.size * 524288
            })) {
                if (event.kind === 'entity')
                    view?.offsets.set(event.path, event.worldOffset);
                yield event;
            }
        }
        finally {
            if (pool)
                this.busy = false;
        }
    }
    /** Keep the sender's revision immutable. Only acknowledged receivers can use deltas. */
    async refresh(source, previous, receiverId, request) {
        const revision = await captureGeometry(resolve(source), this.stream(source, request));
        return { revision, update: diffGeometry(receiverId === null ? null : previous, revision, receiverId ?? undefined) };
    }
    close() { return this.pool.close(); }
}
/** Reuse unchanged sparse grids. A null result requires a full sender snapshot. */
export function applyInspectionUpdate(current, update) {
    const revision = applyGeometry(current?.revision ?? null, update);
    if (!revision)
        return null;
    const segments = new Map();
    for (const [key, grid] of revision.segments) {
        const prior = current?.revision.segments.get(key) === grid ? current.segments.get(key) : undefined;
        segments.set(key, prior ?? segmentFromStarMadeWords(grid));
    }
    return { revision, segments };
}
//# sourceMappingURL=geometry.js.map