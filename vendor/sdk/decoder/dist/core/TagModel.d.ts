/** @fileoverview Private source snapshots for field-preserving immutable Tag model edits. */
import { Tag } from './Tag.js';
import { type TagReadOptions } from './TagParser.js';
/** A field projection maps actual wire positions to their current semantic values. */
export type TagModelFields = ReadonlyMap<number, Tag>;
/** Copies and validates complete Tag graphs through the bounded binary codec. */
export declare function copyTagModel(tag: Tag, options?: TagReadOptions): Tag;
/** Internal copies retain traversal limits without charging the caller's shared read counters twice. */
export declare function tagModelOptions(options?: TagReadOptions): TagReadOptions;
/** Captures the source and semantic baseline without retaining mutable caller references. */
export declare function rememberTagModel(model: object, tag: Tag, fields: TagModelFields, options?: TagReadOptions): void;
/** Preserves source metadata when an immutable update creates another model. */
export declare function inheritTagModel<T extends object>(source: object, target: T): T;
/** Patches changed known fields while preserving names, original types and all unmodelled slots. */
export declare function renderTagModel(model: object, fields: TagModelFields, initial: Tag, options?: TagReadOptions): Tag;
