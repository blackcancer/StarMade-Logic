import { type InspectionBlueprintEntityLike, type InspectionBlueprintNode } from './blueprint.js';
import { type SegmentDataLike } from '../starmade/segmentData.js';
/** Structural Decoder stream contract that also works in the browser. */
export interface StarMadeStreamEntity extends Omit<InspectionBlueprintEntityLike, 'segments' | 'children'> {
    readonly kind: 'entity';
    readonly path: string;
    readonly parentPath: string | null;
}
export interface StarMadeStreamSegment {
    readonly kind: 'segment';
    readonly entityPath: string;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly words: Uint32Array;
    readonly headerVersion: number;
    readonly version?: number;
    readonly lastChanged?: bigint | string;
}
export interface StarMadeStreamEnd {
    readonly kind: 'end';
    readonly status: 'complete' | 'partial' | 'error' | 'cancelled';
    readonly diagnostics: readonly unknown[];
}
export type StarMadeBlueprintStreamEvent = StarMadeStreamEntity | StarMadeStreamSegment | StarMadeStreamEnd;
export type StarMadeInspectionStreamEvent = {
    readonly kind: 'entity';
    readonly node: InspectionBlueprintNode;
} | {
    readonly kind: 'segment';
    readonly entityId: string;
    readonly segment: StarMadeStreamedSegment;
    readonly headerVersion: number;
} | {
    readonly kind: 'end';
    readonly status: 'complete';
};
export interface StarMadeStreamedSegment extends SegmentDataLike {
    readonly version?: number;
    readonly lastChanged?: string;
}
export type PackedInspectionEvent = Exclude<StarMadeInspectionStreamEvent, {
    kind: 'segment';
}> | {
    readonly kind: 'segment';
    readonly entityId: string;
    readonly headerVersion: number;
    readonly segment: Omit<StarMadeStreamSegment, 'kind' | 'entityPath' | 'headerVersion'>;
};
export declare function validatePackedSegment(input: Pick<StarMadeStreamSegment, 'words' | 'x' | 'y' | 'z'>): void;
/** Decode only allocated words; air remains sparse. Input words may be transferred after return. */
export declare function segmentFromStarMadeWords(input: Pick<StarMadeStreamSegment, 'x' | 'y' | 'z' | 'words' | 'version' | 'lastChanged'>): StarMadeStreamedSegment;
/** Demand-driven adapter. Retains entity metadata, never segments; early return closes the source. */
export declare function streamStarMadePackedInspection(source: AsyncIterable<StarMadeBlueprintStreamEvent>, signal?: AbortSignal): AsyncGenerator<PackedInspectionEvent>;
export declare function unpackInspectionEvents(events: AsyncIterable<PackedInspectionEvent>): AsyncGenerator<StarMadeInspectionStreamEvent>;
export declare function streamStarMadeInspection(source: AsyncIterable<StarMadeBlueprintStreamEvent>, signal?: AbortSignal): AsyncGenerator<StarMadeInspectionStreamEvent, any, any>;
//# sourceMappingURL=streaming.d.ts.map