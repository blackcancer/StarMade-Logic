import type { BlockPosition } from '../objects/ElementPosition.js';
/** Verifies signed int32 entity-grid coordinates; fractions are never rounded silently. */
export declare function validateBlockPosition(position: BlockPosition): void;
/** Segment origin in entity-grid coordinates, including floor division for negative positions. */
export declare function segmentOriginOf(position: BlockPosition): BlockPosition;
/** Local cell coordinates in [0,31], even for negative entity-grid positions. */
export declare function localPositionOf(position: BlockPosition): BlockPosition;
/** SMD3 region coordinates; region boundaries include the game's eight-segment shift. */
export declare function regionCoordinatesOf(position: BlockPosition): BlockPosition;
/** Stable key for an already validated integer position. */
export declare function blockPositionKey(position: BlockPosition): string;
