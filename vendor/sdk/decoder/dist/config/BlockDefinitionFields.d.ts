/** @fileoverview Discoverable block field shapes and validated editor-friendly updates. */
import { type DecodeDiagnostic } from '../core/DecodeError.js';
import { BlockDefinition, type BlockDefinitionFields, type BlockDefinitionUpdate } from './BlockConfig.js';
/** Stable SDK field types, independent of display names and UI widgets. */
export interface BlockFieldSpec {
    readonly kind: 'string' | 'boolean' | 'number' | 'integer' | 'array' | 'object';
    readonly optional: boolean;
    readonly nullable: boolean;
    readonly min?: number;
    readonly max?: number;
    readonly default?: unknown;
    readonly itemKind?: 'string' | 'number' | 'integer' | 'ingredient';
    readonly length?: number;
}
/** All first-level persisted fields and the individual metadata fields. */
export declare const BLOCK_DEFINITION_SCHEMA: Readonly<Record<string, BlockFieldSpec>>;
/** Full detached SDK-facing block values, including unknown lexical XML properties. */
export declare function describeBlockDefinition(block: BlockDefinition): BlockDefinitionFields;
/** Builds a patch result or returns diagnostics for the supplied fields. */
export declare function validateBlockDefinitionUpdate(block: BlockDefinition, patch: BlockDefinitionUpdate): {
    readonly ok: true;
    readonly value: BlockDefinition;
} | {
    readonly ok: false;
    readonly diagnostics: readonly DecodeDiagnostic[];
};
