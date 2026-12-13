/**
 * @fileoverview Immutable simulation records retaining opaque fields and complete Tag file envelopes.
 * Contract inspected locally in StarMade-Open decf3a1: SimulationManager, SimulationGroup,
 * TargetSectorSimulationGroup, AttackSingleEntitySimulationGroup, SimPrograms and NPCFactionManager.
 */
import { Tag } from '../core/Tag.js';
import { type TagReadOptions } from '../core/TagParser.js';
import type { Vector3i } from '../types/Vectors.js';
/** Editable semantic fields of an immutable group; metadata is explicit subtype data. */
export interface SimulationGroupFields {
    version: number;
    type: number;
    members: readonly string[];
    startTime: bigint;
    startSector: Vector3i;
    programId: number;
    metadata: Tag;
}
/** One supported group, including the mandatory start sector and complete metadata payload. */
export declare class SimulationGroup implements SimulationGroupFields {
    readonly version: number;
    readonly type: number;
    readonly startTime: bigint;
    readonly programId: number;
    private readonly memberValues;
    private readonly sector;
    private readonly meta;
    private readonly options;
    /** Creates a validated group; BYTE zero is the real default metadata only for a ravaging group. */
    constructor(version: number, type: number, members: readonly string[], startTime: bigint, startSector: Vector3i, programId: number, metadata?: Tag, options?: TagReadOptions);
    /** Detached member identifiers cannot mutate an existing model. */
    get members(): string[];
    /** Detached coordinates cannot mutate an existing model. */
    get startSector(): Vector3i;
    /** Detached metadata includes subtype-specific extensions. */
    get metadata(): Tag;
    /** Returns a validated edit without sharing mutable caller-owned arrays, vectors or Tags. */
    with(changes: Partial<SimulationGroupFields>): SimulationGroup;
    /** Reads required current/legacy fields strictly and retains every unmodelled trailing field. */
    static fromTag(tag: Tag, options?: TagReadOptions): SimulationGroup;
    /** Renders only edited fields, retaining root/member names and all unknown slots. */
    toTag(): Tag;
    /** Stable diagnostic representation uses the group's actual persisted fields. */
    toString(): string;
    /** Known fields retain original member names by position when replacing a collection. */
    private fields;
}
/** Only the NPC manager version is modeled; other source fields remain opaque. */
export declare class NPCFactionManager {
    readonly version: number;
    private readonly options;
    /** Creates the supported version-zero manager. */
    constructor(version: number, options?: TagReadOptions);
    /** Returns a validated immutable edit, retaining the original source/envelope. */
    with(changes: {
        version?: number;
    }): NPCFactionManager;
    /** Reads the mandatory version byte and preserves extensions. */
    static fromTag(root: Tag, options?: TagReadOptions): NPCFactionManager;
    /** Reads with caller limits and snapshots the original binary envelope. */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): NPCFactionManager;
    /** Returns a detached tree with source extensions intact. */
    toTag(): Tag;
    /** Returns detached bytes, preserving an unchanged original file exactly. */
    toBuffer(): Buffer;
    /** Human-readable supported manager version. */
    toString(): string;
}
/** Semantic state: uniqueGroups is the next group-ID counter, never a timestamp. */
export interface SimulationStateFields {
    version: number;
    groups: readonly SimulationGroup[];
    uniqueGroups: bigint;
}
/** Immutable group collection and group-ID generator, with lossless source retention. */
export declare class SimulationState implements SimulationStateFields {
    readonly version: number;
    readonly uniqueGroups: bigint;
    private readonly values;
    private readonly options;
    /** Validates and snapshots groups under the same caller-selected traversal/output budgets. */
    constructor(version: number, groups: readonly SimulationGroup[], uniqueGroups: bigint, options?: TagReadOptions);
    /** Detached array of immutable group snapshots. */
    get groups(): SimulationGroup[];
    /** @deprecated Misnamed legacy alias for uniqueGroups; this is not an update time. */
    get lastUpdate(): bigint;
    /** Returns a validated state edit preserving original fields and the binary envelope. */
    with(changes: Partial<SimulationStateFields>): SimulationState;
    /** Adds a detached group without inventing group-ID allocation or gameplay behavior. */
    addGroup(group: SimulationGroup): SimulationState;
    /** Removes an existing group; invalid positions fail explicitly. */
    removeGroup(index: number): SimulationState;
    /** Explicitly updates the group-ID generator without treating it as a timestamp. */
    withUniqueGroups(value: bigint): SimulationState;
    /** @deprecated Use withUniqueGroups; the supplied value is a group-ID counter. */
    withLastUpdate(value: bigint): SimulationState;
    /** Reads required fields strictly; the legacy absent counter defaults to zero as in the Java reader. */
    static fromTag(root: Tag, options?: TagReadOptions): SimulationState;
    /** Reads with caller limits and snapshots the original binary envelope. */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): SimulationState;
    /** Returns a detached source-preserving tree, validating all output limits. */
    toTag(): Tag;
    /** Returns detached bytes with exact no-op and reverted output. */
    toBuffer(): Buffer;
    /** Diagnostic output names the counter according to its actual meaning. */
    toString(): string;
    /** Projects only modeled fields; source-only slots and names remain retained. */
    private fields;
}
