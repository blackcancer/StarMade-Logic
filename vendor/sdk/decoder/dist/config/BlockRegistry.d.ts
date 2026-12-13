/**
 * @fileoverview Runtime Block Definition Registry
 *
 * Provides process-wide lookup helpers for block names, definitions, and numeric properties used by enriched views.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Global BlockDefinition registry.
 *
 * This optional singleton lets any class carrying StarMade block type IDs
 * resolve names and numeric properties once a BlockConfig has been loaded.
 *
 * Usage:
 *   BlockRegistry.init(BlockConfig.load(cfg));
 *   const name = BlockRegistry.getName(1);  // → "Ship Core"
 *
 * Without initialization, BlockRegistry.getName(id) safely returns "block#id".
 */
import type { BlockConfig, BlockDefinition } from './BlockConfig.js';
/**
 * Represents the BlockRegistry model used by StarMade configuration loading, editing, and metadata enrichment.
 */
export declare class BlockRegistry {
    private static _config;
    /** Initializes the global registry. This may be called multiple times. */
    static init(config: BlockConfig): void;
    /** Returns true when the registry has been initialized. */
    static get isInitialized(): boolean;
    /** Returns the BlockDefinition for an ID, or null when the ID is unknown. */
    static get(id: number): BlockDefinition | null;
    /** Returns the block name for an ID, or "block#id" when the ID is unknown. */
    static getName(id: number): string;
    /** Returns the block hit points, or null when the ID is unknown. */
    static getHp(id: number): number | null;
    /** Returns the block mass, or null when the ID is unknown. */
    static getMass(id: number): number | null;
    /** Returns the block price, or null when the ID is unknown. */
    static getPrice(id: number): number | null;
    /** Resets the registry, primarily for tests. */
    static reset(): void;
}
