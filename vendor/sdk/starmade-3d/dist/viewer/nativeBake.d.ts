import { BufferGeometry, DataTexture, type TypedArray } from 'three';
import type { NativeBlueprintOptions } from './buildNativeBlueprint.js';
import { type StarMadeSegmentBlockLightScene } from '../starmade/blockLightScene.js';
import { type StarMadeLightOcclusionTriangle } from '../starmade/blockLighting.js';
export interface BakeInput extends Pick<NativeBlueprintOptions, 'entities' | 'layout' | 'blockDefinitions'> {
    occlusionFloor: number;
    renderedLodBlockKeys: Set<string>;
    triangles: Map<string, readonly StarMadeLightOcclusionTriangle[]>;
}
export declare function nativeBakeInput(options: Omit<NativeBlueprintOptions, 'materials'>): BakeInput;
export declare function nativeSurface(lighting: StarMadeSegmentBlockLightScene): {
    emissionPoints: (source: import("../starmade/blockLighting.js").StarMadeBlockLightSource) => readonly import("../starmade/blockLighting.js").StarMadeVec3[];
    surfaceLight: ((position: import("../starmade/blockLighting.js").StarMadeVec3, normal: import("../starmade/blockLighting.js").StarMadeVec3, target: import("../starmade/blockLighting.js").StarMadeGridPoint3) => import("../starmade/blockLighting.js").StarMadeRgb) & {
        inspect: (position: import("../starmade/blockLighting.js").StarMadeVec3, normal: import("../starmade/blockLighting.js").StarMadeVec3, target: import("../starmade/blockLighting.js").StarMadeGridPoint3) => import("../starmade/blockLighting.js").StarMadeLightingReport;
    };
};
interface PackedGeometry {
    attributes: [string, TypedArray, number][];
    indices: TypedArray;
    metadata: Record<string, unknown>;
    atlas: DataTexture['image'];
}
export declare function unpackBatch(data: PackedGeometry): {
    geometry: BufferGeometry<import("three").NormalBufferAttributes>;
    faceLightMap: DataTexture;
};
export declare function bakeNativeBlueprint(input: BakeInput): {
    lighting: StarMadeSegmentBlockLightScene;
    batches: {
        opaque: PackedGeometry | undefined;
        blended: PackedGeometry | undefined;
        culledBlockCount: number;
        lodHiddenBlockCount: number;
        blockLightOrigin: readonly [number, number, number];
    }[];
    renderedLodBlockKeys: Set<string>;
};
export type NativeBake = ReturnType<typeof bakeNativeBlueprint>;
export {};
//# sourceMappingURL=nativeBake.d.ts.map