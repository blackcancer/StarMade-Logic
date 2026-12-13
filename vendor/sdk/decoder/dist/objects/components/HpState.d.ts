/** @fileoverview Immutable health state preserving independent integer widths and opaque controller extensions. */
import { Tag } from '../../core/Tag.js';
import { TagType } from '../../core/TagType.js';
import { type TagReadOptions } from '../../core/TagParser.js';
import type { SerializableTagElement } from '../../serializable/SerializableTagElement.js';
/** Widths concern stored values, not the health-controller class identifier (always 1). */
export interface HpStateOptions extends TagReadOptions {
    hpType?: TagType.INT | TagType.LONG;
    armorType?: TagType.INT | TagType.LONG;
}
/** All editable persisted health fields; no health or armor values are recalculated. */
export interface HpStateFields {
    hp: bigint;
    maxHp: bigint;
    armorHp: bigint;
    maxArmorHp: bigint;
    rebootStarted: bigint;
    rebootTime: bigint;
    rebootRecover: boolean;
    currentHPMatch: SerializableTagElement;
}
/** Health-controller class 1, including historical INT health and optional reboot recovery. */
export declare class HpState implements HpStateFields {
    #private;
    readonly hp: bigint;
    readonly maxHp: bigint;
    readonly armorHp: bigint;
    readonly maxArmorHp: bigint;
    readonly rebootStarted: bigint;
    readonly rebootTime: bigint;
    readonly rebootRecover: boolean;
    /** Legacy constructor selector for INT fields; never a persisted controller class. */
    static readonly CLASS_INT = 0;
    /** Legacy constructor selector for LONG fields; never a persisted controller class. */
    static readonly CLASS_LONG = 1;
    readonly classId = 1;
    readonly hpType: TagType.INT | TagType.LONG;
    readonly armorType: TagType.INT | TagType.LONG;
    /** The first argument retains the old SDK width selector; explicit widths override it. */
    constructor(width: number, hp: bigint, maxHp: bigint, armorHp: bigint, maxArmorHp: bigint, rebootStarted: bigint, rebootTime: bigint, rebootRecover: boolean, currentHPMatch?: SerializableTagElement, options?: HpStateOptions);
    /** Fresh immutable empty state using the historical INT constructor selector. */
    static readonly EMPTY: HpState;
    /** Detached serialized block-count payload. */
    get currentHPMatch(): SerializableTagElement;
    /** Whether the stored HP value is positive. */
    get isAlive(): boolean;
    /** Integer percentage of stored values, with the historical empty maximum convention. */
    get hpPercent(): number;
    /** Whether a nonzero positive reboot start is stored. */
    get isRebooting(): boolean;
    /** Reads class 1 with two independent, homogeneous INT/LONG pairs. */
    static fromTag(tag: Tag, options?: TagReadOptions): HpState;
    /** Semantic baseline for positional patching; SERIALIZABLE data is copied on every call. */
    private fields;
    /** Retains names, omitted optional recovery and every nested extension. */
    private valuesTag;
    /** Returns a detached tree, replacing only explicitly changed values. */
    toTag(): Tag;
    /** Edits stored fields while retaining widths and source extensions. */
    with(changes: Partial<HpStateFields>): HpState;
    /** Edits the persisted current HP only. */
    withHp(hp: bigint): HpState;
    /** Edits the persisted maximum HP only. */
    withMaxHp(maxHp: bigint): HpState;
    /** Human-readable stored values. */
    toString(): string;
}
