import type { BlockDefinition } from '../config/BlockConfig.js';
import type { BlockData } from './Smd3Parser.js';
/** Immutable block value; hp and active retain the raw storage semantics. */
export declare class BlockState implements Readonly<BlockData> {
    private readonly word;
    /** Copies and validates every persisted field, including reserved bits. */
    constructor(data: BlockData);
    /** Constructs a block with full health; callers choose game-specific activation policies. */
    static create(type: number, fields?: Partial<Omit<BlockData, 'type'>>): BlockState;
    /** Decodes an unsigned storage word without dropping any reserved bits. */
    static fromWord(word: number): BlockState;
    /** Block type; zero represents air. */
    get type(): number;
    /** Stored health fraction in [0,127], not the definition's full hitpoints. */
    get hp(): number;
    /** Raw activation bit, without interpreting doors or other block-specific behavior. */
    get active(): boolean;
    /** Complete five-bit orientation, without substituting a renderer's rotation convention. */
    get orientation(): number;
    /** All six reserved storage bits. */
    get extra(): number;
    /** Whether the type denotes air; other raw fields may still be nonzero. */
    get isAir(): boolean;
    /** Exact unsigned 32-bit persisted value. */
    toWord(): number;
    /** Independent JSON-safe value, compatible with SegmentData and renderer adapters. */
    toJSON(): BlockData;
    /** Returns a validated copy, retaining fields not supplied by the caller. */
    with(fields: Partial<BlockData>): BlockState;
    /** Resolves integer full hitpoints using the reference format's truncation. */
    fullHitpoints(definition: Pick<BlockDefinition, 'id' | 'hp'>): number;
    /** Quantizes full hitpoints with the definition's nearest-byte conversion. */
    withFullHitpoints(hitpoints: number, definition: Pick<BlockDefinition, 'id' | 'hp'>): BlockState;
    /** Rejects mismatched definitions and invalid maximum health before conversion. */
    private checkDefinition;
}
