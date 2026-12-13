import { Box3, Group, Vector3, type Object3D } from 'three';
import type { NativeBlueprintOptions } from './buildNativeBlueprint.js';
export interface ViewerSection {
    axis: 0 | 1 | 2;
    /** Inclusive upper bound in blueprint block coordinates. */
    limit: number;
}
export interface ViewerDock {
    id: string;
    parentId?: string;
    name: string;
}
/** Absolute offsets from the original pose, including every ancestor's displacement. */
export declare function dockingOffsets(nodes: readonly ViewerDock[], roots: ReadonlyMap<string, Object3D>): Map<string, Vector3>;
/** Alternate inspection materials and complete cut surfaces, never mutate shared GPU assets. */
export declare function createViewerInspection(options: Pick<NativeBlueprintOptions, 'entities' | 'blockDefinitions' | 'layout'>, roots: ReadonlyMap<string, Group>, lodKeys: ReadonlySet<string>, nodes: readonly ViewerDock[], invalidate: () => void): {
    apply: (cut?: ViewerSection, xray?: boolean) => void;
    explode: (distance: number) => void;
    dispose: () => void;
};
/** Fit one cell while keeping the camera on its current viewing axis. */
export declare function viewerCellBounds(point: Vector3): Box3;
//# sourceMappingURL=inspectionModes.d.ts.map