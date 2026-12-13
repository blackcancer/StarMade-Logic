/** @fileoverview Private immutable Tag storage shared by entity format models. */
import { Tag } from './Tag.js';
import { TagType } from './TagType.js';
import { type TagDocument, type TagReadOptions } from './TagParser.js';
/** Only a fresh internal read may reuse the document's initial validation. */
declare const fresh: unique symbol;
/** Validated detached root and an optional original file envelope. */
export declare class TagModelFile {
    private readonly document?;
    private readonly bytes;
    private readonly originalBytes;
    private readonly encodedFile;
    readonly options: TagReadOptions;
    /** Validates and snapshots a supplied tree; only an explicit file read has a source envelope. */
    constructor(root: Tag, options?: TagReadOptions, document?: TagDocument | undefined, originalBytes?: Buffer | typeof fresh);
    /** Complete detached tree, safe to edit without mutating the source model. */
    get root(): Tag;
    /** Original representation for restoring legacy scalar types and noncanonical boolean bytes after a revert. */
    get originalRoot(): Tag;
    /** Returns a validated revision carrying the original envelope and limits. */
    withRoot(root: Tag): TagModelFile;
    /** Emits an unchanged source exactly and preserves its envelope after edits. */
    toBuffer(): Buffer;
    /** Reads once with shared budgets, then uses local limits for internal copies. */
    static fromBuffer(data: Uint8Array, options?: TagReadOptions): TagModelFile;
}
/**
 * Builds a mutable intermediate tree, retaining a known slot's name and checking its old type.
 * Unchanged and replacement values may share Tag payloads until TagModelFile.withRoot validates
 * and snapshots the revision; this low-level operation does not publish an immutable model.
 */
export declare function replaceTagField(root: Tag, index: number, value: Tag, accepted?: readonly TagType[]): Tag;
export {};
