import type { BlockConfig } from '../config/BlockConfig.js';
import type { BlockPosition } from '../objects/ElementPosition.js';
import type { BlockData, Smd3File } from './Smd3Parser.js';
import { BlockState } from './BlockState.js';
import { Segment } from './Segment.js';
import { PlacedBlock } from './PlacedBlock.js';
/** Policies for one live grid; empty region coordinates can come from original filenames. */
export interface BlockVolumeOptions {
    config?: Pick<BlockConfig, 'getById'>;
    maxSegments?: number;
    regionCoordinates?: ReadonlyMap<Smd3File, BlockPosition>;
}
/** Live editor of an entity's region array; use fromFiles for detached ownership. */
export declare class BlockVolume {
    private readonly files;
    private cells;
    private regions;
    private readonly config?;
    private readonly maximum;
    private readonly regionHints;
    /** Binds existing regions; call refresh after raw edits or edits through another live view. */
    constructor(files?: Smd3File[], options?: BlockVolumeOptions);
    /** Creates an independent mutable grid; edits never affect the supplied files. */
    static fromFiles(files: readonly Smd3File[], options?: Omit<BlockVolumeOptions, 'regionCoordinates'>): BlockVolume;
    /** Atomically validates/rebuilds the spatial index; failed refresh leaves the previous index intact. */
    refresh(): this;
    /** Current allocated segment views; the returned array itself is detached. */
    get segments(): readonly Segment[];
    /** Number of allocated 32-cube segments, including empty allocations. */
    get segmentCount(): number;
    /** Live non-air count derived from current cells. */
    get blockCount(): number;
    /** Finds the allocated segment containing a validated entity-grid position. */
    segmentAt(position: BlockPosition): Segment | undefined;
    /** Reads a detached cell value; unallocated positions are canonical air. */
    get(position: BlockPosition): BlockState;
    /** Resolves a positioned snapshot and optional block catalogue entry. */
    blockAt(position: BlockPosition): PlacedBlock;
    /** Sets a complete value, allocating the correct shifted SMD3 region when necessary. */
    set(position: BlockPosition, value: BlockData): this;
    /** Erases a cell while retaining original segment allocations and timestamps. */
    remove(position: BlockPosition): this;
    /** Streams occupied positional snapshots without allocating one model per air cell. */
    entries(includeAir?: boolean): IterableIterator<PlacedBlock>;
    /** Counts each non-air type from content, independently of stale header statistics. */
    countsByType(): ReadonlyMap<number, number>;
    /** Detached region snapshots for existing writers; original physical layouts belong to the document. */
    toFiles(): Smd3File[];
}
