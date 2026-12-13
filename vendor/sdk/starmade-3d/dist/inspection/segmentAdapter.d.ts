import type { BufferGeometry } from 'three';
import { createStarMadeEncodedSegmentGeometryBatches, type StarMadeEncodedSegmentGeometryOptions } from '../geometry/segment.js';
import { InspectionDocument, type BlockPosition, type ResolvedBlock } from './model.js';
import type { InspectionFaceHit } from './picking.js';
/** Rebuild native cube/slab/wedge geometry from the filtered logical occupancy, restoring cut faces. */
export declare function buildInspectionSegments(document: InspectionDocument, entityId: string, predicate?: (block: ResolvedBlock) => boolean, options?: Omit<StarMadeEncodedSegmentGeometryOptions, 'segment' | 'neighborSegments' | 'pass' | 'isFaceVisible'>): {
    origin: BlockPosition;
    batches: ReturnType<typeof createStarMadeEncodedSegmentGeometryBatches>;
}[];
/** Exact native packed block index; never infer a slab/wedge cell by rounding a triangle centroid. */
export declare function inspectionSegmentTriangles(geometry: BufferGeometry, entityId: string, origin: BlockPosition): InspectionFaceHit[];
//# sourceMappingURL=segmentAdapter.d.ts.map