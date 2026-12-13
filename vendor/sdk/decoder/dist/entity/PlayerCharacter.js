import { PlayerCharacter } from '../objects/PlayerCharacter.js';
import { Vector3i } from '../types/Vectors.js';
/** Reads the shared positional character schema, independent of field names. */
export function parsePlayerCharacter(root, options = {}) {
    const model = PlayerCharacter.fromTag(root, options), sector = model.sectorPosition;
    return {
        id: model.id, speed: model.speed, stepHeight: model.stepHeight,
        transformValues: model.transformable.transformValues,
        sectorPosition: new Vector3i(sector.x, sector.y, sector.z),
        factionCode: model.factionId, owner: model.owner,
    };
}
