/**
 * @fileoverview SMBpl Parser
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { BlockPosition } from '../objects/ElementPosition.js';
/**
 * Describes the ControlLink data shape used by StarMade blueprint and segment file parsing.
 */
export interface ControlLink {
    /** Controller block position (local to the segment) */
    fromX: number;
    fromY: number;
    fromZ: number;
    /** Controlled block type */
    type: number;
    /** Controlled block positions */
    targets: Array<{
        x: number;
        y: number;
        z: number;
    }>;
}
/**
 * Describes the ControlGroup data shape used by StarMade blueprint and segment file parsing.
 */
export interface ControlGroup {
    /** Controlled block type. */
    type: number;
    /** Controlled block positions. */
    targets: Array<{
        x: number;
        y: number;
        z: number;
    }>;
}
/**
 * Describes the ControlController data shape used by StarMade blueprint and segment file parsing.
 */
export interface ControlController {
    /** Controller block position (local to the segment). */
    x: number;
    y: number;
    z: number;
    /** Control groups keyed by controlled block type. */
    groups: ControlGroup[];
}
/**
 * Describes the SmbplFile data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmbplFile {
    structureVersion: number;
    /** High-level ControlElementMap structure, preserving empty controllers. */
    controllers: ControlController[];
    /** Control links (ControlElementMap) */
    links: ControlLink[];
    /** Controller block count */
    controllerCount: number;
}
/**
 * Represents the BlueprintLogic model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintLogic implements SmbplFile {
    structureVersion: number;
    controllers: ControlController[];
    links: ControlLink[];
    controllerCount: number;
    /**
     * Creates a BlueprintLogic instance.
     *
     * @param input - Input value for the constructor operation.
     */
    constructor(input: SmbplFile);
    /**
     * Reports whether isEmpty is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isEmpty(): boolean;
    /**
     * Handles the groupCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get groupCount(): number;
    /**
     * Handles the connectionCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get connectionCount(): number;
    /**
     * Handles the controllerAt operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the controllerAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    controllerAt(position: BlockPosition): ControlController | null;
    /**
     * Handles the groupsForType operation used by StarMade blueprint and segment file parsing.
     *
     * @param type - Input value for the groupsForType operation.
     * @returns The computed StarMade-Decoder value.
     */
    groupsForType(type: number): Array<{
        controller: ControlController;
        group: ControlGroup;
    }>;
    /**
     * Handles the controllersForType operation used by StarMade blueprint and segment file parsing.
     *
     * @param type - Input value for the controllersForType operation.
     * @returns The computed StarMade-Decoder value.
     */
    controllersForType(type: number): ControlController[];
    /**
     * Handles the linksFrom operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the linksFrom operation.
     * @returns The computed StarMade-Decoder value.
     */
    linksFrom(position: BlockPosition): ControlLink[];
    /**
     * Handles the targetsOf operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the targetsOf operation.
     * @param type - Input value for the targetsOf operation.
     * @returns The computed StarMade-Decoder value.
     */
    targetsOf(position: BlockPosition, type?: number): BlockPosition[];
    /**
     * Handles the typesFrom operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the typesFrom operation.
     * @returns The computed StarMade-Decoder value.
     */
    typesFrom(position: BlockPosition): number[];
    /**
     * Reports whether isLinked is true for the current value.
     *
     * @param from - Input value for the isLinked operation.
     * @param target - Input value for the isLinked operation.
     * @param type - Input value for the isLinked operation.
     * @returns The computed StarMade-Decoder value.
     */
    isLinked(from: BlockPosition, target: BlockPosition, type?: number): boolean;
    /**
     * Returns a copy updated with StructureVersion.
     *
     * @param structureVersion - Input value for the withStructureVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withStructureVersion(structureVersion: number): BlueprintLogic;
    /**
     * Returns a copy updated with Controllers.
     *
     * @param controllers - Input value for the withControllers operation.
     * @returns The computed StarMade-Decoder value.
     */
    withControllers(controllers: ControlController[]): BlueprintLogic;
    /**
     * Returns a copy updated with Links.
     *
     * @param links - Input value for the withLinks operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLinks(links: ControlLink[]): BlueprintLogic;
    /**
     * Handles the addLink operation used by StarMade blueprint and segment file parsing.
     *
     * @param from - Input value for the addLink operation.
     * @param type - Input value for the addLink operation.
     * @param targets - Input value for the addLink operation.
     * @returns The computed StarMade-Decoder value.
     */
    addLink(from: BlockPosition, type: number, targets: BlockPosition | BlockPosition[]): BlueprintLogic;
    /**
     * Handles the removeLink operation used by StarMade blueprint and segment file parsing.
     *
     * @param from - Input value for the removeLink operation.
     * @param type - Input value for the removeLink operation.
     * @param target - Input value for the removeLink operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeLink(from: BlockPosition, type?: number, target?: BlockPosition): BlueprintLogic;
    /**
     * Handles the clearController operation used by StarMade blueprint and segment file parsing.
     *
     * @param position - Input value for the clearController operation.
     * @returns The computed StarMade-Decoder value.
     */
    clearController(position: BlockPosition): BlueprintLogic;
    /**
     * Handles the moveController operation used by StarMade blueprint and segment file parsing.
     *
     * @param from - Input value for the moveController operation.
     * @param to - Input value for the moveController operation.
     * @returns The computed StarMade-Decoder value.
     */
    moveController(from: BlockPosition, to: BlockPosition): BlueprintLogic;
}
/**
 * Parses Smbpl for StarMade blueprint and segment file parsing.
 *
 * @param data - Input value for the parseSmbpl operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSmbpl(data: Buffer | Uint8Array): BlueprintLogic;
