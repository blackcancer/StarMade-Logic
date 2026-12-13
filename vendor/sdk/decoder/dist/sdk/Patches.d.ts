import { BlockConfig, BlockDefinition, type BlockDefinitionUpdate } from '../config/BlockConfig.js';
import { Inventory, ItemStack, type ItemStackJSON } from '../objects/components/Inventory.js';
import type { BlockPosition } from '../objects/ElementPosition.js';
import type { BlueprintParseOptions } from '../smd3/BlueprintReadContext.js';
import type { BlockData } from '../smd3/Smd3Parser.js';
import { type BlueprintReferenceIssue } from '../smd3/BlueprintValidation.js';
import type { BlockDefinitionFields } from '../config/BlockConfig.js';
import type { BlockIdResolution } from '../smd3/BlockRemapping.js';
/** Checks the actual storage read by the caller before returning an independent prepared output. */
export interface PreparedPatch<T, C> {
    /** Hex SHA-256 of the bytes representing the source revision. */
    readonly expectedRevision: string;
    /** Detached before/after preview for the effective changes. */
    readonly changes: readonly C[];
    /**
     * Applies the prepared revision if the supplied source still matches.
     * @param current - Latest source bytes or immutable model.
     * @returns Prepared output. Byte-backed output is a detached copy.
     * @throws {DecodeError} With `E_CONFLICT` if the revision changed.
     */
    apply(current: T): T;
}
/** Hex SHA-256 identity for compare-and-swap storage adapters. */
export declare function documentRevision(bytes: Uint8Array): string;
/**
 * Replaces one existing file after checking its revision under a cooperative SDK writer lock.
 * @param filename - Destination file. The enclosing path must resolve without symbolic links.
 * @param patch - Prepared byte patch carrying the expected source revision.
 * @param maxBytes - Maximum input and output size, default 256 MiB.
 * @throws {DecodeError} For revision conflicts, unsupported paths or resource limits.
 * @throws {Error} For filesystem errors. The lock coordinates SDK writers.
 */
export declare function publishDocumentPatch(filename: string, patch: PreparedPatch<Uint8Array, unknown>, maxBytes?: number): void;
/** A slot replacement or removal, preserving metadata payloads in the resulting inventory. */
export interface InventorySlotEdit {
    readonly slot: number;
    readonly item: ItemStack | null;
}
/** Validates and stages a batch of immutable slot replacements. */
export declare function prepareInventoryPatch(inventory: Inventory, edits: Iterable<InventorySlotEdit>, maxEdits?: number): PreparedPatch<Inventory, {
    slot: number;
    before: ItemStackJSON | null;
    after: ItemStackJSON | null;
}>;
/** Update, insert or remove a block definition by stable ID. */
export interface CatalogueEdit {
    readonly id: number;
    readonly update: BlockDefinitionUpdate | BlockDefinition | null;
}
/** Detached before/after fields for one catalogue entry. */
export interface CatalogueChange {
    readonly id: number;
    readonly before: BlockDefinitionFields | null;
    readonly after: BlockDefinitionFields | null;
}
/** Stages catalogue changes through the existing immutable model and duplicate checks. */
export declare function prepareCataloguePatch(catalogue: BlockConfig, edits: Iterable<CatalogueEdit>, maxEdits?: number): PreparedPatch<BlockConfig, CatalogueChange>;
/** Explicit entity-local cell replacement. */
export interface BlueprintBlockEdit {
    readonly entityPath: string;
    readonly position: BlockPosition;
    readonly block: BlockData;
}
/** Buffer patch with changed resources and a preview of the resulting cross-references. */
export interface PreparedBlueprintPatch extends PreparedPatch<Uint8Array, {
    entityPath: string;
    position: BlockPosition;
    before: number;
    after: number;
}> {
    readonly resources: readonly string[];
    readonly diagnostics: readonly BlueprintReferenceIssue[];
}
/** Limits for staged blueprint archive edits and their cross-reference report. */
export interface BlueprintPatchOptions extends BlueprintParseOptions {
    maxEdits?: number;
    config?: Pick<BlockConfig, 'getById'>;
}
/**
 * Stages a complete archive update through the sector- and ZIP-preserving writers.
 * @param source - Original .sment bytes.
 * @param edits - Entity-local block replacements, processed in iteration order.
 * @param options - Archive limits, an edit limit and an optional block catalogue.
 * @returns A byte patch with its resource, block and cross-reference previews.
 */
export declare function prepareBlueprintPatch(source: Uint8Array, edits: Iterable<BlueprintBlockEdit>, options?: BlueprintPatchOptions): PreparedBlueprintPatch;
/**
 * Stages explicitly approved mappings for occupied blueprint cells.
 * @param source - Original .sment bytes.
 * @param approved - Resolved, unique mappings returned by block ID planning.
 * @param options - Archive limits, an edit limit and an optional destination catalogue.
 * @returns A geometry patch. Changed control references are reported in its diagnostics.
 */
export declare function prepareBlueprintBlockRemap(source: Uint8Array, approved: Iterable<BlockIdResolution>, options?: BlueprintPatchOptions): PreparedBlueprintPatch;
