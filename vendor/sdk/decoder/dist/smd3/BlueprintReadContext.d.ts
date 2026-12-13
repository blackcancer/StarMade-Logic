/**
 * @fileoverview Per-call blueprint parsing budgets and bounded ZIP extraction.
 *
 * Only stored/deflated unencrypted ZIP entries are accepted. Declared sizes are
 * checked before inflation; actual size and CRC32 are checked after inflation.
 * Recovery never suppresses budget exhaustion and always records omissions.
 *
 * @author InitSysRev
 * @version 1.5.0
 */
import type AdmZip from 'adm-zip';
import type { DecodeDiagnostic } from '../core/DecodeError.js';
import type { TagReadOptions } from '../core/TagParser.js';
import type { Smd3File, Smd3ParseOptions } from './Smd3Parser.js';
/** Budgets are aggregate across one archive, including all attached entities. */
export interface BlueprintParseOptions {
    mode?: 'strict' | 'recover';
    maxInputBytes?: number;
    maxEntryBytes?: number;
    maxTotalBytes?: number;
    maxEntries?: number;
    maxEntities?: number;
    maxDepth?: number;
    maxBlocks?: number;
    /** Aggregate Tag nodes, FINISH markers and SERIALIZABLE items across all metadata. */
    maxTagNodes?: number;
    /** Per-operation registry used when decoding blueprint metadata Tags. */
    tagFactories?: TagReadOptions['factories'];
    segmentOptions?: Omit<Smd3ParseOptions, 'mode' | 'maxBlocks'>;
}
/** Shared parsing context; instantiate once per archive or folder operation. */
export declare class BlueprintReadContext {
    private readonly options;
    readonly mode: 'strict' | 'recover';
    readonly diagnostics: DecodeDiagnostic[];
    readonly maxInputBytes: number;
    readonly maxEntryBytes: number;
    readonly maxTotalBytes: number;
    readonly maxEntries: number;
    readonly maxEntities: number;
    readonly maxDepth: number;
    readonly maxBlocks: number;
    /** Nested GZIP Tags share the same byte allowance as archive/folder entries. */
    readonly tagOptions: TagReadOptions;
    private readonly byteBudget;
    private blocks;
    private entities;
    private files;
    /**
     * Creates validated budgets with conservative configurable defaults.
     * @param options - Operation-local budgets and strict/recovery policy.
     * @throws {DecodeError} For invalid options.
     */
    constructor(options?: BlueprintParseOptions);
    /**
     * Accounts for an entity before descending into its children.
     * @param depth - Root depth is zero.
     * @throws {DecodeError} If an entity or depth limit is exceeded.
     */
    enterEntity(depth: number): void;
    /**
     * Charges bytes before allocation or decompression.
     * @param size - Declared or filesystem byte length.
     * @throws {DecodeError} If an entry or aggregate byte budget is exceeded.
     */
    chargeBytes(size: number): void;
    /**
     * Runs one record operation, reporting every recovery omission.
     * @param path - Relative source path.
     * @param operation - Read/parse operation.
     * @param fallback - Value returned only in recovery mode after a failure.
     * @returns The decoded value, or explicit recovery fallback.
     * @throws {DecodeError} In strict mode or on any budget exhaustion.
     */
    attempt<T>(path: string, operation: () => T, fallback: T): T;
    /**
     * Checks the ZIP central directory before AdmZip allocates entry objects.
     * @param bytes - Complete archive bytes.
     * @throws {DecodeError} For invalid directories, unsupported ZIP64/multi-disk archives or entry-budget exhaustion.
     */
    preflightArchive(bytes: Buffer): void;
    /**
     * Charges one filesystem input file before opening it.
     * @throws {DecodeError} If the per-operation file count is exceeded.
     */
    chargeFile(): void;
    /**
     * Validates a ZIP inventory before any entry is decompressed.
     * @param entries - Complete central directory entries.
     * @throws {DecodeError} For duplicate, unsafe or oversized paths/entries.
     */
    validateEntries(entries: AdmZip.IZipEntry[]): void;
    /**
     * Inflates an entry with a hard output bound and verifies its checksum.
     * @param entry - An unmodified ZIP entry validated by validateEntries.
     * @returns Exact entry contents.
     * @throws {DecodeError} For unsupported compression, invalid CRC/length, or a budget limit.
     */
    readZipEntry(entry: AdmZip.IZipEntry): Buffer;
    /**
     * Decodes a region while sharing the archive-wide block budget.
     * @param data - Region bytes.
     * @param path - Relative entry path for diagnostics.
     * @returns The region, including completeness flags in recovery mode.
     * @throws {DecodeError} For strict failures or block-budget exhaustion.
     */
    readSegments(data: Buffer, path: string): Smd3File;
}
