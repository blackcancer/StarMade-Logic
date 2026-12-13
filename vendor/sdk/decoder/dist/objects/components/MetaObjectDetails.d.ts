import type { ItemStack } from './Inventory.js';
/** Game-owned family, with `unknown` reserved for modded type IDs. */
export type MetaObjectCategory = 'weapon' | 'helmet' | 'flashlight' | 'logbook' | 'blueprint' | 'recipe' | 'build-prohibiter' | 'virtual-blueprint' | 'block-storage' | 'unknown';
/** Whether the native payload was decoded, absent, unfamiliar or malformed. */
export type MetaObjectStatus = 'ready' | 'absent' | 'unknown' | 'invalid';
/** Stable, language-neutral fields; absent fields are omitted, never synthesized. */
export interface MetaObjectProperties {
    readonly damage?: number;
    readonly healingPower?: number;
    readonly supplyPower?: number;
    readonly projectileSpeed?: number;
    readonly reloadMs?: number;
    readonly colorRgba?: readonly [number, number, number, number];
    readonly range?: number;
    readonly radius?: number;
    readonly marking?: string;
    readonly markerName?: string;
    /** Signed 64-bit encoded marker location as an exact decimal string. */
    readonly markerLocation?: string;
    readonly chargePerSecond?: number;
    readonly active?: boolean;
    /** Stored signed model byte, without a localized label. */
    readonly model?: number;
    readonly text?: string;
    readonly blueprintName?: string;
    readonly blueprintUid?: string;
    readonly blueprintGoalBytes?: number;
    readonly blueprintProgressBytes?: number;
    readonly storageBytes?: number;
    readonly recipeVersion?: 'v0' | 'v1' | 'v2';
    readonly recipeProductCount?: number;
    /** Signed 32/64-bit game values represented exactly as decimal strings. */
    readonly producedGoods?: string;
    readonly fixedPrice?: string;
    readonly maxLevel?: number;
}
/** Native identity and a detached, bounded view of an ItemStack's payload. */
export interface MetaObjectDetails {
    readonly category: MetaObjectCategory;
    readonly status: MetaObjectStatus;
    readonly typeId: number;
    readonly subtype: number | null;
    readonly instanceId: number | null;
    /** Zero-based index in StarMade's `meta-icons` sheet, when determined. */
    readonly iconIndex: number | null;
    readonly properties: Readonly<MetaObjectProperties>;
    /** Missing, wrong-type or unrepresentable known fields; empty for other statuses. */
    readonly invalidFields: readonly string[];
}
/** Projects a special inventory item without changing its stored Tag or bytes. */
export declare function describeMetaObject(item: ItemStack): MetaObjectDetails | null;
