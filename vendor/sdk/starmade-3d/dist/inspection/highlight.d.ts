import { Group } from 'three';
import { InspectionDocument, type BlockReference } from './model.js';
/** Non-destructive selection overlay of occupied cells (not collision or exact LOD silhouettes). */
export declare function createInspectionHighlight(document: InspectionDocument, refs: readonly BlockReference[], color?: number): {
    root: Group<import("three").Object3DEventMap>;
    dispose(): void;
};
import { BufferGeometry, LineBasicMaterial, LineSegments } from 'three';
import { type InspectionRelation } from './analysis.js';
/** Display only explicit controller/member edges, using each entity's complete transform. */
export declare function createInspectionRelationOverlay(document: InspectionDocument, relations: readonly InspectionRelation[], color?: number): {
    root: LineSegments<BufferGeometry<import("three").NormalBufferAttributes>, LineBasicMaterial, import("three").Object3DEventMap>;
    diagnostics: import("./analysis.js").InspectionDiagnostic[];
    dispose(): void;
};
//# sourceMappingURL=highlight.d.ts.map