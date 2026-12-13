/**
 * @fileoverview SMtool Config
 *
 * Handles StarMade configuration data with typed accessors, immutable updates, and serialization helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Describes the SMToolConfigData data shape used by StarMade configuration loading, editing, and metadata enrichment.
 */
export interface SMToolConfigData {
    /** Absolute StarMade installation directory. Example: D:/Jeux/.../StarMade */
    starmadeDir: string;
    /** World name under server-database/. Default: world0 */
    worldDir?: string;
}
/** Standard paths in a StarMade installation. */
export interface StarMadePaths {
    /** StarMade root */
    root: string;
    /** data/config/ — read-only */
    dataConfig: string;
    /** data/config/defaultSettings/ — read-only (templates) */
    defaultSettings: string;
    /** server.cfg — read + write */
    serverCfg: string;
    /** server-database/{worldDir}/ */
    worldDatabase: string;
    /** Custom folders — SDK writes */
    custom: {
        blockConfig: string;
        blockBehaviorConfig: string;
        factionConfig: string;
        effectConfig: string;
    };
}
/**
 * Represents the SMToolConfig model used by StarMade configuration loading, editing, and metadata enrichment.
 */
export declare class SMToolConfig {
    static readonly FILE_NAME = "SMToolConfig.json";
    static readonly DEFAULT_WORLD = "world0";
    readonly starmadeDir: string;
    readonly worldDir: string;
    readonly paths: StarMadePaths;
    /**
     * Creates a SMToolConfig instance.
     *
     * @param data - Input value for the constructor operation.
     */
    private constructor();
    /**
     * Loads SMToolConfig.json from the project directory or a custom path.
     * Creates the file with empty values when it is missing.
     */
    static load(projectRoot?: string): SMToolConfig;
    /** Creates an instance directly without a file. */
    static fromData(data: SMToolConfigData): SMToolConfig;
    /** Saves to SMToolConfig.json. */
    save(projectRoot?: string): void;
    /**
     * Returns a copy updated with StarmadeDir.
     *
     * @param dir - Input value for the withStarmadeDir operation.
     * @returns The computed StarMade-Decoder value.
     */
    withStarmadeDir(dir: string): SMToolConfig;
    /**
     * Returns a copy updated with WorldDir.
     *
     * @param world - Input value for the withWorldDir operation.
     * @returns The computed StarMade-Decoder value.
     */
    withWorldDir(world: string): SMToolConfig;
    /** Checks that starmadeDir exists and contains a valid StarMade installation. */
    validate(): void;
    /** Returns true when the config is valid without throwing. */
    isValid(): boolean;
    /**
     * Builds Paths for StarMade configuration loading, editing, and metadata enrichment.
     *
     * @returns The computed StarMade-Decoder value.
     */
    private _buildPaths;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
