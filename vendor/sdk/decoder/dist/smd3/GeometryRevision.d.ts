import type { BlueprintStreamEntity, BlueprintStreamEvent, BlueprintStreamSegment } from './BlueprintStream.js';
/** Treat every retained object and word buffer as immutable. */
export interface GeometryRevision {
    readonly id: string;
    /** Caller-defined source namespace including interpretation and decoding options. */
    readonly scope: string;
    readonly entities: ReadonlyMap<string, BlueprintStreamEntity>;
    readonly segments: ReadonlyMap<string, BlueprintStreamSegment>;
}
/**
 * Classifies one cell from its complete old and new packed words.
 * Changes to reserved bits on air cells still count as modifications.
 */
export declare function classifyBlockChange(before: number, after: number): 'added' | 'removed' | 'modified' | 'unchanged';
/** A sparse update carries exact index/word pairs, including nonzero air fields. */
export interface GeometryPatch {
    header: Omit<BlueprintStreamSegment, 'words'>;
    pairs: Uint32Array;
}
/** All entries are addressed by full entity paths, including arbitrarily nested attachments. */
export interface GeometryDelta {
    kind: 'delta';
    scope: string;
    base: string;
    id: string;
    entities: BlueprintStreamEntity[];
    removedEntities: string[];
    removedSegments: string[];
    replacements: BlueprintStreamSegment[];
    patches: GeometryPatch[];
}
/** Full resets and sparse patches can both be sent through structured clone. */
export type GeometryUpdate = GeometryDelta | {
    kind: 'full';
    revision: GeometryRevision;
};
/** Stable per-source address independent of scheduling and decode order. */
export declare function geometryKey(segment: Pick<BlueprintStreamSegment, 'entityPath' | 'regionPath' | 'slot'>): string;
/** Consumes one complete stream, retaining its grids without copying. */
export declare function captureGeometry(scope: string, stream: AsyncIterable<BlueprintStreamEvent>): Promise<GeometryRevision>;
/** Produces an update for a receiver advertising its current revision token. */
export declare function diffGeometry(base: GeometryRevision | null, next: GeometryRevision, receiverId?: string | undefined): GeometryUpdate;
/** Applies a trusted SDK message without mutating the base. Null requests a full resync. */
export declare function applyGeometry(base: GeometryRevision | null, update: GeometryUpdate): GeometryRevision | null;
