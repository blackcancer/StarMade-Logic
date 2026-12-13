/**
 * @fileoverview StarMade Entity Blueprint Parser
 *
 * Parses .sment blueprint archives, including headers, attached child entities, and available .smd3 segment data.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { DecodeDiagnostic } from '../core/DecodeError.js';
import type { BlueprintParseOptions } from './BlueprintReadContext.js';
import type { Smd3File } from './Smd3Parser.js';
import type { BlueprintChildOffset, BlueprintMeta } from './SmbpmParser.js';
import type { BlueprintLogic } from './SmbplParser.js';
/**
 * Blueprint types matching the Java BlueprintType enum ordinals.
 * Source: org.schema.game.server.data.blueprintnw.BlueprintType
 *   0=SHIP, 1=SHOP, 2=SPACE_STATION, 3=MANAGED_ASTEROID, 4=ASTEROID, 5=PLANET
 */
export declare const BLUEPRINT_TYPE: readonly ["SHIP", "SHOP", "SPACE_STATION", "MANAGED_ASTEROID", "ASTEROID", "PLANET"];
/**
 * Defines the BlueprintType type used by StarMade blueprint and segment file parsing.
 */
export type BlueprintType = typeof BLUEPRINT_TYPE[number];
/**
 * BlueprintClassification ordinals from StarMade-Open.
 * Source: org.schema.game.server.data.blueprintnw.BlueprintClassification
 */
export declare const BLUEPRINT_CLASSIFICATION: readonly ["NONE", "MINING", "SUPPORT", "CARGO", "ATTACK", "DEFENSE", "CARRIER", "SCOUT", "SCAVENGER", "NONE_STATION", "SHIPYARD_STATION", "OUTPOST_STATION", "DEFENSE_STATION", "MINING_STATION", "FACTORY_STATION", "TRADE_STATION", "WAYPOINT_STATION", "SHOPPING_STATION", "NONE_ASTEROID", "NONE_ASTEROID_MANAGED", "NONE_PLANET", "NONE_SHOP", "NONE_ICO", "ALL_SHIPS"];
/**
 * Defines the BlueprintClassification type used by StarMade blueprint and segment file parsing.
 */
export type BlueprintClassification = typeof BLUEPRINT_CLASSIFICATION[number];
/**
 * Describes the BoundingBox data shape used by StarMade blueprint and segment file parsing.
 */
export interface BoundingBox {
    minX: number;
    minY: number;
    minZ: number;
    maxX: number;
    maxY: number;
    maxZ: number;
}
/**
 * Describes the BlueprintBlockCount data shape used by StarMade blueprint and segment file parsing.
 */
export interface BlueprintBlockCount {
    type: number;
    count: number;
}
/**
 * Defines the BlueprintScoreField type used by StarMade blueprint and segment file parsing.
 */
export type BlueprintScoreField = 'offensiveIndex' | 'defensiveIndex' | 'powerIndex' | 'mobilityIndex' | 'dangerIndex' | 'survivabilityIndex' | 'supportIndex' | 'miningIndex';
/**
 * Describes the BlueprintIndexScoreInput data shape used by StarMade blueprint and segment file parsing.
 */
export interface BlueprintIndexScoreInput {
    version?: number;
    legacyOffensiveIndex?: number;
    offensiveIndex?: number;
    defensiveIndex?: number;
    powerIndex?: number;
    mobilityIndex?: number;
    dangerIndex?: number;
    survivabilityIndex?: number;
    supportIndex?: number;
    miningIndex?: number;
}
/**
 * Represents the BlueprintIndexScore model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintIndexScore {
    version: number;
    legacyOffensiveIndex: number;
    offensiveIndex: number;
    defensiveIndex: number;
    powerIndex: number;
    mobilityIndex: number;
    dangerIndex: number;
    survivabilityIndex: number;
    supportIndex: number;
    miningIndex: number;
    /**
     * Creates a BlueprintIndexScore instance.
     *
     * @param input - Input value for the constructor operation.
     */
    constructor(input?: BlueprintIndexScoreInput);
    /**
     * Reports whether hasMiningIndex is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hasMiningIndex(): boolean;
    /**
     * Converts this value to talIndex.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get totalIndex(): number;
    /**
     * Handles the strongestField operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get strongestField(): BlueprintScoreField;
    /**
     * Returns Value.
     *
     * @param field - Input value for the getValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    getValue(field: BlueprintScoreField): number;
    /**
     * Returns a copy updated with Version.
     *
     * @param version - Input value for the withVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withVersion(version: number): BlueprintIndexScore;
    /**
     * Returns a copy updated with Value.
     *
     * @param field - Input value for the withValue operation.
     * @param value - Input value for the withValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    withValue(field: BlueprintScoreField, value: number): BlueprintIndexScore;
    /**
     * Returns a copy updated with Values.
     *
     * @param values - Input value for the withValues operation.
     * @returns The computed StarMade-Decoder value.
     */
    withValues(values: Partial<BlueprintIndexScoreInput>): BlueprintIndexScore;
}
/**
 * Describes the BlueprintHeaderInput data shape used by StarMade blueprint and segment file parsing.
 */
export interface BlueprintHeaderInput {
    headerVersion: number;
    gameVersion?: string;
    entityType: string;
    classification?: number;
    boundingBox: BoundingBox;
    blockCountByType: BlueprintBlockCount[];
    totalBlockCount?: number;
    score?: BlueprintIndexScore | BlueprintIndexScoreInput | null;
}
/**
 * Represents the BlueprintHeader model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintHeader {
    headerVersion: number;
    gameVersion?: string;
    entityType: string;
    classification?: number;
    boundingBox: BoundingBox;
    blockCountByType: BlueprintBlockCount[];
    totalBlockCount: number;
    score: BlueprintIndexScore | null;
    /**
     * Creates a BlueprintHeader instance.
     *
     * @param input - Input value for the constructor operation.
     */
    constructor(input: BlueprintHeaderInput);
    /**
     * Handles the entityTypeOrdinal operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get entityTypeOrdinal(): number;
    /**
     * Handles the classificationOrdinal operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get classificationOrdinal(): number;
    /**
     * Handles the classificationName operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get classificationName(): string;
    /**
     * Reports whether hasScore is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hasScore(): boolean;
    /**
     * Handles the blockTypeCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get blockTypeCount(): number;
    /**
     * Reports whether isEmpty is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isEmpty(): boolean;
    /**
     * Handles the boundsSize operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get boundsSize(): {
        x: number;
        y: number;
        z: number;
    };
    /**
     * Handles the boundsCenter operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get boundsCenter(): {
        x: number;
        y: number;
        z: number;
    };
    /**
     * Handles the boundsVolume operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get boundsVolume(): number;
    /**
     * Handles the blockCountOf operation used by StarMade blueprint and segment file parsing.
     *
     * @param type - Input value for the blockCountOf operation.
     * @returns The computed StarMade-Decoder value.
     */
    blockCountOf(type: number): number;
    /**
     * Reports whether hasBlockType is true for the current value.
     *
     * @param type - Input value for the hasBlockType operation.
     * @returns The computed StarMade-Decoder value.
     */
    hasBlockType(type: number): boolean;
    /**
     * Handles the blockShare operation used by StarMade blueprint and segment file parsing.
     *
     * @param type - Input value for the blockShare operation.
     * @returns The computed StarMade-Decoder value.
     */
    blockShare(type: number): number;
    /**
     * Converts this value to pBlockTypes.
     *
     * @param limit - Input value for the topBlockTypes operation.
     * @returns The computed StarMade-Decoder value.
     */
    topBlockTypes(limit?: number): BlueprintBlockCount[];
    /**
     * Returns a copy updated with HeaderVersion.
     *
     * @param headerVersion - Input value for the withHeaderVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHeaderVersion(headerVersion: number): BlueprintHeader;
    /**
     * Returns a copy updated with GameVersion.
     *
     * @param gameVersion - Input value for the withGameVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withGameVersion(gameVersion: string | undefined): BlueprintHeader;
    /**
     * Returns a copy updated with EntityType.
     *
     * @param entityType - Input value for the withEntityType operation.
     * @param classification - Input value for the withEntityType operation.
     * @returns The computed StarMade-Decoder value.
     */
    withEntityType(entityType: string, classification?: number): BlueprintHeader;
    /**
     * Returns a copy updated with Classification.
     *
     * @param classification - Input value for the withClassification operation.
     * @returns The computed StarMade-Decoder value.
     */
    withClassification(classification: number | undefined): BlueprintHeader;
    /**
     * Returns a copy updated with BoundingBox.
     *
     * @param boundingBox - Input value for the withBoundingBox operation.
     * @returns The computed StarMade-Decoder value.
     */
    withBoundingBox(boundingBox: BoundingBox): BlueprintHeader;
    /**
     * Returns a copy updated with BlockCounts.
     *
     * @param blockCountByType - Input value for the withBlockCounts operation.
     * @returns The computed StarMade-Decoder value.
     */
    withBlockCounts(blockCountByType: BlueprintBlockCount[]): BlueprintHeader;
    /**
     * Returns a copy updated with BlockCount.
     *
     * @param type - Input value for the withBlockCount operation.
     * @param count - Input value for the withBlockCount operation.
     * @returns The computed StarMade-Decoder value.
     */
    withBlockCount(type: number, count: number): BlueprintHeader;
    /**
     * Returns a copy updated with outBlockType.
     *
     * @param type - Input value for the withoutBlockType operation.
     * @returns The computed StarMade-Decoder value.
     */
    withoutBlockType(type: number): BlueprintHeader;
    /**
     * Returns a copy updated with Score.
     *
     * @param score - Input value for the withScore operation.
     * @returns The computed StarMade-Decoder value.
     */
    withScore(score: BlueprintIndexScore | BlueprintIndexScoreInput | null): BlueprintHeader;
}
/**
 * Describes the SmentEntity data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmentEntity {
    /** Folder name inside the zip (for example "Sobek Dreadnought 2025-jun-02" or "ATTACHED_5") */
    name: string;
    header: BlueprintHeader;
    /** Local entity offset relative to its parent blueprint entity. Root is always 0,0,0. */
    offset: BlueprintChildOffset;
    /** Accumulated offset from the root blueprint entity. Root is always 0,0,0. */
    worldOffset: BlueprintChildOffset;
    /** Parsed meta.smbpm, when present and parseable. */
    meta: BlueprintMeta | null;
    /** Parsed logic.smbpl control network, when present and parseable. */
    logic: BlueprintLogic | null;
    /** Parsed .smd3 files. */
    segments: Smd3File[];
    /** Attached child entities such as turrets or docked modules. */
    children: SmentEntity[];
}
/**
 * Describes the SmentFile data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmentFile {
    /** Root entity, usually the main ship or station. */
    root: SmentEntity;
    /** Total entity count including the root and all recursive children. */
    totalEntities: number;
    /** Total number of .smd3 segments */
    totalSegments: number;
}
/**
 * Represents the BlueprintEntity model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintEntity implements SmentEntity {
    name: string;
    header: BlueprintHeader;
    offset: BlueprintChildOffset;
    worldOffset: BlueprintChildOffset;
    meta: BlueprintMeta | null;
    logic: BlueprintLogic | null;
    segments: Smd3File[];
    children: SmentEntity[];
    /**
     * Creates a BlueprintEntity instance.
     *
     * @param input - Input value for the constructor operation.
     */
    constructor(input: SmentEntity);
    /**
     * Handles the entityType operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get entityType(): string;
    /**
     * Handles the directBlockCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get directBlockCount(): number;
    /**
     * Handles the declaredBlockCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get declaredBlockCount(): number;
    /**
     * Handles the segmentFileCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get segmentFileCount(): number;
    /**
     * Handles the attachmentCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get attachmentCount(): number;
    /**
     * Handles the child operation used by StarMade blueprint and segment file parsing.
     *
     * @param name - Input value for the child operation.
     * @returns The computed StarMade-Decoder value.
     */
    child(name: string): SmentEntity | null;
    /**
     * Handles the allEntities operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    allEntities(): SmentEntity[];
    /**
     * Finds Entity in StarMade blueprint and segment file parsing.
     *
     * @param name - Input value for the findEntity operation.
     * @returns The computed StarMade-Decoder value.
     */
    findEntity(name: string): SmentEntity | null;
    /**
     * Returns a copy updated with Meta.
     *
     * @param meta - Input value for the withMeta operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMeta(meta: BlueprintMeta | null): BlueprintEntity;
    /**
     * Returns a copy updated with Logic.
     *
     * @param logic - Input value for the withLogic operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLogic(logic: BlueprintLogic | null): BlueprintEntity;
    /**
     * Returns a copy updated with Header.
     *
     * @param header - Input value for the withHeader operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHeader(header: BlueprintHeader | BlueprintHeaderInput): BlueprintEntity;
    /**
     * Returns a copy updated with Children.
     *
     * @param children - Input value for the withChildren operation.
     * @returns The computed StarMade-Decoder value.
     */
    withChildren(children: SmentEntity[]): BlueprintEntity;
}
/**
 * Represents the BlueprintArchive model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintArchive implements SmentFile {
    readonly diagnostics: DecodeDiagnostic[];
    root: BlueprintEntity;
    totalEntities: number;
    totalSegments: number;
    /**
     * Creates a BlueprintArchive instance.
     *
     * @param root - Input value for the constructor operation.
     */
    constructor(root: SmentEntity, diagnostics?: DecodeDiagnostic[]);
    /** @returns False if any file was omitted or partially recovered. */
    get complete(): boolean;
    /**
     * Handles the entities operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get entities(): SmentEntity[];
    /**
     * Converts this value to talBlockCount.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get totalBlockCount(): number;
    /**
     * Finds Entity in StarMade blueprint and segment file parsing.
     *
     * @param name - Input value for the findEntity operation.
     * @returns The computed StarMade-Decoder value.
     */
    findEntity(name: string): SmentEntity | null;
}
/**
 * Parses a StarMade .sment blueprint archive.
 * @param data - Complete .sment file bytes.
 * @param options - Strict/recovery policy and aggregate resource budgets.
 * @returns The archive with explicit completeness and recovery diagnostics.
 * @throws {DecodeError} For malformed data, missing context or resource exhaustion.
 */
export declare function parseSment(data: Buffer | Uint8Array, options?: BlueprintParseOptions): BlueprintArchive;
/** Exposed for BlueprintFolderParser. */
export declare function _parseHeaderBuffer(buf: Buffer): BlueprintHeader;
/**
 * Parses Smbph for StarMade blueprint and segment file parsing.
 *
 * @param data - Input value for the parseSmbph operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSmbph(data: Buffer | Uint8Array): BlueprintHeader;
/**
 * Normalizes BlueprintHeader for StarMade blueprint and segment file parsing.
 *
 * @param header - Input value for the normalizeBlueprintHeader operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function normalizeBlueprintHeader(header: BlueprintHeader | BlueprintHeaderInput): BlueprintHeader;
/**
 * Handles the blueprintTypeOrdinal operation used by StarMade blueprint and segment file parsing.
 *
 * @param entityType - Input value for the blueprintTypeOrdinal operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function blueprintTypeOrdinal(entityType: string): number;
/**
 * Handles the blueprintClassificationName operation used by StarMade blueprint and segment file parsing.
 *
 * @param classification - Input value for the blueprintClassificationName operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function blueprintClassificationName(classification: number | undefined): string;
/**
 * Handles the defaultBlueprintClassification operation used by StarMade blueprint and segment file parsing.
 *
 * @param entityType - Input value for the defaultBlueprintClassification operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function defaultBlueprintClassification(entityType: string): number;
