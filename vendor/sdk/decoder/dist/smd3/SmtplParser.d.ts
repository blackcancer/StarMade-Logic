/**
 * @fileoverview StarMade Template Parser
 *
 * Decodes .smtpl template files into block pieces, connections, and text metadata.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Describes the TemplatePiece data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplatePiece {
    x: number;
    y: number;
    z: number;
    type: number;
    hp: number;
    active: boolean;
    orientation: number;
    /** Reserved bits 26..31 in version 6; absent means zero. */
    extra?: number;
}
/**
 * Describes the TemplateConnection data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplateConnection {
    from: bigint;
    targets: bigint[];
}
/**
 * Describes the TemplatePosition data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplatePosition {
    x: number;
    y: number;
    z: number;
}
/**
 * Describes the TemplateFilterEntry data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplateFilterEntry {
    type: number;
    count: number;
}
/**
 * Describes the TemplateInventoryFilter data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplateInventoryFilter {
    position: bigint;
    entries: TemplateFilterEntry[];
}
/**
 * Describes the TemplateProductionEntry data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplateProductionEntry {
    position: bigint;
    type: number;
}
/**
 * Describes the TemplateProductionLimit data shape used by StarMade blueprint and segment file parsing.
 */
export interface TemplateProductionLimit {
    position: bigint;
    limit: number;
}
/**
 * Describes the SmtplFileInput data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmtplFileInput {
    version: number;
    minX: number;
    minY: number;
    minZ: number;
    maxX: number;
    maxY: number;
    maxZ: number;
    pieces: TemplatePiece[];
    connections: TemplateConnection[];
    texts: Map<bigint, string>;
    filters?: TemplateInventoryFilter[];
    production?: TemplateProductionEntry[];
    productionLimits?: TemplateProductionLimit[];
    fillUpFilters?: TemplateInventoryFilter[];
}
/**
 * Describes the SmtplFile data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmtplFile extends SmtplFileInput {
    /** Copied area dimensions */
    sizeX: number;
    sizeY: number;
    sizeZ: number;
    /** Texts associated with positions (panels, etc.) */
    texts: Map<bigint, string>;
    filters: TemplateInventoryFilter[];
    production: TemplateProductionEntry[];
    productionLimits: TemplateProductionLimit[];
    fillUpFilters: TemplateInventoryFilter[];
    totalBlocks: number;
}
/**
 * Represents the BlueprintTemplate model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintTemplate implements SmtplFile {
    version: number;
    minX: number;
    minY: number;
    minZ: number;
    maxX: number;
    maxY: number;
    maxZ: number;
    pieces: TemplatePiece[];
    connections: TemplateConnection[];
    texts: Map<bigint, string>;
    filters: TemplateInventoryFilter[];
    production: TemplateProductionEntry[];
    productionLimits: TemplateProductionLimit[];
    fillUpFilters: TemplateInventoryFilter[];
    /**
     * Creates a BlueprintTemplate instance.
     *
     * @param input - Input value for the constructor operation.
     */
    constructor(input: SmtplFileInput);
    /**
     * Handles the sizeX operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get sizeX(): number;
    /**
     * Handles the sizeY operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get sizeY(): number;
    /**
     * Handles the sizeZ operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get sizeZ(): number;
    /**
     * Converts this value to talBlocks.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get totalBlocks(): number;
    /**
     * Handles the pieceCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get pieceCount(): number;
    /**
     * Handles the connectionCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get connectionCount(): number;
    /**
     * Handles the textCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get textCount(): number;
    /**
     * Handles the filterCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get filterCount(): number;
    /**
     * Handles the productionCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get productionCount(): number;
    /**
     * Handles the productionLimitCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get productionLimitCount(): number;
    /**
     * Handles the fillUpFilterCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get fillUpFilterCount(): number;
    /**
     * Reports whether isEmpty is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isEmpty(): boolean;
    /**
     * Handles the bounds operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get bounds(): {
        min: TemplatePosition;
        max: TemplatePosition;
        size: TemplatePosition;
    };
    /**
     * Handles the pieceAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the pieceAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    pieceAt(position: TemplatePosition): TemplatePiece | null;
    /**
     * Handles the piecesOfType operation used by StarMade blueprint and segment file parsing.
     *
     * @param type - Input value for the piecesOfType operation.
     * @returns The computed StarMade-Decoder value.
     */
    piecesOfType(type: number): TemplatePiece[];
    /**
     * Handles the blockCountOf operation used by StarMade blueprint and segment file parsing.
     *
     * @param type - Input value for the blockCountOf operation.
     * @returns The computed StarMade-Decoder value.
     */
    blockCountOf(type: number): number;
    /**
     * Converts this value to pBlockTypes.
     *
     * @param limit - Input value for the topBlockTypes operation.
     * @returns The computed StarMade-Decoder value.
     */
    topBlockTypes(limit?: number): TemplateFilterEntry[];
    /**
     * Returns Text.
     *
     * @param position - Input value for the getText operation.
     * @returns The computed StarMade-Decoder value.
     */
    getText(position: TemplatePosition | bigint): string | null;
    /**
     * Handles the filterAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the filterAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    filterAt(position: TemplatePosition | bigint): TemplateInventoryFilter | null;
    /**
     * Handles the fillUpFilterAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the fillUpFilterAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    fillUpFilterAt(position: TemplatePosition | bigint): TemplateInventoryFilter | null;
    /**
     * Handles the productionAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the productionAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    productionAt(position: TemplatePosition | bigint): TemplateProductionEntry | null;
    /**
     * Handles the productionLimitAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the productionLimitAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    productionLimitAt(position: TemplatePosition | bigint): TemplateProductionLimit | null;
    /**
     * Handles the controllersFor operation used by StarMade blueprint and segment file parsing.
     *
     * @param target - Input value for the controllersFor operation.
     * @returns The computed StarMade-Decoder value.
     */
    controllersFor(target: TemplatePosition | bigint): TemplatePosition[];
    /**
     * Handles the controlledBy operation used by StarMade blueprint and segment file parsing.
     *
     * @param controller - Input value for the controlledBy operation.
     * @returns The computed StarMade-Decoder value.
     */
    controlledBy(controller: TemplatePosition | bigint): TemplatePosition[];
    /**
     * Reports whether isConnected is true for the current value.
     *
     * @param controller - Input value for the isConnected operation.
     * @param target - Input value for the isConnected operation.
     * @returns The computed StarMade-Decoder value.
     */
    isConnected(controller: TemplatePosition | bigint, target: TemplatePosition | bigint): boolean;
    /**
     * Returns a copy updated with Pieces.
     *
     * @param pieces - Input value for the withPieces operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPieces(pieces: TemplatePiece[]): BlueprintTemplate;
    /**
     * Returns a copy updated with Piece.
     *
     * @param piece - Input value for the withPiece operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPiece(piece: TemplatePiece): BlueprintTemplate;
    /**
     * Handles the removePieceAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the removePieceAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    removePieceAt(position: TemplatePosition): BlueprintTemplate;
    /**
     * Returns a copy updated with Connections.
     *
     * @param connections - Input value for the withConnections operation.
     * @returns The computed StarMade-Decoder value.
     */
    withConnections(connections: TemplateConnection[]): BlueprintTemplate;
    /**
     * Handles the addConnection operation used by StarMade blueprint and segment file parsing.
     *
     * @param controller - Input value for the addConnection operation.
     * @param target - Input value for the addConnection operation.
     * @returns The computed StarMade-Decoder value.
     */
    addConnection(controller: TemplatePosition | bigint, target: TemplatePosition | bigint): BlueprintTemplate;
    /**
     * Handles the removeConnection operation used by StarMade blueprint and segment file parsing.
     *
     * @param controller - Input value for the removeConnection operation.
     * @param target - Input value for the removeConnection operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeConnection(controller: TemplatePosition | bigint, target?: TemplatePosition | bigint): BlueprintTemplate;
    /**
     * Returns a copy updated with Text.
     *
     * @param position - Input value for the withText operation.
     * @param text - Input value for the withText operation.
     * @returns The computed StarMade-Decoder value.
     */
    withText(position: TemplatePosition | bigint, text: string): BlueprintTemplate;
    /**
     * Returns a copy updated with outText.
     *
     * @param position - Input value for the withoutText operation.
     * @returns The computed StarMade-Decoder value.
     */
    withoutText(position: TemplatePosition | bigint): BlueprintTemplate;
    /**
     * Returns a copy updated with InventoryFilter.
     *
     * @param position - Input value for the withInventoryFilter operation.
     * @param entries - Input value for the withInventoryFilter operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventoryFilter(position: TemplatePosition | bigint, entries: TemplateFilterEntry[]): BlueprintTemplate;
    /**
     * Returns a copy updated with FillUpFilter.
     *
     * @param position - Input value for the withFillUpFilter operation.
     * @param entries - Input value for the withFillUpFilter operation.
     * @returns The computed StarMade-Decoder value.
     */
    withFillUpFilter(position: TemplatePosition | bigint, entries: TemplateFilterEntry[]): BlueprintTemplate;
    /**
     * Returns a copy updated with Production.
     *
     * @param position - Input value for the withProduction operation.
     * @param type - Input value for the withProduction operation.
     * @returns The computed StarMade-Decoder value.
     */
    withProduction(position: TemplatePosition | bigint, type: number | null): BlueprintTemplate;
    /**
     * Returns a copy updated with ProductionLimit.
     *
     * @param position - Input value for the withProductionLimit operation.
     * @param limit - Input value for the withProductionLimit operation.
     * @returns The computed StarMade-Decoder value.
     */
    withProductionLimit(position: TemplatePosition | bigint, limit: number | null): BlueprintTemplate;
}
/**
 * Parses Smtpl for StarMade blueprint and segment file parsing.
 *
 * @param data - Input value for the parseSmtpl operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSmtpl(data: Buffer | Uint8Array): SmtplFile;
/**
 * Normalizes BlueprintTemplate for StarMade blueprint and segment file parsing.
 *
 * @param file - Input value for the normalizeBlueprintTemplate operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function normalizeBlueprintTemplate(file: BlueprintTemplate | SmtplFileInput): BlueprintTemplate;
/**
 * Handles the templatePositionKey operation used by StarMade blueprint and segment file parsing.
 *
 * @param position - Input value for the templatePositionKey operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function templatePositionKey(position: TemplatePosition): bigint;
/**
 * Handles the templatePositionFromKey operation used by StarMade blueprint and segment file parsing.
 *
 * @param key - Input value for the templatePositionFromKey operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function templatePositionFromKey(key: bigint): TemplatePosition;
