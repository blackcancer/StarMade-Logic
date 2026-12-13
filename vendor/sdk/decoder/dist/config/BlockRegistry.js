/**
 * @fileoverview Runtime Block Definition Registry
 *
 * Provides process-wide lookup helpers for block names, definitions, and numeric properties used by enriched views.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Represents the BlockRegistry model used by StarMade configuration loading, editing, and metadata enrichment.
 */
export class BlockRegistry {
    static _config = null;
    /** Initializes the global registry. This may be called multiple times. */
    static init(config) {
        BlockRegistry._config = config;
    }
    /** Returns true when the registry has been initialized. */
    static get isInitialized() { return BlockRegistry._config !== null; }
    /** Returns the BlockDefinition for an ID, or null when the ID is unknown. */
    static get(id) {
        return BlockRegistry._config?.getById(id) ?? null;
    }
    /** Returns the block name for an ID, or "block#id" when the ID is unknown. */
    static getName(id) {
        return BlockRegistry._config?.getById(id)?.name ?? `block#${id}`;
    }
    /** Returns the block hit points, or null when the ID is unknown. */
    static getHp(id) {
        return BlockRegistry._config?.getById(id)?.hp ?? null;
    }
    /** Returns the block mass, or null when the ID is unknown. */
    static getMass(id) {
        return BlockRegistry._config?.getById(id)?.mass ?? null;
    }
    /** Returns the block price, or null when the ID is unknown. */
    static getPrice(id) {
        return BlockRegistry._config?.getById(id)?.price ?? null;
    }
    /** Resets the registry, primarily for tests. */
    static reset() {
        BlockRegistry._config = null;
    }
}
