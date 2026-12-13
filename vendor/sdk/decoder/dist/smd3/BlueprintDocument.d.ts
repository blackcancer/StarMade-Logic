import { BlueprintArchive, BlueprintEntity } from './SmentParser.js';
import type { SmentEntity } from './SmentParser.js';
import type { BlueprintParseOptions } from './BlueprintReadContext.js';
import type { BlockConfig } from '../config/BlockConfig.js';
import { BlockVolume } from './BlockVolume.js';
import { BlueprintModel } from './BlueprintModel.js';
/** Files use ZIP paths including the blueprint root; null represents a directory. */
export type BlueprintFileMap = ReadonlyMap<string, Buffer | null>;
/** Output uses the same finite resource limits as input; replacement is explicit. */
export interface BlueprintWriteOptions extends BlueprintParseOptions {
    overwrite?: boolean;
}
/** Internal entry point for SDK patches on an exclusively owned archive. */
export declare const renderBlockPatch: unique symbol;
/** A document owns original bytes and exposes an editable complete blueprint tree. */
export declare class BlueprintDocument {
    private readonly options;
    private readonly zip?;
    readonly archive: BlueprintArchive;
    private readonly original;
    private readonly sources;
    private readonly byEntity;
    private readonly extraEdits;
    private readonly rootName;
    /** Captures a validated file inventory and parses all modelled resources. */
    private constructor();
    /** Reads an archive, retaining ZIP metadata, compressed entries and all ancillary files. */
    static fromSment(data: Buffer | Uint8Array, options?: BlueprintParseOptions): BlueprintDocument;
    /** Snapshots a folder in memory; no later export depends on the source directory. */
    static fromFolder(folderPath: string, options?: BlueprintParseOptions): BlueprintDocument;
    /** Builds a document from a complete caller-created model using the canonical writers. */
    static fromArchive(archive: BlueprintArchive, options?: BlueprintParseOptions): BlueprintDocument;
    /** Provides the editable root; offsets and aggregate counters are derived views. */
    get root(): BlueprintEntity;
    /** Opens a live block grid, retaining source region names, empty allocations and document bytes. */
    blocks(entity?: SmentEntity, config?: Pick<BlockConfig, 'getById'>): BlockVolume;
    /** Bounded hierarchy with instance-scoped block definitions and per-entity live grids. */
    model(config?: Pick<BlockConfig, 'getById'>): BlueprintModel;
    /** Returns detached current file contents, including unknown files and empty directories. */
    get files(): Map<string, Buffer | null>;
    /** Adds or replaces an ancillary file using a path relative to the blueprint root. */
    setFile(relativePath: string, data: Buffer | Uint8Array): this;
    /** Removes an ancillary file; modelled resources must be edited through the tree. */
    removeFile(relativePath: string): this;
    /** Prevents raw-file edits from silently overriding the editable domain model. */
    private checkExtraPath;
    /** Renders only changed resources, preserving original bytes for all others. */
    toFiles(options?: BlueprintParseOptions): Map<string, Buffer | null>;
    /** Rebinds a folder's root name without mutating the caller's model. */
    private renderFiles;
    /** Renders the archive once. Only block cells can have changed in this private transaction. */
    [renderBlockPatch](): {
        output: Buffer<ArrayBufferLike>;
        resources: string[];
    };
    /** Returns the exact original ZIP when unchanged, otherwise reuses intact ZIP records. */
    toBuffer(options?: BlueprintParseOptions): Buffer;
    /** Publishes a staged directory; replacing an existing destination requires overwrite. */
    writeFolder(targetDirectory: string, options?: BlueprintWriteOptions): void;
}
/** Reads a complete .sment document suitable for lossless editing and export. */
export declare function readBlueprintDocument(data: Buffer | Uint8Array, options?: BlueprintParseOptions): BlueprintDocument;
/** Reads all resources from an unpacked blueprint, including ancillary files. */
export declare function readBlueprintFolderDocument(folderPath: string, options?: BlueprintParseOptions): BlueprintDocument;
/** Writes a lossless document or a canonical complete blueprint model as .sment bytes. */
export declare function writeSment(input: BlueprintDocument | BlueprintArchive, options?: BlueprintParseOptions): Buffer;
/** Writes a complete blueprint folder; targetDirectory is the new root directory itself. */
export declare function writeBlueprintFolder(input: BlueprintDocument | BlueprintArchive, targetDirectory: string, options?: BlueprintWriteOptions): void;
