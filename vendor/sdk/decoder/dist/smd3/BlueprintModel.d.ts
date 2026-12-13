import type { BlockConfig } from '../config/BlockConfig.js';
import type { BlueprintArchive, SmentEntity } from './SmentParser.js';
import { BlockVolume } from './BlockVolume.js';
/** Explicit catalogue and hierarchy limits for one blueprint model. */
export interface BlueprintModelOptions {
    config?: Pick<BlockConfig, 'getById'>;
    maxEntities?: number;
    maxDepth?: number;
    maxSegments?: number;
}
/** One entity retains its own grid; attachment offsets alone do not represent a full rail transform. */
export declare class BlueprintNode {
    readonly path: string;
    readonly parentPath: string | null;
    readonly entity: SmentEntity;
    readonly blocks: BlockVolume;
    /** Captures the current path; obtain nodes again after changing the hierarchy. */
    constructor(path: string, parentPath: string | null, entity: SmentEntity, blocks: BlockVolume);
    /** JSON-safe stored blocks, retaining entity identity and the decoded offset separately. */
    toJSON(): {
        path: string;
        parentPath: string | null;
        name: string;
        offset: {
            x: number;
            y: number;
            z: number;
        };
        blocks: ReturnType<import('./PlacedBlock.js').PlacedBlock['toJSON']>[];
    };
}
/** An instance-scoped hierarchy over existing models; edits flow through to their document writers. */
export declare class BlueprintModel {
    readonly archive: BlueprintArchive;
    private readonly volume?;
    private readonly maximum;
    private readonly depth;
    private readonly segmentMaximum;
    private readonly config?;
    /** The optional volume factory allows a document to retain original empty-region identities. */
    constructor(archive: BlueprintArchive, options?: BlueprintModelOptions, volume?: ((entity: SmentEntity) => BlockVolume) | undefined);
    /** Builds a fresh bounded hierarchy, rejecting cycles, duplicate paths and incomplete data. */
    nodes(): BlueprintNode[];
    /** Resolves by full path so repeated ATTACHED_0 names in different branches remain unambiguous. */
    find(path: string): BlueprintNode | undefined;
    /** Current non-air block count across every attached entity. */
    get blockCount(): number;
    /** Sparse JSON-safe hierarchy; raw rail metadata remains available on each entity. */
    toJSON(): ReturnType<BlueprintNode['toJSON']>[];
}
