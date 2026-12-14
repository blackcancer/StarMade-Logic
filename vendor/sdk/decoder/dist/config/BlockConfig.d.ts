/**
 * @fileoverview StarMade Block Configuration Parser
 *
 * Parses and writes BlockConfig XML files, preserving immutable block definitions and custom block overrides.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { SMToolConfig } from './SMToolConfig.js';
/**
 * Raw recipe ingredient as it appears in BlockConfig consistence lists.
 */
export interface BlockIngredient {
    readonly type: string;
    readonly count: number;
}
/**
 * Collision-shape descriptor parsed from the block collision tags.
 */
export interface BlockCollisionShape {
    readonly type: string;
    readonly slab: number;
    readonly styleId: number;
}
/**
 * Extra armor modifiers used by StarMade effect-combination blocks.
 */
export interface BlockEffectArmor {
    readonly heat: number;
    readonly kinetic: number;
    readonly em: number;
}
/**
 * StarMade-Open BlockStyle metadata with render and orientation semantics.
 */
export interface BlockStyleDescriptor {
    readonly id: number;
    readonly key: string;
    readonly realName: string;
    readonly description: string;
    readonly cube: boolean;
    readonly solidBlockStyle: boolean;
    readonly blendedBlockStyle: boolean;
    readonly orientations: number;
}
/**
 * StarMade ResourceInjection metadata used by asteroid/flora overlay rendering.
 */
export interface ResourceInjectionDescriptor {
    readonly index: number;
    readonly key: string;
    readonly usesOverlay: boolean;
}
/**
 * Stable reference to another block, preserving unresolved IDs/type names.
 */
export interface BlockReference {
    readonly id: number | null;
    readonly typeName: string;
    readonly name: string;
    readonly block: BlockDefinition | null;
}
/**
 * Recipe ingredient reference enriched with a resolved block when available.
 */
export interface BlockIngredientReference extends BlockReference {
    readonly count: number;
}
/**
 * Human-facing identity fields for a block element.
 */
export interface BlockIdentityView {
    readonly id: number;
    readonly typeName: string;
    readonly name: string;
    readonly fullName: string;
    readonly inventoryGroup: string;
    readonly description: string;
}
/**
 * Rendering metadata derived from ElementInformation-style BlockConfig fields.
 */
export interface BlockRenderView {
    readonly style: BlockStyleDescriptor;
    readonly defaultOrientation: number;
    readonly textureIds: readonly number[];
    readonly transparent: boolean;
    readonly animated: boolean;
    readonly individualSides: number;
    readonly sideTexturesPointToOrientation: boolean;
    readonly hasActivationTexture: boolean;
    readonly extendedTexture: boolean;
    readonly drawOnlyInBuildMode: boolean;
    readonly resourceInjection: ResourceInjectionDescriptor;
    readonly lightSource: boolean;
    readonly lightSourceColor: readonly [number, number, number, number];
    readonly hasLod: boolean;
    readonly lodShape: string;
    readonly lodShapeActive: string;
    readonly lodShapeStyle: number;
    readonly lodActivationAnimationStyle: number;
    readonly isNormalBlockStyle: boolean;
    readonly isSolidBlockStyle: boolean;
    readonly isBlendBlockStyle: boolean;
    readonly isSprite: boolean;
    readonly isNormal24: boolean;
}
/**
 * Logic-network metadata and controller relationships for a block.
 */
export interface BlockLogicView {
    readonly canActivate: boolean;
    readonly drawLogicConnection: boolean;
    readonly signal: boolean;
    readonly signaledByRail: boolean;
    readonly button: boolean;
    readonly controlsAll: boolean;
    readonly controlledBy: readonly BlockReference[];
    readonly controlling: readonly BlockReference[];
    readonly canBeControlledByAny: boolean;
    readonly canControlAny: boolean;
}
/**
 * Recipe, source-reference, and resource metadata for a block.
 */
export interface BlockRecipeView {
    readonly inRecipe: boolean;
    readonly sourceReference: BlockReference | null;
    readonly blockResourceType: number;
    readonly consistence: readonly BlockIngredientReference[];
    readonly cubatomConsistence: readonly BlockIngredientReference[];
    readonly recipeBuyResources: readonly BlockReference[];
}
/**
 * Factory production metadata for blocks that participate in crafting chains.
 */
export interface BlockFactoryView {
    readonly basicResourceFactory: number;
    readonly producedInFactory: number;
    readonly factoryBakeTime: number;
}
/**
 * Physics and detailed astronaut collision metadata for a block.
 */
export interface BlockCollisionView {
    readonly physical: boolean;
    readonly cubeCubeCollision: boolean;
    readonly lodCollisionPhysical: boolean;
    readonly useDetailedCollisionForAstronautMode: boolean;
    readonly defaultShape: BlockCollisionShape | null;
    readonly detailedAstronautShape: BlockCollisionShape | null;
}
/**
 * Reactor chamber tree, capacity, permission, and upgrade metadata.
 */
export interface BlockChamberView {
    readonly any: boolean;
    readonly general: boolean;
    readonly specific: boolean;
    readonly upgraded: boolean;
    readonly root: BlockReference | null;
    readonly parent: BlockReference | null;
    readonly upgradedRoot: BlockReference | null;
    readonly upgradesTo: BlockReference | null;
    readonly children: readonly BlockReference[];
    readonly prerequisites: readonly BlockReference[];
    readonly mutuallyExclusive: readonly BlockReference[];
    readonly appliesTo: BlockReference | null;
    readonly capacity: number;
    readonly capacityBranch: number;
    readonly capacityWithUpgrades: number;
    readonly permission: number;
    readonly permittedEntityTypes: readonly string[];
    readonly configGroups: readonly string[];
    readonly reactorHp: number;
    readonly reactorGeneralIconIndex: number;
}
/**
 * Convenience classification flags used by tools and render pipelines.
 */
export interface BlockClassificationView {
    readonly armor: boolean;
    readonly placable: boolean;
    readonly shoppable: boolean;
    readonly deprecated: boolean;
    readonly door: boolean;
    readonly beacon: boolean;
    readonly enterable: boolean;
    readonly sensorInput: boolean;
    readonly systemBlock: boolean;
    readonly reactorChamber: boolean;
    readonly needsComputer: boolean;
    readonly computer: BlockReference | null;
    readonly wildcardIds: readonly number[];
}
/**
 * ElementInformation-inspired view that groups raw block data by tooling domain.
 *
 * This is the preferred high-level API for renderers and editors. It keeps the
 * original BlockDefinition available while exposing resolved render, logic,
 * recipe, collision, chamber, and classification views.
 */
export interface BlockElementInfo {
    readonly block: BlockDefinition;
    readonly identity: BlockIdentityView;
    readonly render: BlockRenderView;
    readonly logic: BlockLogicView;
    readonly recipe: BlockRecipeView;
    readonly factory: BlockFactoryView;
    readonly collision: BlockCollisionView;
    readonly chamber: BlockChamberView;
    readonly classification: BlockClassificationView;
}
/**
 * Resolves a StarMade BlockStyle ID into render-shape metadata.
 *
 * @param blockStyle - Numeric BlockStyle value from BlockConfig.
 * @returns The known descriptor, or an UNKNOWN descriptor preserving the ID.
 */
export declare function getBlockStyleDescriptor(blockStyle: number): BlockStyleDescriptor;
/**
 * Resolves a StarMade ResourceInjection index into overlay/render metadata.
 *
 * @param index - Numeric ResourceInjection value from BlockConfig.
 * @returns The known descriptor, or an UNKNOWN descriptor preserving the index.
 */
export declare function getResourceInjectionDescriptor(index: number): ResourceInjectionDescriptor;
/**
 * Parsed BlockConfig fields that are less common than the constructor core.
 *
 * The split keeps BlockDefinition constructor compatibility while still making
 * StarMade-Open metadata available for higher-level ElementInfo views.
 */
export interface BlockDefinitionMetadata {
    readonly fullName: string;
    readonly oldHitpoints: number;
    readonly lowHpSetting: number;
    readonly structureHpContribution: number;
    readonly explosionAbsorption: number;
    readonly blockResourceType: number;
    readonly basicResourceFactory: number;
    readonly producedInFactory: number;
    readonly factoryBakeTime: number;
    readonly inRecipe: boolean;
    readonly physical: boolean;
    readonly cubeCubeCollision: boolean;
    readonly useDetailedCollisionForAstronautMode: boolean;
    readonly collisionDefault: BlockCollisionShape | null;
    readonly detailedCollisionForAstronautMode: BlockCollisionShape | null;
    readonly door: boolean;
    readonly beacon: boolean;
    readonly enterable: boolean;
    readonly sensorInput: boolean;
    readonly systemBlock: boolean;
    readonly sourceReference: number;
    readonly inventoryGroup: string;
    readonly controlledBy: readonly string[];
    readonly controlling: readonly string[];
    readonly consistence: readonly BlockIngredient[];
    readonly cubatomConsistence: readonly BlockIngredient[];
    readonly recipeBuyResources: readonly string[];
    readonly wildcardIds: readonly number[];
    readonly mainCombinationController: boolean;
    readonly supportCombinationController: boolean;
    readonly effectCombinationController: boolean;
    readonly effectArmor: BlockEffectArmor;
    readonly generalChamber: boolean;
    readonly chamberParent: number;
    readonly chamberChildren: readonly number[];
    readonly chamberPrerequisites: readonly number[];
    readonly chamberMutuallyExclusive: readonly number[];
    readonly chamberUpgradesTo: number;
    readonly chamberAppliesTo: number;
    readonly chamberCapacity: number;
    readonly chamberPermission: number;
    readonly chamberConfigGroups: readonly string[];
    readonly reactorHp: number;
    readonly reactorGeneralIconIndex: number;
    readonly lodActivationAnimationStyle: number;
}
/** Persisted constructor fields, excluding computed views and methods. */
export type BlockDefinitionFields = Pick<BlockDefinition, 'id' | 'name' | 'icon' | 'hp' | 'mass' | 'volume' | 'price' | 'description' | 'armor' | 'isPlacable' | 'inShop' | 'hasOrientation' | 'canActivate' | 'isDeprecated' | 'blockStyle' | 'slabIds' | 'styleIds' | 'computerReference' | 'xmlTypeName' | 'textureIds' | 'transparent' | 'animated' | 'individualSides' | 'sideTexturesPointToOrientation' | 'hasActivationTexture' | 'lightSource' | 'lightSourceColor' | 'lodShape' | 'lodShapeActive' | 'lodShapeStyle' | 'drawOnlyInBuildMode' | 'extendedTexture' | 'resourceInjection' | 'chamberRoot' | 'reactorChamberSpecific' | 'lodCollisionPhysical' | 'slab' | 'drawLogicConnection' | 'logicBlock' | 'logicSignaledByRail' | 'logicBlockButton' | 'metadata' | 'extraProperties'>;
/** Partial metadata edits merge with existing fields, including individual armor effects. */
export type BlockDefinitionMetadataInput = Omit<Partial<BlockDefinitionMetadata>, 'effectArmor'> & {
    effectArmor?: Partial<BlockEffectArmor>;
};
/** Named updates cover every persisted block field. */
export type BlockDefinitionUpdate = Omit<Partial<BlockDefinitionFields>, 'metadata'> & {
    metadata?: BlockDefinitionMetadataInput;
};
/** Creation requires an explicit numeric identity and display name. */
export type BlockDefinitionOptions = BlockDefinitionUpdate & {
    id: number;
    name: string;
};
/**
 * Immutable parsed BlockConfig block definition.
 *
 * It stores the raw XML-facing fields and exposes StarMade-Open-inspired
 * computed properties without requiring renderers to parse XML tags directly.
 */
export declare class BlockDefinition {
    /** Numeric block ID from the XML "type" attribute. */
    readonly id: number;
    /** Display name from the XML "name" attribute. */
    readonly name: string;
    /** Texture icon index from the XML "icon" attribute. */
    readonly icon: number;
    /** Block hit points. */
    readonly hp: number;
    /** Block mass in tonnes. */
    readonly mass: number;
    /** Block volume in cubic meters. */
    readonly volume: number;
    /** Block price in credits. */
    readonly price: number;
    /** User-facing description. */
    readonly description: string;
    /** Armor value (0.0 means no armor). */
    readonly armor: number;
    /** Whether the block can be placed by a player. */
    readonly isPlacable: boolean;
    /** Whether the block is available in shops. */
    readonly inShop: boolean;
    /** Whether the block supports orientation/rotation. */
    readonly hasOrientation: boolean;
    /** Whether the block can be toggled on/off. */
    readonly canActivate: boolean;
    /** Whether the block is deprecated and should not be used. */
    readonly isDeprecated: boolean;
    /** Block style (0=normal, 1=slab, etc.). */
    readonly blockStyle: number;
    /** IDs of slab variants. */
    readonly slabIds: readonly number[];
    /** IDs of style variants. */
    readonly styleIds: readonly number[];
    /** Reference computer block ID (0 means none). */
    readonly computerReference: number;
    /** XML category/type name (for example "Grey Basic Armor"). */
    readonly xmlTypeName: string;
    /** Texture ids in StarMade face order: FRONT, BACK, TOP, BOTTOM, RIGHT, LEFT. */
    readonly textureIds: readonly number[];
    /** Whether the block uses alpha/transparency handling. */
    readonly transparent: boolean;
    /** Whether texture animation frames are enabled for this block. */
    readonly animated: boolean;
    /** StarMade IndividualSides value controlling texture expansion. */
    readonly individualSides: number;
    /** Whether face textures rotate with block orientation. */
    readonly sideTexturesPointToOrientation: boolean;
    /** Whether inactive blocks use textureId + 1. */
    readonly hasActivationTexture: boolean;
    /** Whether the block is a light source. */
    readonly lightSource: boolean;
    /** RGBA light source color from BlockConfig. */
    readonly lightSourceColor: readonly [number, number, number, number];
    /** Optional LOD mesh name for inactive/default state. */
    readonly lodShape: string;
    /** Optional LOD mesh name for active state. */
    readonly lodShapeActive: string;
    /** StarMade LodShapeFromFar mode: 0=solid block, 1=sprite, 2=invisible. */
    readonly lodShapeStyle: number;
    /** Whether this block is only drawn in build mode. */
    readonly drawOnlyInBuildMode: boolean;
    /** Whether this block uses the StarMade 4x4 extended texture order. */
    readonly extendedTexture: boolean;
    /** StarMade ResourceInjection enum index (0=off, 1=ore, 17=flora). */
    readonly resourceInjection: number;
    /** Reactor chamber root ID from BlockConfig, 0 when not chamber-specific. */
    readonly chamberRoot: number;
    /** Whether this block is tied to a reactor chamber root. */
    readonly reactorChamberSpecific: boolean;
    /** Whether the LOD model should keep physical collision behavior. */
    readonly lodCollisionPhysical: boolean;
    /** StarMade slab factor from the Slab tag. */
    readonly slab: number;
    /** Whether this block should draw logic connection overlays. */
    readonly drawLogicConnection: boolean;
    /** Whether this block participates in logic networks. */
    readonly logicBlock: boolean;
    /** Whether rails may signal this logic block. */
    readonly logicSignaledByRail: boolean;
    /** Whether this logic block acts as a button. */
    readonly logicBlockButton: boolean;
    /** Additional parsed BlockConfig tags that do not yet deserve top-level fields. */
    readonly metadata: BlockDefinitionMetadata;
    /** Unknown XML fields, retained recursively without numeric/text normalization. */
    readonly extraProperties: Readonly<Record<string, unknown>>;
    /**
     * Creates a BlockDefinition instance.
     *
     * @param id - Input value for the constructor operation.
     * @param name - Input value for the constructor operation.
     * @param icon - Input value for the constructor operation.
     * @param hp - Input value for the constructor operation.
     * @param mass - Input value for the constructor operation.
     * @param volume - Input value for the constructor operation.
     * @param price - Input value for the constructor operation.
     * @param description - Input value for the constructor operation.
     * @param armor - Input value for the constructor operation.
     * @param isPlacable - Input value for the constructor operation.
     * @param inShop - Input value for the constructor operation.
     * @param hasOrientation - Input value for the constructor operation.
     * @param canActivate - Input value for the constructor operation.
     * @param isDeprecated - Input value for the constructor operation.
     * @param blockStyle - Input value for the constructor operation.
     * @param slabIds - Input value for the constructor operation.
     * @param styleIds - Input value for the constructor operation.
     * @param computerReference - Input value for the constructor operation.
     * @param xmlTypeName - Input value for the constructor operation.
     * @param textureIds - Input value for the constructor operation.
     * @param transparent - Input value for the constructor operation.
     * @param animated - Input value for the constructor operation.
     * @param individualSides - Input value for the constructor operation.
     * @param sideTexturesPointToOrientation - Input value for the constructor operation.
     * @param hasActivationTexture - Input value for the constructor operation.
     * @param lightSource - Input value for the constructor operation.
     * @param lightSourceColor - Input value for the constructor operation.
     * @param lodShape - Input value for the constructor operation.
     * @param lodShapeActive - Input value for the constructor operation.
     * @param lodShapeStyle - Input value for the constructor operation.
     * @param drawOnlyInBuildMode - Input value for the constructor operation.
     * @param extendedTexture - Input value for the constructor operation.
     * @param resourceInjection - Input value for the constructor operation.
     * @param chamberRoot - Input value for the constructor operation.
     * @param reactorChamberSpecific - Input value for the constructor operation.
     * @param lodCollisionPhysical - Input value for the constructor operation.
     * @param slab - Input value for the constructor operation.
     * @param drawLogicConnection - Input value for the constructor operation.
     * @param logicBlock - Input value for the constructor operation.
     * @param logicSignaledByRail - Input value for the constructor operation.
     * @param logicBlockButton - Input value for the constructor operation.
     * @param metadata - Input value for the constructor operation.
     * @param extraProperties - Unknown XML elements and attributes, using @_ attribute keys.
     */
    constructor(
    /** Numeric block ID from the XML "type" attribute. */
    id: number, 
    /** Display name from the XML "name" attribute. */
    name: string, 
    /** Texture icon index from the XML "icon" attribute. */
    icon: number, 
    /** Block hit points. */
    hp: number, 
    /** Block mass in tonnes. */
    mass: number, 
    /** Block volume in cubic meters. */
    volume: number, 
    /** Block price in credits. */
    price: number, 
    /** User-facing description. */
    description: string, 
    /** Armor value (0.0 means no armor). */
    armor: number, 
    /** Whether the block can be placed by a player. */
    isPlacable: boolean, 
    /** Whether the block is available in shops. */
    inShop: boolean, 
    /** Whether the block supports orientation/rotation. */
    hasOrientation: boolean, 
    /** Whether the block can be toggled on/off. */
    canActivate: boolean, 
    /** Whether the block is deprecated and should not be used. */
    isDeprecated: boolean, 
    /** Block style (0=normal, 1=slab, etc.). */
    blockStyle: number, 
    /** IDs of slab variants. */
    slabIds: readonly number[], 
    /** IDs of style variants. */
    styleIds: readonly number[], 
    /** Reference computer block ID (0 means none). */
    computerReference: number, 
    /** XML category/type name (for example "Grey Basic Armor"). */
    xmlTypeName: string, 
    /** Texture ids in StarMade face order: FRONT, BACK, TOP, BOTTOM, RIGHT, LEFT. */
    textureIds?: readonly number[], 
    /** Whether the block uses alpha/transparency handling. */
    transparent?: boolean, 
    /** Whether texture animation frames are enabled for this block. */
    animated?: boolean, 
    /** StarMade IndividualSides value controlling texture expansion. */
    individualSides?: number, 
    /** Whether face textures rotate with block orientation. */
    sideTexturesPointToOrientation?: boolean, 
    /** Whether inactive blocks use textureId + 1. */
    hasActivationTexture?: boolean, 
    /** Whether the block is a light source. */
    lightSource?: boolean, 
    /** RGBA light source color from BlockConfig. */
    lightSourceColor?: readonly [number, number, number, number], 
    /** Optional LOD mesh name for inactive/default state. */
    lodShape?: string, 
    /** Optional LOD mesh name for active state. */
    lodShapeActive?: string, 
    /** StarMade LodShapeFromFar mode: 0=solid block, 1=sprite, 2=invisible. */
    lodShapeStyle?: number, 
    /** Whether this block is only drawn in build mode. */
    drawOnlyInBuildMode?: boolean, 
    /** Whether this block uses the StarMade 4x4 extended texture order. */
    extendedTexture?: boolean, 
    /** StarMade ResourceInjection enum index (0=off, 1=ore, 17=flora). */
    resourceInjection?: number, 
    /** Reactor chamber root ID from BlockConfig, 0 when not chamber-specific. */
    chamberRoot?: number, 
    /** Whether this block is tied to a reactor chamber root. */
    reactorChamberSpecific?: boolean, 
    /** Whether the LOD model should keep physical collision behavior. */
    lodCollisionPhysical?: boolean, 
    /** StarMade slab factor from the Slab tag. */
    slab?: number, 
    /** Whether this block should draw logic connection overlays. */
    drawLogicConnection?: boolean, 
    /** Whether this block participates in logic networks. */
    logicBlock?: boolean, 
    /** Whether rails may signal this logic block. */
    logicSignaledByRail?: boolean, 
    /** Whether this logic block acts as a button. */
    logicBlockButton?: boolean, 
    /** Additional parsed BlockConfig tags that do not yet deserve top-level fields. */
    metadata?: BlockDefinitionMetadata, 
    /** Unknown XML fields, retained recursively without numeric/text normalization. */
    extraProperties?: Readonly<Record<string, unknown>>);
    /**
     * Creates a block with named fields and merged metadata defaults.
     * @param options - Numeric ID and name, plus optional persisted fields.
     * @returns Detached block definition suitable for immutable edits and exports.
     */
    static create(options: BlockDefinitionOptions): BlockDefinition;
    /** StarMade-Open BlockStyle descriptor for this block style ID. */
    get style(): BlockStyleDescriptor;
    /** StarMade-Open ResourceInjection descriptor for this block. */
    get resourceInjectionInfo(): ResourceInjectionDescriptor;
    /** True when this block has any LOD mesh path. Mirrors ElementInformation.hasLod(). */
    get hasLod(): boolean;
    /** True for cube-style block styles. Mirrors ElementInformation.isNormalBlockStyle(). */
    get isNormalBlockStyle(): boolean;
    /** True for StarMade solid non-cube shape styles. */
    get isSolidBlockStyle(): boolean;
    /** True for sprite/blended styles, including LOD style 1. */
    get isBlendBlockStyle(): boolean;
    /** True when the block has positive armor value. Mirrors ElementInformation.isArmor(). */
    get isArmor(): boolean;
    /** Default orientation as implemented by ElementInformation.getDefaultOrientation(). */
    get defaultOrientation(): number;
    /** True for general or specific reactor chamber blocks. */
    get isReactorChamberAny(): boolean;
    /** True for general reactor chamber blocks. */
    get isReactorChamberGeneral(): boolean;
    /** True for specific reactor chamber blocks. */
    get isReactorChamberSpecific(): boolean;
    /** Source reference rule from ElementInformation.getSourceReference(). */
    get sourceReferenceId(): number;
    /** Render-oriented element information for this block, without cross-block references. */
    get render(): BlockRenderView;
    /** Collision-oriented element information for this block. */
    get collision(): BlockCollisionView;
    /** Factory-oriented element information for this block. */
    get factory(): BlockFactoryView;
    /** StarMade-Open-inspired element information with optional BlockConfig-backed references. */
    toElementInfo(config?: BlockConfig): BlockElementInfo;
    /** Detached persisted XML fields, including lexical forms and optional-field presence. */
    toXmlNode(): Record<string, unknown>;
    /** Returns an immutable variant with one or more modified properties. */
    with(overrides: BlockDefinitionUpdate): BlockDefinition;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
/** Internal commit step after validating the ordered catalogue operations. */
export declare const reindexCatalogue: unique symbol;
/**
 * Immutable index of StarMade block definitions loaded from BlockConfig.xml.
 *
 * The collection keeps ID, display-name, and BlockTypes lookups in sync and
 * exposes ElementInfo views for render/editor code that should not know the XML
 * field layout.
 */
export declare class BlockConfig {
    private customSource?;
    /** Map from numeric ID to BlockDefinition. */
    private readonly _byId;
    /** Map from lowercase name to BlockDefinition. */
    private readonly _byName;
    /** Map from XML/BlockTypes property key to BlockDefinition. */
    private readonly _byXmlType;
    /**
     * Creates lookup indexes for a parsed block list.
     *
     * @param blocks - Parsed block definitions to index.
     */
    private constructor();
    /**
     * Loads vanilla BlockConfig.xml and custom block overrides from a StarMade installation.
     *
     * @param config - StarMade tool configuration with resolved game paths.
     * @returns Immutable block configuration index.
     */
    static load(config: SMToolConfig): BlockConfig;
    /**
     * Parses a BlockConfig XML string for tests or external tooling.
     *
     * @param xml - Raw BlockConfig XML text.
     * @param blockTypes - Optional BlockTypes key-to-ID mapping.
     * @returns Immutable block configuration index.
     */
    static fromXml(xml: string, blockTypes?: Map<string, number>): BlockConfig;
    /**
     * Indexes explicit models and rejects identities that would overwrite one another.
     * @param blocks - Existing or newly created block definitions.
     * @returns Configuration with independent collection storage.
     */
    static fromBlocks(blocks: Iterable<BlockDefinition>): BlockConfig;
    /**
     * Returns a block definition by numeric block ID.
     *
     * @param id - Numeric type ID from BlockTypes.properties.
     * @returns Matching block definition, if known.
     */
    getById(id: number): BlockDefinition | undefined;
    /**
     * Returns a block definition by display name.
     *
     * @param name - Case-insensitive block display name.
     * @returns Matching block definition, if known.
     */
    getByName(name: string): BlockDefinition | undefined;
    /**
     * Returns a block definition by BlockTypes XML key.
     *
     * @param typeName - XML type name or BlockTypes property key.
     * @returns Matching block definition, if known.
     */
    getByTypeName(typeName: string): BlockDefinition | undefined;
    /**
     * Returns all values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get all(): BlockDefinition[];
    /**
     * Returns ElementInformation-inspired views for every indexed block.
     *
     * @returns Resolved block metadata grouped by identity, render, logic, recipe, factory, collision, chamber, and classification domains.
     */
    get elementInfo(): BlockElementInfo[];
    /**
     * Returns the number of values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get size(): number;
    /**
     * Returns the default iterator for this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    [Symbol.iterator](): IterableIterator<BlockDefinition>;
    /**
     * Resolves a block against this catalogue first. An optional older catalogue
     * can identify retired blocks (such as LOCK_BOX before 0.305.11) for display.
     * Neither the ID nor the XML key may have been reassigned locally.
     * This lookup never adds a legacy definition to the writable catalogue.
     */
    resolveReference(typeNameOrId: string | number, legacy?: BlockConfig): BlockReference;
    /** Resolves a parsed ingredient to a stable block reference with count. */
    resolveIngredient(ingredient: BlockIngredient): BlockIngredientReference;
    /** Returns StarMade-Open-inspired element information for a block ID. */
    getElementInfoById(id: number): BlockElementInfo | undefined;
    /** Returns StarMade-Open-inspired element information for a display name. */
    getElementInfoByName(name: string): BlockElementInfo | undefined;
    /** Returns StarMade-Open-inspired element information for a BlockTypes XML key. */
    getElementInfoByTypeName(typeName: string): BlockElementInfo | undefined;
    /**
     * Returns a new config with the supplied block inserted or replaced.
     *
     * @param block - Block definition to add or replace by ID.
     * @returns Updated immutable block configuration.
     */
    set(block: BlockDefinition): BlockConfig;
    /**
     * Returns a new config without the block matching the supplied ID.
     *
     * @param id - Numeric block ID to remove.
     * @returns Updated immutable block configuration.
     */
    delete(id: number): BlockConfig;
    /** Rebuilds lookup indexes from a staged catalogue, retaining its original file revision. */
    [reindexCatalogue](blocks: Iterable<BlockDefinition>): BlockConfig;
    /**
     * Serializes all blocks in memory, retaining symbolic type names and extensions.
     * @returns XML to use with toBlockTypesProperties for newly named block IDs.
     */
    toXml(): string;
    /**
     * Exports every XML type name as a Java Properties mapping to its numeric ID.
     * @returns Deterministic property records, escaping non-portable key characters.
     */
    toBlockTypesProperties(): string;
    /**
     * Writes only blocks that differ from vanilla into customBlockConfig.
     *
     * @param config - StarMade tool configuration with resolved custom paths.
     * @param vanilla - Vanilla config used as the diff baseline.
     */
    saveCustom(config: SMToolConfig, vanilla: BlockConfig): void;
    /**
     * Writes every indexed block into customBlockConfig/BlockConfigImport.xml.
     *
     * @param config - StarMade tool configuration with resolved custom paths.
     */
    saveAll(config: SMToolConfig): void;
    /** Keeps sibling edits tied to their own original snapshot. */
    private copyCustomSource;
    /** Checks the loaded source revision or obtains a baseline for a new catalogue. */
    private writeCustom;
    /** Loads BlockTypes.properties into Map<typeName, numericId>. */
    private static _loadBlockTypes;
    /**
     * Parses BlockTypes for StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param content - Input value for the _parseBlockTypes operation.
     * @returns The computed StarMade-Decoder value.
     */
    static _parseBlockTypes(content: string): Map<string, number>;
    /**
     * Parses File for StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param filePath - Input value for the _parseFile operation.
     * @param typeIds - Input value for the _parseFile operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _parseFile;
    /**
     * Parses Xml for StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param xml - Input value for the _parseXml operation.
     * @param typeIds - Input value for the _parseXml operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _parseXml;
    /**
     * Recursively walks the parsed XML tree.
     * A Block node has @_type = TypeName (for example "GREY_HULL") and @_name = display name.
     * The numeric ID is resolved through BlockTypes.properties (typeIds).
     * In BlockConfigImport.xml, @_type may also be a direct integer ID.
     */
    private static _walkNode;
    /**
     * Handles the nodeToBlock operation used by StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param id - Input value for the _nodeToBlock operation.
     * @param typeName - Input value for the _nodeToBlock operation.
     * @param node - Input value for the _nodeToBlock operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _nodeToBlock;
    /**
     * Converts this value to Xml.
     *
     * @param blocks - Input value for the _toXml operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _toXml;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
