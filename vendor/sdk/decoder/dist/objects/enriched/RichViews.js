/**
 * @fileoverview BlockConfig-Enriched Object Views
 *
 * Builds high-level views that resolve raw StarMade block identifiers into BlockConfig definitions, names, and aggregate statistics.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Enriched views add BlockConfig information to existing domain classes.
 *
 * Pattern: each view wraps the original object and exposes additional helpers
 * that use BlockRegistry to resolve human-readable block names and metadata.
 *
 * These classes are purely additive: they never mutate the base objects.
 *
 * Usage:
 *   BlockRegistry.init(BlockConfig.load(cfg));
 *   const rich = new RichSegmentController(ship);
 *   rich.controlLinks       // ControlLinkRich[] with blockName and blockDef
 *   rich.blockStats.byType  // BlockCountRich[] with mass, price, and HP totals
 *   enrichSmd3(smd3File)    // RichBlockData[] with blockName, hp, and mass
 */
import { BlockRegistry } from '../../config/BlockRegistry.js';
import { indexToPos as smd3IndexToPos } from '../../smd3/Smd3Parser.js';
/**
 * Handles the enrichControlLinks operation used by enriched object views.
 *
 * @param mapper - Input value for the enrichControlLinks operation.
 * @returns The computed StarMade-Decoder value.
 */
export function enrichControlLinks(mapper) {
    return mapper.links.map(link => ({
        link,
        blockName: BlockRegistry.getName(link.type),
        blockDef: BlockRegistry.get(link.type),
    }));
}
/**
 * Handles the enrichBlockCounts operation used by enriched object views.
 *
 * @param ecm - Input value for the enrichBlockCounts operation.
 * @returns The computed StarMade-Decoder value.
 */
export function enrichBlockCounts(ecm) {
    return ecm.counts
        .filter(c => c.count > 0)
        .map(c => {
        const def = BlockRegistry.get(c.type);
        return {
            count: c,
            blockName: def?.name ?? `block#${c.type}`,
            totalMass: (def?.mass ?? 0) * c.count,
            totalPrice: (def?.price ?? 0) * c.count,
            totalHp: (def?.hp ?? 0) * c.count,
            blockDef: def ?? null,
        };
    })
        .sort((a, b) => b.count.count - a.count.count);
}
/**
 * Returns BlockCountStats.
 *
 * @param ecm - Input value for the getBlockCountStats operation.
 * @returns The computed StarMade-Decoder value.
 */
export function getBlockCountStats(ecm) {
    const entries = enrichBlockCounts(ecm);
    return {
        totalBlocks: entries.reduce((s, e) => s + e.count.count, 0),
        totalMass: entries.reduce((s, e) => s + e.totalMass, 0),
        totalPrice: entries.reduce((s, e) => s + e.totalPrice, 0),
        totalHp: entries.reduce((s, e) => s + e.totalHp, 0),
        byType: entries,
    };
}
/**
 * Enriches all non-empty blocks in a segment.
 */
export function enrichSegment(seg) {
    const result = [];
    for (let i = 0; i < seg.blocks.length; i++) {
        const block = seg.blocks[i];
        if (block.type === 0)
            continue;
        const def = BlockRegistry.get(block.type);
        result.push({
            position: smd3IndexToPos(i),
            block,
            blockName: def?.name ?? `block#${block.type}`,
            blockDef: def ?? null,
        });
    }
    return result;
}
/**
 * Enriches every segment of a parsed .smd3 file.
 */
export function enrichSmd3(smd3) {
    return smd3.segments.map(seg => ({
        segment: seg,
        blocks: enrichSegment(seg),
    }));
}
/**
 * Returns SegmentStats.
 *
 * @param seg - Input value for the getSegmentStats operation.
 * @returns The computed StarMade-Decoder value.
 */
export function getSegmentStats(seg) {
    const typeCounts = new Map();
    for (const b of seg.blocks) {
        if (b.type !== 0)
            typeCounts.set(b.type, (typeCounts.get(b.type) ?? 0) + 1);
    }
    let totalMass = 0;
    const topTypes = [...typeCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([type, count]) => {
        const def = BlockRegistry.get(type);
        const mass = (def?.mass ?? 0) * count;
        totalMass += mass;
        return { type, name: def?.name ?? `block#${type}`, count, mass };
    });
    return {
        totalBlocks: seg.blockCount,
        uniqueTypes: typeCounts.size,
        totalMass,
        topTypes,
    };
}
/**
 * Handles the enrichInventory operation used by enriched object views.
 *
 * @param inventory - Input value for the enrichInventory operation.
 * @returns The computed StarMade-Decoder value.
 */
export function enrichInventory(inventory) {
    return inventory.items.map(item => {
        const def = BlockRegistry.get(item.type);
        return {
            item,
            blockName: def?.name ?? `block#${item.type}`,
            totalMass: (def?.mass ?? 0) * item.count,
            totalPrice: (def?.price ?? 0) * item.count,
            blockDef: def ?? null,
        };
    });
}
// ── RichSegmentController Entity View ────────────────────────────────────────
/**
 * Represents the RichSegmentController model used by enriched object views.
 */
export class RichSegmentController {
    entity;
    /**
     * Creates a RichSegmentController instance.
     *
     * @param entity - Input value for the constructor operation.
     */
    constructor(entity) {
        this.entity = entity;
    }
    /** Control links enriched with block names and definitions. */
    get controlLinks() {
        return enrichControlLinks(this.entity.controlElementMap);
    }
    /** Enriched block statistics from the ManagerContainer ElementCountMap. */
    get blockStats() {
        const ecm = this.entity.managerContainer?.relevantElementCountMap ?? null;
        return ecm ? getBlockCountStats(ecm) : null;
    }
    /**
     * Analyzes the blocks of a .smd3 file associated with this entity.
     * @param smd3File Parsed .smd3 file loaded via parseSmd3().
     */
    analyzeSmd3(smd3File) {
        return smd3File.segments.map(getSegmentStats);
    }
    /** Compact entity summary using resolved block names. */
    summary() {
        const topTypes = [...new Set(this.entity.controlElementMap.links.map(l => l.type))]
            .slice(0, 5)
            .map(t => BlockRegistry.getName(t));
        return {
            uniqueId: this.entity.uniqueId,
            realName: this.entity.realName,
            entityType: this.entity.entityType,
            sector: this.entity.sectorPosition.toString(),
            factionId: this.entity.factionId,
            controlLinks: this.entity.controlElementMap.links.length,
            topControlTypes: topTypes,
        };
    }
}
