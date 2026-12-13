import { Vector3, type Intersection, type Object3D } from 'three';
import { InspectionDocument, type BlockReference, type ResolvedBlock } from './model.js';
export interface InspectionFaceHit {
    readonly ref: BlockReference;
    readonly face: number | null;
}
export interface InspectionHit extends ResolvedBlock {
    readonly documentId: string;
    readonly revision: number;
    readonly face: number | null;
    readonly point: Vector3;
    readonly space: 'scene';
}
type Binding = {
    document: InspectionDocument;
    resolve: (hit: Intersection) => InspectionFaceHit | undefined;
};
/** Temporary mesh/triangle/instance lookup. Re-register rebuilt geometry; stale snapshots never resolve. */
export declare class InspectionHitIndex {
    private readonly bindings;
    bind(object: Object3D, document: InspectionDocument, resolve: Binding['resolve']): void;
    bindBlock(object: Object3D, document: InspectionDocument, ref: BlockReference): void;
    bindTriangles(object: Object3D, document: InspectionDocument, triangles: readonly InspectionFaceHit[]): void;
    bindInstances(object: Object3D, document: InspectionDocument, refs: readonly BlockReference[]): void;
    unbind(object: Object3D): void;
    resolve(document: InspectionDocument, intersection: Intersection): InspectionHit | undefined;
}
/** Cell selection survives remeshing; reconcile explicitly when adopting another snapshot. */
export declare class InspectionSelection {
    private readonly refs;
    set(ref: BlockReference, selected?: boolean): void;
    has(ref: BlockReference): boolean;
    values(): readonly BlockReference[];
    clear(): void;
    reconcile(document: InspectionDocument): void;
}
export {};
//# sourceMappingURL=picking.d.ts.map