/**
 * @fileoverview Tag Parser
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import { Tag } from './Tag.js';
import type { SerializableTagFactory } from '../serializable/SerializableTagFactory.js';
/** Limits shared by Tag reads and validation before writing. */
export interface TagReadOptions {
    maxInputBytes?: number;
    maxInflatedBytes?: number;
    maxDepth?: number;
    maxNodes?: number;
    maxListLength?: number;
    /** Shared remaining GZIP output bytes across nested files; plain input is not debited. */
    sharedInflationBudget?: {
        remainingBytes: number;
    };
    /** Shared traversal allowance across nested files, including SERIALIZABLE items and FINISH. */
    sharedNodeBudget?: {
        remainingNodes: number;
    };
    /** Root-only API accepts legacy trailing bytes by default; TagDocument preserves them. */
    allowTrailingBytes?: boolean;
    /** Per-read registry; when supplied, the legacy global registry is not consulted. */
    factories?: ReadonlyMap<number, SerializableTagFactory>;
}
/**
 * Parses a root Tag with bounded decompression and recursive traversal.
 * @param data - Save-file bytes, optionally GZIP compressed.
 * @param options - Per-call limits; defaults to 256 MiB input/output and depth 64.
 * @returns The root Tag only; use readTagDocument to preserve the file envelope.
 * @throws {DecodeError} For resource limits or disallowed trailing bytes.
 * @throws {Error} For invalid binary values, malformed UTF or missing factories.
 * @remarks writeTo is a canonical root serializer, not a byte-exact file editor.
 */
export declare function readFrom(data: Buffer | Uint8Array, options?: TagReadOptions): Tag;
/** Internal snapshot for a newly opened, unexposed TagDocument. */
export declare const initialTagSnapshot: unique symbol;
/**
 * A save-file envelope that preserves legacy trailing data and original bytes.
 * Unchanged documents are returned byte-for-byte, including GZIP headers. Edits
 * preserve the envelope kind/version and trailing bytes, but recompress GZIP.
 */
export declare class TagDocument {
    private readonly original;
    private readonly canonical;
    private readonly trailing;
    readonly root: Tag;
    readonly compressed: boolean;
    readonly version: number | null;
    private readonly options;
    /**
     * Parses and snapshots a complete document.
     * @param data - Original file contents.
     * @param options - Resource budgets applied to reading and later writing.
     * @throws {Error} For invalid input or resource exhaustion.
     */
    constructor(data: Buffer | Uint8Array, options?: TagReadOptions);
    /** Copies the already validated initial canonical root and its exact file envelope. */
    [initialTagSnapshot](): {
        bytes: Buffer<ArrayBuffer>;
        encoded: Buffer<ArrayBuffer>;
    };
    /** @returns A defensive copy of the bytes following the root Tag. */
    get trailingData(): Buffer;
    /**
     * Saves the original or an edited root while preserving its file envelope.
     * @param root - Replacement root, or the document's root by default.
     * @returns A new buffer; no input buffer is modified.
     * @throws {Error} For an invalid tree or an exceeded output budget.
     */
    toBuffer(root?: Tag): Buffer;
}
/**
 * Opens an envelope-preserving save-file editor.
 * @param data - Complete save-file bytes.
 * @param options - Per-document resource limits.
 * @returns A document supporting byte-exact unmodified output.
 * @throws {Error} For invalid input or resource exhaustion.
 */
export declare function readTagDocument(data: Buffer | Uint8Array, options?: TagReadOptions): TagDocument;
/**
 * Serializes a root tag to a binary buffer.
 * Writes a canonical short version=0 followed by the tag.
 * @param tag - Root to serialize.
 * @param options - Tree and output byte budgets.
 * @returns Canonical uncompressed bytes. Use TagDocument to preserve a file envelope.
 * @throws {Error} For malformed trees, cycles, invalid values or budget exhaustion.
 */
export declare function writeTo(tag: Tag, options?: TagReadOptions): Buffer;
