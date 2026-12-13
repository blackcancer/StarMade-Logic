import { type DecodeDiagnostic } from '../core/DecodeError.js';
import { type FormatLimits } from '../core/FormatLimits.js';
import { type TagReadOptions } from '../core/TagParser.js';
import { BlockConfig } from '../config/BlockConfig.js';
import { ServerConfig } from '../config/ServerConfig.js';
import { XmlConfigDocument } from '../config/XmlConfigDocument.js';
import { SubtitleDocument } from '../config/SubtitleDocument.js';
import { SystemNamesDocument } from '../config/SystemNamesDocument.js';
import { WorldSeedDocument } from '../db/WorldSeedDocument.js';
import { PersistentObjectDocument } from '../db/PersistentObjectDocument.js';
import { Catalog } from '../objects/Catalog.js';
import { FactionManager } from '../objects/Factions.js';
import { ChatChannelManager } from '../objects/ChatChannels.js';
import { NPCFactionManager, SimulationState } from '../objects/Simulation.js';
import { TradingManager } from '../objects/Trading.js';
import { FloatingItemsArchive } from '../objects/FloatingItems.js';
import { PlayerStateEntity } from '../objects/entities/PlayerStateEntity.js';
import { PlayerCharacterEntity } from '../objects/entities/PlayerCharacterEntity.js';
import { FloatingRock, Ship, ShopSpaceStation, SpaceStation } from '../objects/entities/Ships.js';
import { BlueprintDocument } from '../smd3/BlueprintDocument.js';
import type { BlueprintParseOptions } from '../smd3/BlueprintReadContext.js';
import { BlueprintModMappings } from '../smd3/BlueprintModMappings.js';
import { Smd3Document } from '../smd3/Smd3Document.js';
import { SkinDocument } from '../skin/SkinDocument.js';
/** Independent limits for dispatch and for the selected format's decoder. */
export interface OpenDocumentOptions<F extends DocumentFormat = DocumentFormat> extends DocumentLimits {
    /** Overrides discovery and narrows the returned document type. */
    format?: F;
}
/** Configuration shared by document codecs after format selection. */
interface DocumentLimits {
    /** Format hint for byte inputs, or an alternate name for path discovery. */
    filename?: string;
    /** File size or aggregate folder size in bytes, default 256 MiB. */
    maxInputBytes?: number;
    /** Resource limits forwarded to codecs using the common format budgets. */
    formats?: FormatLimits;
    /** Tag decoding limits and custom SERIALIZABLE factory extensions. */
    tags?: TagReadOptions;
    /** Archive and folder budgets, plus per-region and metadata options. */
    blueprint?: BlueprintParseOptions;
    /** Name-to-ID mappings for XML configurations with symbolic block types. */
    blockTypes?: Map<string, number>;
}
/** Internal input shared by the format table. */
interface Input {
    bytes: Buffer;
    folder: string;
    options: DocumentLimits;
    tags: TagReadOptions;
    blueprint: BlueprintParseOptions;
}
/** Format-specific readers remain the sole authority on validation. */
declare const codecs: {
    tag: (input: Input) => {
        document: import("../core/TagParser.js").TagDocument;
        toBuffer: (revision?: import("../core/TagParser.js").TagDocument) => Buffer<ArrayBufferLike>;
    };
    faction: (input: Input) => {
        document: FactionManager;
        toBuffer: (revision?: FactionManager) => Buffer<ArrayBufferLike>;
    };
    catalog: (input: Input) => {
        document: Catalog;
        toBuffer: (revision?: Catalog) => Buffer<ArrayBufferLike>;
    };
    trading: (input: Input) => {
        document: TradingManager;
        toBuffer: (revision?: TradingManager) => Buffer<ArrayBufferLike>;
    };
    'chat-channels': (input: Input) => {
        document: ChatChannelManager;
        toBuffer: (revision?: ChatChannelManager) => Buffer<ArrayBufferLike>;
    };
    'npc-factions': (input: Input) => {
        document: NPCFactionManager;
        toBuffer: (revision?: NPCFactionManager) => Buffer<ArrayBufferLike>;
    };
    simulation: (input: Input) => {
        document: SimulationState;
        toBuffer: (revision?: SimulationState) => Buffer<ArrayBufferLike>;
    };
    'player-state': (input: Input) => {
        document: PlayerStateEntity;
        toBuffer: (revision?: PlayerStateEntity) => Buffer<ArrayBufferLike>;
    };
    'player-character': (input: Input) => {
        document: PlayerCharacterEntity;
        toBuffer: (revision?: PlayerCharacterEntity) => Buffer<ArrayBufferLike>;
    };
    ship: (input: Input) => {
        document: Ship;
        toBuffer: (revision?: Ship) => Buffer<ArrayBufferLike>;
    };
    station: (input: Input) => {
        document: SpaceStation;
        toBuffer: (revision?: SpaceStation) => Buffer<ArrayBufferLike>;
    };
    'shop-station': (input: Input) => {
        document: ShopSpaceStation;
        toBuffer: (revision?: ShopSpaceStation) => Buffer<ArrayBufferLike>;
    };
    'floating-rock': (input: Input) => {
        document: FloatingRock;
        toBuffer: (revision?: FloatingRock) => Buffer<ArrayBufferLike>;
    };
    'floating-items': (input: Input) => {
        document: FloatingItemsArchive;
        toBuffer: (revision?: FloatingItemsArchive) => Buffer<ArrayBufferLike>;
    };
    sment: (input: Input) => {
        document: BlueprintDocument;
        toBuffer: (revision?: BlueprintDocument) => Buffer<ArrayBufferLike>;
    };
    'blueprint-folder': (input: Input) => {
        document: BlueprintDocument;
        toBuffer: (revision?: BlueprintDocument) => Buffer<ArrayBufferLike>;
    };
    smd3: (input: Input) => {
        document: Smd3Document;
        toBuffer: (revision?: Smd3Document) => Buffer<ArrayBufferLike>;
    };
    smbph: (input: Input) => {
        document: import("../smd3/SmentParser.js").BlueprintHeader;
        toBuffer: (revision?: import("../smd3/SmentParser.js").BlueprintHeader) => Buffer<ArrayBufferLike>;
    };
    smbpl: (input: Input) => {
        document: import("../smd3/SmbplParser.js").BlueprintLogic;
        toBuffer: (revision?: import("../smd3/SmbplParser.js").BlueprintLogic) => Buffer<ArrayBufferLike>;
    };
    smbpm: (input: Input) => {
        document: import("../smd3/SmbpmParser.js").BlueprintMeta;
        toBuffer: (revision?: import("../smd3/SmbpmParser.js").BlueprintMeta) => Buffer<ArrayBufferLike>;
    };
    smbmm: (input: Input) => {
        document: BlueprintModMappings;
        toBuffer: (revision?: BlueprintModMappings) => Buffer<ArrayBufferLike>;
    };
    smtpl: (input: Input) => {
        document: import("../smd3/SmtplParser.js").SmtplFile;
        toBuffer: (revision?: import("../smd3/SmtplParser.js").SmtplFile) => Buffer<ArrayBufferLike>;
    };
    smskin: (input: Input) => {
        document: SkinDocument;
        toBuffer: (revision?: SkinDocument) => Buffer<ArrayBufferLike>;
    };
    seed: (input: Input) => {
        document: WorldSeedDocument;
        toBuffer: (revision?: WorldSeedDocument) => Buffer<ArrayBufferLike>;
    };
    smdat: (input: Input) => {
        document: PersistentObjectDocument;
        toBuffer: (revision?: PersistentObjectDocument) => Buffer<ArrayBufferLike>;
    };
    sbv: (input: Input) => {
        document: SubtitleDocument;
        toBuffer: (revision?: SubtitleDocument) => Buffer<ArrayBufferLike>;
    };
    'system-names': (input: Input) => {
        document: SystemNamesDocument;
        toBuffer: (revision?: SystemNamesDocument) => Buffer<ArrayBufferLike>;
    };
    'server-config': (input: Input) => {
        document: ServerConfig;
        toBuffer: (revision?: ServerConfig) => Buffer<ArrayBufferLike>;
    };
    'block-config': (input: Input) => {
        document: BlockConfig;
        toBuffer: (revision?: BlockConfig) => Buffer<ArrayBufferLike>;
    };
    xml: (input: Input) => {
        document: XmlConfigDocument;
        toBuffer: (revision?: XmlConfigDocument) => Buffer<ArrayBufferLike>;
    };
};
/** Names accepted by the document dispatcher. */
export type DocumentFormat = keyof typeof codecs;
/** Discriminated result with the exact TypeScript model for each format. */
export type OpenedDocument<F extends DocumentFormat = DocumentFormat> = {
    [K in F]: ReturnType<typeof codecs[K]> & {
        readonly format: K;
    };
}[F];
/** Stable outcome for opening user-selected inputs or importing batches. */
export type OpenDocumentResult<F extends DocumentFormat = DocumentFormat> = {
    readonly ok: true;
    readonly value: OpenedDocument<F>;
} | {
    readonly ok: false;
    readonly diagnostic: DecodeDiagnostic;
};
/** A format hint describes the evidence, including ambiguous byte envelopes. */
export type FormatProbe = {
    readonly kind: 'format';
    readonly format: DocumentFormat;
    readonly evidence: 'filename' | 'directory';
} | {
    readonly kind: 'ambiguous';
    readonly envelope: 'zip' | 'gzip';
    readonly candidates: readonly DocumentFormat[];
} | {
    readonly kind: 'unknown';
};
/** Reads at most the requested prefix, or takes a stable bounded snapshot of a regular file. */
export declare function readDocumentBytes(filename: string, maximum: number, prefixOnly?: boolean): Buffer;
/**
 * Detects a format hint without inflating archives.
 * @param source - Local path or document bytes. File paths are probed with at most four bytes.
 * @param filename - Optional alternate filename used for dispatch.
 * @returns A format hint, an ambiguous ZIP/GZIP envelope or an unknown result.
 * @throws {Error} If a path cannot be read as a regular file or a directory.
 */
export declare function probeFormat(source: string | Uint8Array, filename?: string): FormatProbe;
/**
 * Opens bytes or a local path using the selected codec and built-in Tag factories.
 * @param source - A regular file, a blueprint folder path, or document bytes.
 * @param options - Explicit format and any resource or factory overrides.
 * @returns The typed model and its serializer. The model's codec defines byte preservation.
 * @throws {DecodeError} If the source cannot be opened, parsed or identified.
 */
export declare function openDocument<F extends DocumentFormat>(source: string | Uint8Array, options: OpenDocumentOptions<F> & {
    format: F;
}): OpenedDocument<F>;
/** Opens a document selected from filename hints, exposing a discriminated model union. */
export declare function openDocument(source: string | Uint8Array, options?: OpenDocumentOptions): OpenedDocument;
/**
 * Opens a document and returns a diagnostic for malformed input or ordinary I/O failures.
 * @param source - A local document path or bytes.
 * @param options - Explicit format and any resource or factory overrides.
 * @returns A success result with the selected model, or a structured diagnostic.
 */
export declare function tryOpenDocument<F extends DocumentFormat>(source: string | Uint8Array, options: OpenDocumentOptions<F> & {
    format: F;
}): OpenDocumentResult<F>;
/** Reports success or a structured error for a document selected from filename hints. */
export declare function tryOpenDocument(source: string | Uint8Array, options?: OpenDocumentOptions): OpenDocumentResult;
export {};
