import type { MeshBasicMaterial } from 'three';
/** Adapt the host-owned native GLSL 1.20 fragment to Three's mapped material pass. */
export declare function bindStarMadeDisplayScanline(material: MeshBasicMaterial): {
    uTime: {
        value: number;
    };
    smDisplayHolographic: {
        value: boolean;
    };
    uDiffuseTexture: {
        value: import("three").Texture | null;
    };
};
//# sourceMappingURL=displayScanline.d.ts.map