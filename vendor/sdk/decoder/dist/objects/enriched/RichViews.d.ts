/**
 * @fileoverview BlockConfig-Enriched Object Views
 *
 * Builds high-level views that resolve raw StarMade block identifiers into BlockConfig definitions, names, and aggregate statistics.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { BlockDefinition } from '../../config/BlockConfig.js';
import type { ControlLink, BlockCount } from '../Serializables.js';
import type { ControlElementMapper, ElementCountMap } from '../Serializables.js';
import type { BlockData, Smd3File, SegmentData } from '../../smd3/Smd3Parser.js';
import type { ItemStack, Inventory } from '../components/Inventory.js';
import type { SegmentController } from '../entities/SegmentController.js';
import type { BlockPosition } from '../ElementPosition.js';
/**
 * Describes the ControlLinkRich data shape used by enriched object views.
 */
export interface ControlLinkRich {
    /** Original control-link payload. */
    readonly link: ControlLink;
    /** Controlled block name resolved from BlockConfig. */
    readonly blockName: string;
    /** Full block definition, or null when no registry entry exists. */
    readonly blockDef: BlockDefinition | null;
}
/**
 * Handles the enrichControlLinks operation used by enriched object views.
 *
 * @param mapper - Input value for the enrichControlLinks operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function enrichControlLinks(mapper: ControlElementMapper): ControlLinkRich[];
/**
 * Describes the BlockCountRich data shape used by enriched object views.
 */
export interface BlockCountRich {
    /** Original block-count payload. */
    readonly count: BlockCount;
    /** Resolved block name. */
    readonly blockName: string;
    /** Total mass contributed by this block type. */
    readonly totalMass: number;
    /** Total price contributed by this block type. */
    readonly totalPrice: number;
    /** Total hit points contributed by this block type. */
    readonly totalHp: number;
    /** Full block definition, or null for unknown block types. */
    readonly blockDef: BlockDefinition | null;
}
/**
 * Handles the enrichBlockCounts operation used by enriched object views.
 *
 * @param ecm - Input value for the enrichBlockCounts operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function enrichBlockCounts(ecm: ElementCountMap): BlockCountRich[];
/** Aggregate statistics computed from an ElementCountMap. */
export interface BlockCountStats {
    totalBlocks: number;
    totalMass: number;
    totalPrice: number;
    totalHp: number;
    byType: BlockCountRich[];
}
/**
 * Returns BlockCountStats.
 *
 * @param ecm - Input value for the getBlockCountStats operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function getBlockCountStats(ecm: ElementCountMap): BlockCountStats;
/**
 * Describes the BlockDataRich data shape used by enriched object views.
 */
export interface BlockDataRich {
    /** Local position within the segment. */
    readonly position: BlockPosition;
    /** Original block payload. */
    readonly block: BlockData;
    /** Resolved block name. */
    readonly blockName: string;
    /** Full block definition, or null for unknown block types. */
    readonly blockDef: BlockDefinition | null;
}
/**
 * Enriches all non-empty blocks in a segment.
 */
export declare function enrichSegment(seg: SegmentData): BlockDataRich[];
/**
 * Enriches every segment of a parsed .smd3 file.
 */
export declare function enrichSmd3(smd3: Smd3File): Array<{
    segment: SegmentData;
    blocks: BlockDataRich[];
}>;
/** Statistics computed for an enriched segment. */
export interface SegmentStats {
    totalBlocks: number;
    uniqueTypes: number;
    totalMass: number;
    topTypes: Array<{
        type: number;
        name: string;
        count: number;
        mass: number;
    }>;
}
/**
 * Returns SegmentStats.
 *
 * @param seg - Input value for the getSegmentStats operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function getSegmentStats(seg: SegmentData): SegmentStats;
/**
 * Describes the ItemStackRich data shape used by enriched object views.
 */
export interface ItemStackRich {
    readonly item: ItemStack;
    readonly blockName: string;
    readonly totalMass: number;
    readonly totalPrice: number;
    readonly blockDef: BlockDefinition | null;
}
/**
 * Handles the enrichInventory operation used by enriched object views.
 *
 * @param inventory - Input value for the enrichInventory operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function enrichInventory(inventory: Inventory): ItemStackRich[];
/**
 * Represents the RichSegmentController model used by enriched object views.
 */
export declare class RichSegmentController {
    private readonly entity;
    /**
     * Creates a RichSegmentController instance.
     *
     * @param entity - Input value for the constructor operation.
     */
    constructor(entity: SegmentController);
    /** Control links enriched with block names and definitions. */
    get controlLinks(): ControlLinkRich[];
    /** Enriched block statistics from the ManagerContainer ElementCountMap. */
    get blockStats(): BlockCountStats | null;
    /**
     * Analyzes the blocks of a .smd3 file associated with this entity.
     * @param smd3File Parsed .smd3 file loaded via parseSmd3().
     */
    analyzeSmd3(smd3File: Smd3File): SegmentStats[];
    /** Compact entity summary using resolved block names. */
    summary(): {
        uniqueId: string;
        realName: string;
        entityType: string;
        sector: string;
        factionId: number;
        controlLinks: number;
        topControlTypes: string[];
    };
}
