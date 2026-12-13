import { Group, type Object3D } from 'three';
import { InspectionDocument, type ResolvedBlock } from './model.js';
import { InspectionHitIndex, InspectionSelection } from './picking.js';
export interface InspectionVisual {
    /** Cell-centred object, owned by the factory. Materials/textures may be shared. */
    readonly object: Object3D;
    /** Release only resources owned by this visual, including resource-manager handles. */
    dispose(): void;
}
export interface InspectionBuildContext {
    readonly document: InspectionDocument;
    readonly block: ResolvedBlock;
    /** Actual visible logical neighbours; cuts must rebuild faces against this set. */
    readonly visible: ReadonlyMap<string, ResolvedBlock>;
}
export interface InspectionInvalidation {
    readonly geometry: readonly string[];
    readonly transforms: readonly string[];
    /** Conservative scene-wide invalidation; propagation may cross arbitrarily many segments. */
    readonly lighting: boolean;
    readonly bounds: boolean;
}
/** Optional per-cell synchronizer; hosts may use the same document/diff contracts for chunk batching. */
export declare class InspectionScene {
    private readonly build;
    readonly root: Group<import("three").Object3DEventMap>;
    readonly hits: InspectionHitIndex;
    readonly selection: InspectionSelection;
    private visuals;
    private document?;
    private filter;
    private filterDirty;
    constructor(build: (context: InspectionBuildContext) => InspectionVisual);
    setFilter(filter: (block: ResolvedBlock) => boolean): void;
    sync(document: InspectionDocument): InspectionInvalidation;
    /** Overlay factory receives selected cells; avoids mutating shared materials. */
    selectedObjects(): readonly Object3D[];
    dispose(): void;
}
//# sourceMappingURL=sync.d.ts.map