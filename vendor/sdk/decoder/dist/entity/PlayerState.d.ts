/** @fileoverview Detached player-state DTOs projected from the shared validated format model. */
import type { Tag } from '../core/Tag.js';
import type { TagReadOptions } from '../core/TagParser.js';
import { Vector3i, Vector3f } from '../types/Vectors.js';
/** Compatible player-state fields with exact signed-long values and explicit faction suspension. */
export interface PlayerStateData {
    credits: bigint;
    currentSector?: Vector3i;
    logoutSector?: Vector3i;
    logoutLocalPos?: Vector3f;
    lastLogin?: bigint;
    lastLogout?: bigint;
    hasCreativeMode?: boolean;
    lastEnteredEntity?: string;
    factionId?: number;
    factionSuspended: number;
    /** @deprecated The saved pFac field is suspension state; use factionSuspended. */
    factionRank?: number;
}
/** Parses through the shared schema and returns independently mutable DTO coordinates. */
export declare function parsePlayerState(root: Tag, options?: TagReadOptions): PlayerStateData;
