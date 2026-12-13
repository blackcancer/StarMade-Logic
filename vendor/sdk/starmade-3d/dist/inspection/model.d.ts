import { type SegmentBlockDataLike, type SegmentDataLike } from '../starmade/segmentData.js';
export type BlockPosition = readonly [number, number, number];
export interface BlockReference {
    readonly entityId: string;
    readonly position: BlockPosition;
}
export interface InspectionBlock {
    readonly position: BlockPosition;
    readonly state: SegmentBlockDataLike;
}
export interface ResolvedBlock {
    readonly ref: BlockReference;
    readonly state: SegmentBlockDataLike;
}
export interface InspectionEntity {
    readonly id: string;
    readonly parentId?: string;
    /** Column-major affine local-to-parent matrix. Default identity. Block centres use origin + index - 16. */
    readonly transform?: readonly number[];
    readonly blocks: readonly InspectionBlock[];
}
export type InspectionChange = {
    readonly kind: 'block';
    readonly ref: BlockReference;
    readonly state: SegmentBlockDataLike | null;
} | {
    readonly kind: 'entity';
    readonly entity: InspectionEntity;
} | {
    readonly kind: 'remove';
    readonly entityId: string;
};
export declare const INSPECTION_IDENTITY: readonly number[];
export declare function blockReferenceKey(ref: BlockReference): string;
/** Immutable logical snapshot. Hosts own persistence, commands and undo/redo. */
export declare class InspectionDocument {
    readonly id: string;
    readonly revision: number;
    readonly entities: readonly InspectionEntity[];
    private readonly byId;
    private readonly cells;
    constructor(id: string, revision: number, entities: readonly InspectionEntity[]);
    entity(id: string): InspectionEntity | undefined;
    resolve(ref: BlockReference): ResolvedBlock | undefined;
    query(predicate?: (block: ResolvedBlock) => boolean): readonly ResolvedBlock[];
    apply(expectedRevision: number, changes: readonly InspectionChange[]): InspectionDocument;
}
/** Decoder-compatible segment adapter; unknown types and reserved raw fields are retained. */
export declare function blocksFromSegments(segments: readonly SegmentDataLike[]): InspectionBlock[];
export declare function segmentsFromBlocks(blocks: readonly InspectionBlock[]): SegmentDataLike[];
//# sourceMappingURL=model.d.ts.map