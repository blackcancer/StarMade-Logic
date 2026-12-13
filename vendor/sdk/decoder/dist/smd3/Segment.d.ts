import type { BlockConfig } from '../config/BlockConfig.js';
import type { BlockPosition } from '../objects/ElementPosition.js';
import type { BlockData, SegmentData } from './Smd3Parser.js';
import { BlockState } from './BlockState.js';
import { PlacedBlock } from './PlacedBlock.js';
/** Segment model; fromData copies, while attach explicitly edits an existing decoder model. */
export declare class Segment {
    private data;
    private count;
    /** Creates an independent empty segment at an aligned entity-grid origin. */
    constructor(origin?: BlockPosition);
    /** Copies input blocks; changes never mutate the caller's original segment. */
    static fromData(data: SegmentData): Segment;
    /** Creates a live editor; recreate it after raw edits or edits through another view of the same data. */
    static attach(data: SegmentData): Segment;
    /** Origin x in entity-grid coordinates. */
    get x(): number;
    /** Origin y in entity-grid coordinates. */
    get y(): number;
    /** Origin z in entity-grid coordinates. */
    get z(): number;
    /** Content-derived non-air count, maintained by this editor; external edits require a new view. */
    get blockCount(): number;
    /** Source segment version; writers control format migration. */
    get version(): number;
    /** Exact signed 64-bit timestamp. */
    get lastChanged(): bigint;
    /** Sets an explicit edit timestamp; reading and editing cells never changes time implicitly. */
    setTimestamp(timestamp: bigint): this;
    /** Reads an immutable cell snapshot using local coordinates. */
    get(x: number, y: number, z: number): BlockState;
    /** Copies a complete block into a local cell and updates the derived count. */
    set(x: number, y: number, z: number, block: BlockData): this;
    /** Streams occupied cells by default; catalogue resolution is explicit and instance-scoped. */
    entries(config?: Pick<BlockConfig, 'getById'>, includeAir?: boolean): IterableIterator<PlacedBlock>;
    /** Accumulates occupied types without materializing positions or block objects. */
    countTypesInto(counts: Map<number, number>): void;
    /** Detached packed words suitable for typed-array consumers and worker transfers. */
    toPackedWords(): Uint32Array;
    /** Detached plain decoder/renderer model, including a refreshed block count. */
    toData(): SegmentData;
    /** JSON-safe packed cell data; timestamps remain exact decimal strings. */
    toJSON(): {
        x: number;
        y: number;
        z: number;
        version: number;
        lastChanged: string;
        words: number[];
    };
    /** Validates aligned origins independently from serialization. */
    private static checkOrigin;
    /** Validates a real bigint, avoiding coercion and truncation. */
    private static checkTimestamp;
}
