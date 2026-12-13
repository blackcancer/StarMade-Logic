import { type StarMadeDisplayText } from '../starmade/displayText.js';
import type { SegmentDataLike } from '../starmade/segmentData.js';
import type { BlueprintControllerLike } from './functional.js';
import { type StarMadeMatrix4f } from '../starmade/docking.js';
import { InspectionDocument, type BlockPosition } from './model.js';
interface Offset {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}
export interface RailRequest {
    readonly rail: {
        readonly position: Offset;
        readonly type?: number;
        readonly orientation?: number;
    } | null;
    readonly docked: {
        readonly position: Offset;
        readonly type?: number;
        readonly orientation?: number;
    } | null;
    readonly railTransform?: StarMadeMatrix4f | null;
    readonly dockedTransform?: StarMadeMatrix4f | null;
}
export interface InspectionBlueprintEntityLike {
    readonly name: string;
    readonly offset?: Offset;
    readonly worldOffset?: Offset;
    readonly segments: readonly {
        readonly headerVersion: number;
        readonly usedSlots: number;
        readonly segments: readonly (SegmentDataLike & {
            readonly version?: number;
            readonly lastChanged?: bigint | string | number;
        })[];
    }[];
    readonly children: readonly InspectionBlueprintEntityLike[];
    readonly logic?: {
        readonly controllers: readonly BlueprintControllerLike[];
    } | null;
    readonly meta?: {
        readonly manager?: unknown;
        readonly childTransforms: readonly {
            readonly name: string;
            readonly mode: 'rail' | 'docking';
            readonly offset: Offset;
        }[];
        readonly railChildren: readonly {
            readonly name: string;
            readonly request: RailRequest | null;
        }[];
    } | null;
}
export interface InspectionBlueprintNode {
    readonly id: string;
    readonly parentId?: string;
    readonly name: string;
    readonly label: string;
    readonly offset: BlockPosition;
    readonly localOffset: BlockPosition;
    readonly headerVersion: number;
    readonly usedSlots: number;
    readonly segments: readonly SegmentDataLike[];
    readonly controllers: readonly BlueprintControllerLike[];
    readonly displayTexts?: readonly StarMadeDisplayText[];
    readonly docking: {
        readonly mode: 'rail' | 'docking' | 'unknown';
        readonly parentConnector: BlockPosition | null;
        readonly childConnector: BlockPosition | null;
        readonly rawRailRequest: RailRequest | null;
    } | null;
}
/** Keep every attachment, including empty intermediate parents. Paths are scoped to this import snapshot. */
export declare function inspectionBlueprintEntities(root: InspectionBlueprintEntityLike, rootId: string): InspectionBlueprintNode[];
/** Select an entity together with arbitrarily deep sub-dockings. */
export declare function inspectionSubtree(document: InspectionDocument, entityId: string): ReadonlySet<string>;
export declare function inspectEntityHierarchy(document: InspectionDocument): {
    id: string;
    parentId: string | undefined;
    depth: number;
    blockCount: number;
    subtreeBlockCount: number;
    children: string[];
}[];
/** Build an inspection snapshot using saved rail poses. Unsupported/missing poses are explicit diagnostics. */
export declare function inspectionDocumentFromBlueprint(nodes: readonly InspectionBlueprintNode[], definitions: ReadonlyMap<number, {
    readonly blockStyle: number;
}>, documentId: string): {
    document: InspectionDocument;
    diagnostics: {
        entityId: string;
        code: "attachment-offset-fallback";
        message: string;
    }[];
};
export {};
//# sourceMappingURL=blueprint.d.ts.map