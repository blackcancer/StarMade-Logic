import type { BlockDefinition } from '../starmade/blockConfig.js';
import { InspectionDocument, type BlockReference, type ResolvedBlock } from './model.js';
export interface InspectionDiagnostic {
    readonly code: string;
    readonly message: string;
    readonly ref?: BlockReference;
}
export interface BlockDifference {
    readonly ref: BlockReference;
    readonly before?: ResolvedBlock;
    readonly after?: ResolvedBlock;
}
export declare function sameBlockState(a: ResolvedBlock, b: ResolvedBlock): boolean;
/** Entities match only by caller-supplied stable identity; names/proximity never establish identity. */
export declare function compareInspectionDocuments(before: InspectionDocument, after: InspectionDocument): {
    readonly blocks: readonly BlockDifference[];
    readonly entities: readonly {
        id: string;
        kind: 'added' | 'removed' | 'transform';
    }[];
};
export declare function inspectDocument(document: InspectionDocument, definitions?: ReadonlyMap<number, BlockDefinition>): {
    inventory: {
        type: number;
        name: string | null;
        count: number;
        rawActiveCount: number;
    }[];
    occupiedCells: number;
    bounds: import("three").Box3;
    diagnostics: InspectionDiagnostic[];
};
export interface InspectionRelation {
    readonly kind: string;
    readonly from: BlockReference;
    readonly to: BlockReference;
}
/** Only supplied relations are returned. Functional meaning belongs to a versioned game-specific provider. */
export declare function inspectRelations(document: InspectionDocument, relations: readonly InspectionRelation[]): {
    relations: InspectionRelation[];
    diagnostics: InspectionDiagnostic[];
};
export interface InspectionAnnotation {
    readonly id: string;
    readonly documentId: string;
    readonly revision: number;
    readonly ref: BlockReference;
    readonly text: string;
}
export declare function resolveInspectionAnnotation(document: InspectionDocument, annotation: InspectionAnnotation): {
    status: "foreign";
    block?: undefined;
} | {
    status: "stale";
    block?: undefined;
} | {
    status: "missing" | "resolved";
    block: ResolvedBlock | undefined;
};
export interface InspectionKeyframe<T> {
    readonly time: number;
    readonly value: T;
}
/** Deterministic step sampling, independent of wall-clock timers; useful for active states and asset frames. */
export declare function sampleInspectionTimeline<T>(frames: readonly InspectionKeyframe<T>[], time: number, duration: number, loop?: boolean): T;
export declare function inspectionAssetCatalog(definitions: ReadonlyMap<number, BlockDefinition>): {
    id: number;
    name: string;
    textures: {
        front: number;
        back: number;
        top: number;
        bottom: number;
        right: number;
        left: number;
    };
    models: string;
    activeModels: string;
    emissive: boolean;
}[];
/** A caller may supply rules verified against a specific game source/version. No rules are inferred here. */
export interface InspectionSystemProvider {
    readonly gameVersion: string;
    readonly source: string;
    relations(document: InspectionDocument): readonly InspectionRelation[];
}
export declare function inspectFunctionalSystems(document: InspectionDocument, provider: InspectionSystemProvider): {
    relations: InspectionRelation[];
    diagnostics: InspectionDiagnostic[];
    gameVersion: string;
    source: string;
};
export declare function describeInspectionBlock(document: InspectionDocument, ref: BlockReference, definitions: ReadonlyMap<number, BlockDefinition>): {
    entity: import("./model.js").InspectionEntity;
    definition: BlockDefinition | undefined;
    ref: BlockReference;
    state: import("../index.js").SegmentBlockDataLike;
} | undefined;
//# sourceMappingURL=analysis.d.ts.map