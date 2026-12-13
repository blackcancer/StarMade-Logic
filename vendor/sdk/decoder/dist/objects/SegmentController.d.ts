/** @fileoverview Bounded segment-controller file views and wrapper-preserving edits. */
import { Tag } from '../core/Tag.js';
import type { TagReadOptions } from '../core/TagParser.js';
import { ControlElementMapper, ElementCountMap, Long2Vector3fMap, Long2TransformMap } from './Serializables.js';
import type { Vector3i } from '../types/Vectors.js';
import type { Matrix4f } from '../types/Matrices.js';
/** Immutable file view for ships, stations and shops, without geometry or server actions. */
export declare class SegmentControllerObject {
    private readonly file;
    readonly uniqueId: string;
    readonly realName: string;
    readonly minPos: Vector3i | null;
    readonly maxPos: Vector3i | null;
    readonly factionCode: number;
    readonly owner: string;
    readonly sectorPosition: Vector3i | null;
    readonly transform: Matrix4f | null;
    private readonly matrixValues;
    readonly creatorId: number;
    readonly spawner: string;
    readonly lastModifier: string;
    readonly seed: bigint;
    readonly nonEmptySegments: number;
    readonly currentOwner: string;
    readonly lastDockerPlayer: string;
    readonly scrap: boolean;
    readonly vulnerable: boolean;
    readonly minable: boolean;
    readonly factionRights: number;
    private readonly path;
    /** Derives a view from a validated private file snapshot. */
    private constructor();
    /** Actual float-list payload in stored order, without conversion or 3D calculations. */
    get transformValues(): number[] | null;
    /** Walks only the already bounded, detached tree. */
    private serializables;
    /** Retains the caller's budgets when projecting nested serialized values. */
    private get limits();
    /** First represented controller mapping, detached from the saved bytes. */
    get controlElementMapper(): ControlElementMapper | null;
    /** First stored block count map. */
    get elementCountMap(): ElementCountMap | null;
    /** Stored vector maps; no positions are calculated. */
    get long2Vector3fMaps(): Long2Vector3fMap[];
    /** Stored transform maps; no transforms are applied. */
    get long2TransformMaps(): Long2TransformMap[];
    /** Updates the controller UID inside its original wrapper. */
    withName(name: string): SegmentControllerObject;
    /** Updates the existing display-name slot, preserving either realname spelling. */
    withRealName(name: string): SegmentControllerObject;
    /** Updates the existing nested faction field without inserting a second transformable. */
    withFactionCode(code: number): SegmentControllerObject;
    /** Replaces precisely the located controller, retaining wrapper siblings and file metadata. */
    private edit;
    /** Detached complete root, including wrapper and unknown fields. */
    toTag(): Tag;
    /** Exact source bytes for untouched and reverted models. */
    toBuffer(): Buffer;
    /** Reads one controller tree with resource limits. */
    static fromTag(root: Tag, options?: TagReadOptions): SegmentControllerObject;
    /** Reads a complete envelope-preserving file. */
    static fromBuffer(data: Uint8Array, options?: TagReadOptions): SegmentControllerObject;
    /** JSON projection excluding retained private bytes. */
    toJSON(): object;
    /** Human-readable record summary. */
    toString(): string;
}
