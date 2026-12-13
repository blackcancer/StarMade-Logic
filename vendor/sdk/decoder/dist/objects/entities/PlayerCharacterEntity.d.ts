/** @fileoverview Immutable player-character entity with positional field edits and retained file envelopes. */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { GameEntity, type GameEntityChanges } from './GameEntity.js';
import { type EntityField } from '../EntityFieldView.js';
/** Character fields are always derived from the same private root used for serialization. */
export declare class PlayerCharacterEntity extends GameEntity {
    private readonly file;
    readonly entityType = "PLAYER_CHARACTER";
    readonly entityType_ = "PLAYER_CHARACTER";
    readonly id: number;
    readonly speed: number;
    readonly stepHeight: number;
    readonly noAI: boolean;
    /** Reads actual positional fields independently of their optional names. */
    private constructor();
    /** Editable scalar field views retain the complete source tree. */
    get fields(): readonly EntityField<PlayerCharacterEntity>[];
    /** Finds a semantic field without exposing the retained source Tags. */
    getField(key: string): EntityField<PlayerCharacterEntity> | null;
    /** Patches only explicitly requested transformable fields. */
    protected _clone(overrides: Partial<GameEntityChanges>): this;
    /** Updates the positional ID, retaining its stored name. */
    withId(id: number): PlayerCharacterEntity;
    /** Updates finite float32 speed without rewriting any transformable fields. */
    withSpeed(speed: number): PlayerCharacterEntity;
    /** Updates finite float32 step height without rewriting any other fields. */
    withStepHeight(stepHeight: number): PlayerCharacterEntity;
    /** Validates a changed field before exposing the new immutable snapshot. */
    private updated;
    /** Complete detached root, including unknown fields. */
    toTag(): Tag;
    /** Exact original or reverted bytes; edits retain compression/version/trailing data. */
    toBuffer(): Buffer;
    /** Validates and snapshots a supplied root under explicit limits. */
    static fromTag(root: Tag, options?: TagReadOptions): PlayerCharacterEntity;
    /** Reads once with shared resource budgets, retaining the original file envelope. */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): PlayerCharacterEntity;
    /** Human-readable character identity and persisted location. */
    toString(): string;
}
