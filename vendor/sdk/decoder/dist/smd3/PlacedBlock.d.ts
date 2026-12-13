/** @fileoverview A block value located in one entity's grid, with optional catalogue metadata. */
import type { BlockDefinition } from '../config/BlockConfig.js';
import type { BlockPosition } from '../objects/ElementPosition.js';
import { BlockState } from './BlockState.js';
/** Immutable positional snapshot; attached entities keep separate grids and transforms. */
export declare class PlacedBlock {
    readonly state: BlockState;
    readonly definition?: BlockDefinition | undefined;
    readonly position: Readonly<BlockPosition>;
    /** Captures a position and an immutable state; catalogue lookup may legitimately be absent. */
    constructor(position: BlockPosition, state: BlockState, definition?: BlockDefinition | undefined);
    /** Local cell inside its 32-cube segment. */
    get localPosition(): BlockPosition;
    /** Segment origin in entity-grid coordinates. */
    get segmentOrigin(): BlockPosition;
    /** JSON-safe snapshot with the full block definition kept outside mesh payloads. */
    toJSON(): {
        position: BlockPosition;
        state: ReturnType<BlockState['toJSON']>;
    };
}
