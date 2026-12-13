/**
 * @fileoverview Ships
 *
 * Defines high-level StarMade entity classes with typed fields and immutable update helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Ship, SpaceStation, ShopSpaceStation, FloatingRock — SegmentController entities.
 */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { SegmentController } from './SegmentController.js';
/**
 * Represents the Ship model used by high-level StarMade entity modelling.
 */
export declare class Ship extends SegmentController {
    readonly entityType = "SHIP";
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root: Tag, options?: TagReadOptions): Ship;
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): Ship;
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _clone(overrides: any): this;
}
/**
 * Represents the SpaceStation model used by high-level StarMade entity modelling.
 */
export declare class SpaceStation extends SegmentController {
    readonly entityType = "SPACE_STATION";
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root: Tag, options?: TagReadOptions): SpaceStation;
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): SpaceStation;
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _clone(overrides: any): this;
}
/**
 * Represents the ShopSpaceStation model used by high-level StarMade entity modelling.
 */
export declare class ShopSpaceStation extends SegmentController {
    readonly entityType = "SHOP";
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root: Tag, options?: TagReadOptions): ShopSpaceStation;
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): ShopSpaceStation;
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _clone(overrides: any): this;
}
/**
 * Represents the FloatingRock model used by high-level StarMade entity modelling.
 */
export declare class FloatingRock extends SegmentController {
    readonly entityType = "ASTEROID";
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root: Tag, options?: TagReadOptions): FloatingRock;
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): FloatingRock;
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _clone(overrides: any): this;
}
/**
 * Parses SegmentControllerEntity for high-level StarMade entity modelling.
 *
 * @param root - Input value for the parseSegmentControllerEntity operation.
 * @param filename - Input value for the parseSegmentControllerEntity operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSegmentControllerEntity(root: Tag, filename?: string, options?: TagReadOptions): Ship | SpaceStation | ShopSpaceStation | FloatingRock;
