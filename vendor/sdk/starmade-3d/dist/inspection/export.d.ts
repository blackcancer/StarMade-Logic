import { type Object3D, type Scene, type Camera, type WebGLRenderer } from 'three';
import type { InspectionDiagnostic } from './analysis.js';
export interface InspectionExportOptions {
    readonly binary?: boolean;
    /** Explicit opt-in: native shaders cannot be represented faithfully in glTF. */
    readonly nativeShaders?: 'reject' | 'approximate';
}
/** Exports a visual snapshot. Decoder remains the only owner of blueprint serialization. */
export declare function exportInspectionGltf(root: Object3D, options?: InspectionExportOptions): Promise<{
    asset: ArrayBuffer | {
        [key: string]: any;
    };
    diagnostics: InspectionDiagnostic[];
    scope: "visual-snapshot";
}>;
/** Captures the host's current viewport synchronously after rendering; does not own the renderer or camera. */
export declare function captureInspectionPreview(renderer: WebGLRenderer, scene: Scene, camera: Camera): string;
//# sourceMappingURL=export.d.ts.map