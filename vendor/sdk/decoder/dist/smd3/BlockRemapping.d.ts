/** @fileoverview Preview namespace-based block ID translation between installations. */
import type { BlockConfig } from '../config/BlockConfig.js';
import type { BlueprintModMappings } from './BlueprintModMappings.js';
/** Inputs describe one installation's numeric IDs and stable names. */
export interface BlockIdTable {
    readonly mods?: BlueprintModMappings;
    readonly config?: Pick<BlockConfig, 'getById' | 'getByTypeName'>;
}
/** Each source ID has a proposed destination or an explicit unresolved reason. */
export type BlockIdResolution = {
    readonly sourceId: number;
    readonly name: string | null;
} & ({
    readonly status: 'matched';
    readonly targetId: number;
} | {
    readonly status: 'collision';
    readonly targetId: number;
} | {
    readonly status: 'missing-source' | 'missing-target';
});
/** Proposes mappings without applying them or falling back to an equal numeric ID. */
export declare function planBlockIdRemap(ids: Iterable<number>, source: BlockIdTable, target: BlockIdTable): BlockIdResolution[];
