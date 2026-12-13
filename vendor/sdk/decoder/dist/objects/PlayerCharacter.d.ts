/** @fileoverview Editable player-character records without transform calculations. */
import { Tag } from '../core/Tag.js';
import type { TagReadOptions } from '../core/TagParser.js';
import { TagModelFile } from '../core/TagModelFile.js';
import type { Vector3i } from '../types/Vectors.js';
import { AiConfigurationState } from './EntitySlotObjects.js';
/** Named persisted transformable values; the matrix remains an uninterpreted 16-float list. */
export interface PlayerTransformableFields {
    mass: number;
    transformValues: readonly number[];
    /** Legacy boolean projection of the BYTE placeholder; use aiConfiguration to inspect AI data. */
    noAI: boolean;
    sectorPosition: Vector3i;
    factionId: number;
    owner: string;
}
/** Immutable transformable record; opaque AI/spawn/controller fields are retained. */
export declare class PlayerTransformable implements PlayerTransformableFields {
    readonly mass: number;
    readonly noAI: boolean;
    readonly factionId: number;
    readonly owner: string;
    private readonly file;
    private readonly matrix;
    readonly sectorPosition: Vector3i;
    /** Creates a complete record from explicit values, without generating any geometry. */
    constructor(mass: number, transformValues: readonly number[], noAI: boolean, sectorPosition: Vector3i, factionId: number, owner: string, extra?: readonly Tag[], options?: TagReadOptions, source?: TagModelFile);
    /** Detached values in the original stored order; no matrix multiplication or inversion is performed. */
    get transformValues(): number[];
    /** Saved AI configuration, or null when the slot contains the no-AI byte placeholder. */
    get aiConfiguration(): AiConfigurationState | null;
    /** Explicitly replaces an AI configuration or writes the game's no-AI byte placeholder. */
    withAiConfiguration(value: AiConfigurationState | null): PlayerTransformable;
    /** Reads mandatory mass/matrix and legacy optional fields while retaining all source data. */
    static fromTag(tag: Tag, options?: TagReadOptions): PlayerTransformable;
    /** Derives a complete view from private bounded storage. */
    private static fromFile;
    /** Returns a validated revision preserving names and every untouched source field. */
    with(changes: Partial<PlayerTransformableFields>): PlayerTransformable;
    /** Detached complete record, including unknown AI/spawn fields. */
    toTag(): Tag;
    /** JSON exposes only represented data, not private binary storage. */
    toJSON(): PlayerTransformableFields;
}
/** Player-character format model with immutable edits and original file envelopes. */
export declare class PlayerCharacter {
    readonly id: number;
    readonly speed: number;
    readonly stepHeight: number;
    readonly transformable: PlayerTransformable;
    private readonly file;
    /** Creates a complete character record with explicit persisted values. */
    constructor(id: number, speed: number, stepHeight: number, transformable: PlayerTransformable, options?: TagReadOptions, source?: TagModelFile);
    /** Stored sector coordinate; no world-space transformation is applied. */
    get sectorPosition(): Vector3i;
    /** Stored faction ID. */
    get factionId(): number;
    /** Stored owner string. */
    get owner(): string;
    /** Updates the positional ID while retaining its actual source name. */
    withId(id: number): PlayerCharacter;
    /** Updates a finite float32 speed. */
    withSpeed(speed: number): PlayerCharacter;
    /** Updates the stored step-height value. */
    withStepHeight(height: number): PlayerCharacter;
    /** Updates only the nested faction field. */
    withFactionId(id: number): PlayerCharacter;
    /** Updates only the nested owner field. */
    withOwner(owner: string): PlayerCharacter;
    /** Replaces the nested record without rebuilding or losing the character's extensions. */
    withTransformable(value: PlayerTransformable): PlayerCharacter;
    /** Validates an edited root before exposing it. */
    private updated;
    /** Detached complete root. */
    toTag(): Tag;
    /** Preserves original compression, version and trailing bytes. */
    toBuffer(): Buffer;
    /** Reads the actual positional tuple, independent from field names. */
    static fromTag(root: Tag, options?: TagReadOptions): PlayerCharacter;
    /** Projects known fields from a private immutable root. */
    private static fromFile;
    /** Reads a complete file with shared resource budgets charged once. */
    static fromBuffer(data: Uint8Array, options?: TagReadOptions): PlayerCharacter;
    /** Plain JSON data without retained binary metadata. */
    toJSON(): object;
    /** Human-readable file summary. */
    toString(): string;
}
