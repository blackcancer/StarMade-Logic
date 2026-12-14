import { GeometrySelection, SegmentCache, type GeometryRevision, type GeometryOptions, type GeometryUpdate } from 'starmade-decoder';
import { type StarMadeStreamedSegment } from '../inspection/streaming.js';
type Point = {
    x: number;
    y: number;
    z: number;
};
/** One per stream. Coordinates are in blueprint space, before the viewer's centering transform. */
export declare class GeometryView {
    readonly selection: GeometrySelection;
    readonly offsets: Map<string, Point>;
    focus(camera: Point, radius?: number): void;
}
type Request = Pick<GeometryOptions, 'signal' | 'onProgress' | 'segmentOptions'> & {
    view?: GeometryView;
    parallel?: boolean;
};
/** A single writer per cache directory. Busy workers never block another viewer. */
export declare class BlueprintGeometryHost {
    readonly cache: SegmentCache;
    private readonly pool;
    private busy;
    constructor(directory: string, workers?: number, memoryBytes?: number, diskBytes?: number);
    stream(source: string, { view, signal, parallel, onProgress, segmentOptions }?: Request): AsyncGenerator<import("starmade-decoder").BlueprintStreamEvent, void, unknown>;
    /** Keep the sender's revision immutable. Only acknowledged receivers can use deltas. */
    refresh(source: string, previous: GeometryRevision | null, receiverId: string | null, request?: Request): Promise<{
        revision: GeometryRevision;
        update: GeometryUpdate;
    }>;
    close(): Promise<void>;
}
export interface InspectionRevision {
    readonly revision: GeometryRevision;
    readonly segments: ReadonlyMap<string, StarMadeStreamedSegment>;
}
/** Reuse unchanged sparse grids. A null result requires a full sender snapshot. */
export declare function applyInspectionUpdate(current: InspectionRevision | null, update: GeometryUpdate): InspectionRevision | null;
export {};
//# sourceMappingURL=geometry.d.ts.map