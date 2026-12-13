import { localPositionOf, segmentOriginOf, validateBlockPosition } from './BlockCoordinates.js';
/** Immutable positional snapshot; attached entities keep separate grids and transforms. */
export class PlacedBlock {
    state;
    definition;
    position;
    /** Captures a position and an immutable state; catalogue lookup may legitimately be absent. */
    constructor(position, state, definition) {
        this.state = state;
        this.definition = definition;
        validateBlockPosition(position);
        this.position = Object.freeze({ ...position });
        Object.freeze(this);
    }
    /** Local cell inside its 32-cube segment. */
    get localPosition() { return localPositionOf(this.position); }
    /** Segment origin in entity-grid coordinates. */
    get segmentOrigin() { return segmentOriginOf(this.position); }
    /** JSON-safe snapshot with the full block definition kept outside mesh payloads. */
    toJSON() {
        return { position: { ...this.position }, state: this.state.toJSON() };
    }
}
