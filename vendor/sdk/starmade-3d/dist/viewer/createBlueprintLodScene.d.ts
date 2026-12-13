import { Group, type Camera } from "three";
import type { StarMadeBlueprintLod } from "../geometry/blueprintLod.js";
export interface StarMadeBlueprintLodSceneData {
    readonly entities: readonly {
        readonly id: string;
        readonly parentId?: string | null;
        /** Local-to-parent matrix in Three.js column-major order. */
        readonly transform: readonly number[];
    }[];
    readonly regions: readonly {
        readonly entityId: string;
        readonly cellSize: 1 | 2 | 4;
        readonly mesh: StarMadeBlueprintLod;
    }[];
}
export interface StarMadeBlueprintLodSceneOptions {
    /** Distances from each entity origin, divided by camera zoom; strictly increasing, starting at zero. */
    readonly distances?: readonly [number, number, number];
}
export interface StarMadeBlueprintLodScene {
    readonly root: Group;
    /** Update after camera or entity movement. Level transitions use 10% hysteresis. */
    update(camera: Camera): void;
    /** Detach and release the geometries and shared material; safe to call repeatedly. */
    dispose(): void;
}
/** A texture-free approximate preview, with one global sun and per-vertex self-emission. */
export declare function createStarMadeBlueprintLodScene(data: StarMadeBlueprintLodSceneData, options?: StarMadeBlueprintLodSceneOptions): StarMadeBlueprintLodScene;
//# sourceMappingURL=createBlueprintLodScene.d.ts.map