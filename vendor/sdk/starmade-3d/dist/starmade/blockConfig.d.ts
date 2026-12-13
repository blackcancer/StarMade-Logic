export type BlockStyleId = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export interface BlockFaceTextures {
    readonly front: number;
    readonly back: number;
    readonly top: number;
    readonly bottom: number;
    readonly right: number;
    readonly left: number;
}
export interface BlockDefinition {
    readonly id: number;
    readonly name: string;
    readonly maxHitPointsFull: number;
    readonly blockStyle: BlockStyleId;
    readonly transparent: boolean;
    readonly animated: boolean;
    readonly individualSides: number;
    readonly slab: number;
    readonly sideTexturesPointToOrientation: boolean;
    readonly hasActivationTexture: boolean;
    readonly canActivate: boolean;
    readonly drawOnlyInBuildMode: boolean;
    readonly extendedTexture: boolean;
    readonly reactorChamberSpecific: boolean;
    readonly resourceInjection: StarMadeResourceInjection;
    readonly resourceInjectionIndex: number;
    readonly lightSource: boolean;
    readonly lightSourceColor: readonly [number, number, number, number];
    readonly drawLogicConnection: boolean;
    readonly logicBlock: boolean;
    readonly logicSignaledByRail: boolean;
    readonly logicBlockButton: boolean;
    readonly lodShape: string;
    readonly lodShapeActive: string;
    readonly lodShapeStyle: 0 | 1 | 2;
    readonly lodCollisionPhysical: boolean;
    readonly textureIds: readonly number[];
    readonly slabIds: readonly number[];
    readonly textures: BlockFaceTextures;
}
export type StarMadeResourceInjection = "off" | "ore" | "flora";
export interface DecoderBlockDefinitionLike {
    readonly id: number;
    readonly name: string;
    readonly hp?: number;
    readonly maxHitPointsFull?: number;
    readonly maxHitPoints?: number;
    readonly blockStyle?: number;
    readonly transparent?: boolean;
    readonly animated?: boolean;
    readonly individualSides?: number;
    readonly slab?: number;
    readonly sideTexturesPointToOrientation?: boolean;
    readonly hasActivationTexture?: boolean;
    readonly canActivate?: boolean;
    readonly drawOnlyInBuildMode?: boolean;
    readonly drawnOnlyInBuildMode?: boolean;
    readonly onlyInBuildMode?: boolean;
    readonly extendedTexture?: boolean;
    readonly isExtendedTexture?: boolean;
    readonly reactorChamberSpecific?: boolean;
    readonly chamberRoot?: number;
    readonly resourceInjection?: string | number | {
        readonly index?: number;
        readonly name?: string;
    };
    readonly lightSource?: boolean;
    readonly lightSourceColor?: readonly number[];
    readonly drawLogicConnection?: boolean;
    readonly logicBlock?: boolean;
    readonly logicSignaledByRail?: boolean;
    readonly logicBlockButton?: boolean;
    readonly lodShape?: string;
    readonly lodShapeActive?: string;
    readonly lodShapeStyle?: number | string;
    readonly lodShapeFromFar?: number | string;
    readonly lodCollisionPhysical?: boolean;
    readonly textureIds?: readonly number[];
    readonly slabIds?: readonly number[];
    readonly xmlTypeName?: string;
}
export interface DecoderBlockElementInfoLike {
    readonly block: DecoderBlockDefinitionLike;
    readonly identity: {
        readonly id: number;
        readonly typeName: string;
        readonly name: string;
    };
    readonly render: {
        readonly style: {
            readonly id: number;
        };
        readonly textureIds: readonly number[];
        readonly transparent: boolean;
        readonly animated: boolean;
        readonly individualSides: number;
        readonly sideTexturesPointToOrientation: boolean;
        readonly hasActivationTexture: boolean;
        readonly extendedTexture: boolean;
        readonly drawOnlyInBuildMode: boolean;
        readonly resourceInjection: {
            readonly index: number;
            readonly key?: string;
        };
        readonly lightSource: boolean;
        readonly lightSourceColor: readonly number[];
        readonly lodShape: string;
        readonly lodShapeActive: string;
        readonly lodShapeStyle: number;
    };
    readonly logic: {
        readonly canActivate: boolean;
        readonly drawLogicConnection: boolean;
        readonly signal: boolean;
        readonly signaledByRail: boolean;
        readonly button: boolean;
    };
    readonly collision: {
        readonly lodCollisionPhysical: boolean;
    };
    readonly chamber: {
        readonly specific: boolean;
    };
}
/**
 * Resolves native atlas animation from the caller's block catalogue.
 * @param block - Block metadata from the installed BlockConfig or an override.
 * @returns Whether this block participates in the four-frame atlas animation.
 * @remarks IDs do not determine animation. System blocks such as the ship core,
 * shield capacitor and reactors have genuine frame sequences in the native pack.
 */
export declare function starMadeBlockUsesTextureAnimation(block: Pick<BlockDefinition, "id" | "animated"> | Pick<DecoderBlockDefinitionLike, "id" | "animated">): boolean;
export declare function blockDefinitionFromConfig(input: DecoderBlockDefinitionLike): BlockDefinition;
export declare function blockDefinitionFromElementInfo(input: DecoderBlockElementInfoLike): BlockDefinition;
export declare function starMadeBlockTextureOrientationCode(block: Pick<BlockDefinition, "blockStyle" | "individualSides"> | undefined, side: number, orientation: number): number;
export declare function resolveStarMadeBlockTextureId(block: Pick<BlockDefinition, "textureIds" | "blockStyle" | "individualSides" | "hasActivationTexture">, side: number, orientation: number, active: boolean): number;
export declare function resolveStarMadeBlockTextureLayerLocal(block: Pick<BlockDefinition, "textureIds" | "blockStyle" | "individualSides" | "hasActivationTexture">, side: number, orientation: number, active: boolean): {
    readonly textureId: number;
    readonly layer: number;
    readonly localTile: number;
    readonly orientationCode: number;
};
export declare function starMadeHitPointsCodeFromByteHp(value: number): number;
export declare function starMadeResourceOverlay(block: Pick<BlockDefinition, "resourceInjectionIndex"> | undefined, orientation: number): number;
export declare function normalizeTextureIds(textureIds: readonly number[], individualSides: number): readonly number[];
export declare function faceTexturesFromTextureIds(textureIds: readonly number[]): BlockFaceTextures;
//# sourceMappingURL=blockConfig.d.ts.map