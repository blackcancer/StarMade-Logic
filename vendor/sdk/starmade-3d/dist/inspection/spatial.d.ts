import { Box3, Matrix4, OrthographicCamera, PerspectiveCamera, Vector3 } from 'three';
import { InspectionDocument, type BlockPosition, type BlockReference, type ResolvedBlock } from './model.js';
export declare function entityWorldMatrix(document: InspectionDocument, entityId: string): Matrix4;
/** null denotes scene space; never rounds points into a block implicitly. */
export declare function convertInspectionPoint(document: InspectionDocument, point: BlockPosition, from: string | null, to: string | null): BlockPosition;
/** Cell occupancy bounds, not visual geometry or collision bounds. */
export declare function inspectionBounds(document: InspectionDocument, blocks?: readonly ResolvedBlock[]): Box3;
export interface InspectionFilter {
    readonly entities?: ReadonlySet<string>;
    readonly cells?: ReadonlySet<string>;
    /** Inclusive local block-centre range; arbitrary combinations implement layers and XYZ cuts. */
    readonly min?: BlockPosition;
    readonly max?: BlockPosition;
}
export declare function inspectionPredicate(filter: InspectionFilter): (block: ResolvedBlock) => boolean;
export declare function measureBlockCentres(document: InspectionDocument, a: BlockReference, b: BlockReference): number;
/** Optional camera helper; direction is from target toward camera. Returns the host controls target. */
export declare function frameInspectionBounds(camera: PerspectiveCamera | OrthographicCamera, bounds: Box3, direction?: Vector3, padding?: number): Vector3;
//# sourceMappingURL=spatial.d.ts.map