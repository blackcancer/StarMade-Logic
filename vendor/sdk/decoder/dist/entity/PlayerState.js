import { PlayerState } from '../objects/PlayerState.js';
import { Vector3i, Vector3f } from '../types/Vectors.js';
/** Parses through the shared schema and returns independently mutable DTO coordinates. */
export function parsePlayerState(root, options = {}) {
    const model = PlayerState.fromTag(root, options);
    const current = model.currentSector, logout = model.logoutSector, local = model.logoutLocalPos;
    return {
        credits: model.credits,
        currentSector: current ? new Vector3i(current.x, current.y, current.z) : undefined,
        logoutSector: logout ? new Vector3i(logout.x, logout.y, logout.z) : undefined,
        logoutLocalPos: local ? new Vector3f(local.x, local.y, local.z) : undefined,
        lastLogin: model.lastLogin, lastLogout: model.lastLogout,
        hasCreativeMode: model.hasCreativeMode, lastEnteredEntity: model.lastEnteredEntity,
        factionId: model.factionId, factionSuspended: model.factionSuspended, factionRank: model.factionSuspended,
    };
}
