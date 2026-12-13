/**
 * @fileoverview Entity  Module  Exports
 *
 * Provides legacy typed parsers for StarMade entity files and related domain structures.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * entity/index.ts — typed parsers by StarMade file type.
 *
 * Each parser takes the root Tag produced by readFrom() and returns
 * a TypeScript object with extracted semantic fields.
 *
 * Java reference source:
 *   - PlayerCharacter.java
 *   - PlayerState.java
 *   - SegmentController.java (Ship, SpaceStation, Shop)
 *   - FactionManager.java
 *   - SimulationManager.java
 */
export { parsePlayerCharacter } from './PlayerCharacter.js';
export { parsePlayerState } from './PlayerState.js';
export { parseSegmentController } from './SegmentController.js';
export { parseFactions } from './Factions.js';
export { parseCatalog } from './Catalog.js';
export { parseFloatingItems } from './FloatingItems.js';
