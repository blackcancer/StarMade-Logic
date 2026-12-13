import type { BlockConfig } from '../config/BlockConfig.js';
import type { BlockPosition } from '../objects/ElementPosition.js';
import type { BlueprintDocument } from './BlueprintDocument.js';
/** Stable cross-resource diagnostics; unknown blocks remain valid persisted values. */
export interface BlueprintReferenceIssue {
    readonly code: 'header-count' | 'unknown-block' | 'control-source' | 'control-target' | 'docking-target';
    readonly severity: 'warning' | 'error';
    readonly path: string;
    readonly position?: BlockPosition;
    readonly blockType?: number;
    readonly expected?: number;
    readonly actual?: number;
    readonly target?: string;
}
/** Checks a complete document in entity-local coordinates with a bounded diagnostic list. */
export declare function validateBlueprintReferences(document: BlueprintDocument, options?: {
    config?: Pick<BlockConfig, 'getById'>;
    maxIssues?: number;
}): BlueprintReferenceIssue[];
