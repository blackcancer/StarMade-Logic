import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Camera, type Texture } from 'three';
import type { StarMadeDisplayBackground } from '../starmade/displayText.js';
import type { BlockPosition } from '../inspection/model.js';
import type { StarMadeDisplayValueSource } from '../starmade/displayValues.js';
export interface StarMadeDisplayPanelOptions {
    readonly position: BlockPosition;
    readonly orientation: number;
    /** Shared native screen-gui texture; remains owned by the host. */
    readonly background: Texture;
    readonly backgrounds?: Partial<Record<StarMadeDisplayBackground, Texture>>;
    /** Supply a fresh canvas. The host must load the native font before creating panels. */
    readonly createCanvas: () => HTMLCanvasElement;
    readonly fontFamily: string;
    readonly text?: string;
    /** Entity-bound calculated values; takes precedence over the fallback resolver. */
    readonly values?: StarMadeDisplayValueSource;
    readonly resolveVariable?: (name: string) => string | undefined;
    readonly resolveToken?: (token: string) => string | undefined;
    readonly maxTextDistance?: number;
}
/** Supplemental unlit screen/text layer. Keep it outside native shadow caster roots. */
export declare function createStarMadeDisplayPanel(options: StarMadeDisplayPanelOptions): {
    root: Group<import("three").Object3DEventMap>;
    background: Mesh<PlaneGeometry, MeshBasicMaterial, import("three").Object3DEventMap>;
    text: Mesh<PlaneGeometry, MeshBasicMaterial, import("three").Object3DEventMap>;
    texture: CanvasTexture;
    update: (...values: [] | [string | undefined]) => boolean;
    updateTime: (deltaSeconds: number) => void;
    updateVisibility: (camera: Camera) => void;
    dispose: () => void;
};
//# sourceMappingURL=createStarMadeDisplayPanel.d.ts.map