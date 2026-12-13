/**
 * @fileoverview Factories
 *
 * Implements StarMade SERIALIZABLE tag factories and registration helpers for typed binary payloads.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { BufferWriter } from '../core/BufferWriter.js';
import type { SerializableTagFactory } from './SerializableTagFactory.js';
import type { SerializableTagElement } from './SerializableTagElement.js';
/**
 * Represents the RawElement model used by StarMade SERIALIZABLE payload handling.
 */
export declare class RawElement implements SerializableTagElement {
    readonly factoryId: number;
    readonly raw: Uint8Array;
    /**
     * Creates a RawElement instance.
     *
     * @param factoryId - Input value for the constructor operation.
     * @param raw - Input value for the constructor operation.
     */
    constructor(factoryId: number, raw: Uint8Array);
    /**
     * Returns FactoryId.
     */
    getFactoryId(): number;
    /**
     * Writes ToTag to the StarMade binary representation.
     *
     * @param w - Input value for the writeToTag operation.
     */
    writeToTag(w: BufferWriter): void;
    /**
     * Builds the diagnostic string representation for this value.
     */
    toString(): string;
}
/**
 * Registers all factories in the global registry.
 * Must be called **before** invoking `readFrom()` on files
 * containing SERIALIZABLE values.
 */
export declare function registerAllFactories(): void;
/** Built-in factory lookup isolated from the legacy global register. */
export declare const BUILTIN_FACTORIES: ReadonlyMap<number, SerializableTagFactory>;
/** Builds an independent native factory registry, with caller extensions overriding built-ins. */
export declare function createTagFactories(extensions?: ReadonlyMap<number, SerializableTagFactory>): ReadonlyMap<number, SerializableTagFactory>;
