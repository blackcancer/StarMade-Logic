import { SegmentControllerObject } from '../objects/SegmentController.js';
import { Vector3i } from '../types/Vectors.js';
import { Matrix4f } from '../types/Matrices.js';
/** Reads direct controllers and supported wrappers through the same format model used for edits. */
export function parseSegmentController(root, options = {}) {
    const model = SegmentControllerObject.fromTag(root, options);
    const min = model.minPos, max = model.maxPos, sector = model.sectorPosition;
    return {
        uniqueId: model.uniqueId, realName: model.realName,
        minPos: min ? new Vector3i(min.x, min.y, min.z) : undefined,
        maxPos: max ? new Vector3i(max.x, max.y, max.z) : undefined,
        creatorId: model.creatorId, spawner: model.spawner, lastModifier: model.lastModifier, seed: model.seed,
        currentOwner: model.currentOwner, lastDockerPlayer: model.lastDockerPlayer,
        transform: model.transform ? Object.assign(new Matrix4f(), model.transform) : undefined,
        transformValues: model.transformValues ?? undefined,
        sectorPosition: sector ? new Vector3i(sector.x, sector.y, sector.z) : undefined,
        factionCode: model.factionCode, owner: model.owner,
        scrap: model.scrap, vulnerable: model.vulnerable, minable: model.minable,
        factionRights: model.factionRights, nonEmptySegments: model.nonEmptySegments,
    };
}
