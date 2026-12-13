/** @fileoverview Strict simulation DTOs backed by the immutable, envelope-preserving domain model. */
import type { Tag } from '../core/Tag.js';
import type { TagReadOptions } from '../core/TagParser.js';
import type { Vector3i } from '../types/Vectors.js';
import { SimulationState } from '../objects/Simulation.js';
/** Editable group projection; raw preserves source-only fields when semantic fields are changed. */
export interface SimGroup {
    version: number;
    type: number;
    members: string[];
    startTime: bigint;
    startSector: Vector3i;
    programId: number;
    metadata?: Tag;
    /** Original group tree, including metadata and extensions. */
    raw?: Tag;
}
/** Simulation projection; parsed DTO fields and the simulation accessor always describe one state. */
export interface SimFile {
    version: number;
    groups: SimGroup[];
    uniqueGroups?: bigint;
    /** @deprecated Alias for uniqueGroups, the group-ID generator; not a timestamp. */
    lastUpdate?: bigint;
    /** Parsed files expose a live immutable snapshot of current DTO edits; assigning a model resets that projection. */
    simulation?: SimulationState | null;
    /** Detached source-preserving tree; use typed fields or simulation.with(...) to edit parsed files. */
    rootTag?: Tag;
}
/** Builds a strict domain state from DTO edits, preserving raw group fields and an optional source envelope. */
export declare function simulationFromFields(file: SimFile, source?: SimulationState, options?: TagReadOptions): SimulationState;
/** Parses strictly with caller-selected limits, retaining compression/version/trailing bytes and detached DTO data. */
export declare function parseSim(data: Buffer | Uint8Array, options?: TagReadOptions): SimFile;
