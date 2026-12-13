import { Matrix4 } from 'three';
import type { BlockPosition } from '../inspection/model.js';
/** Decoder TextBlocks.toJSON shape. Keys retain orientation in their high 16 bits. */
export interface StarMadeDisplayText {
    readonly position: string;
    readonly text: string;
}
export type StarMadeDisplayBackground = 'blue' | 'red' | 'green' | 'yellow' | 'purple';
export interface StarMadeDisplaySegment {
    readonly text: string;
    readonly color: number;
    readonly fontSize: number;
    readonly bold: boolean;
}
export interface StarMadeDisplayStyle extends StarMadeDisplaySegment {
    readonly segments: readonly StarMadeDisplaySegment[];
    readonly offset: BlockPosition;
    readonly rotation: BlockPosition;
    readonly holographic: boolean;
    readonly background: StarMadeDisplayBackground;
    readonly drawBackground: boolean;
    readonly error: boolean;
}
/** Native ElementCollection.getIndex4: signed storage coordinates, not local centres. */
export declare function starMadeDisplayKey(position: BlockPosition, orientation: number): string;
/** Read the optional Decoder manager structurally, without importing its runtime. */
export declare function starMadeDisplayTextsFromManager(manager: unknown): StarMadeDisplayText[];
/** Native cascading segments; host calculations and custom variables are read-only inputs. */
export declare function parseStarMadeDisplayText(raw: string | undefined, resolveToken?: (token: string) => string | undefined, resolveVariable?: (name: string) => string | undefined): StarMadeDisplayStyle;
/** Native screen origin/rotation/negative pixel scale, local to the owning entity. */
export declare function starMadeDisplayMatrix(position: BlockPosition, orientation: number, offset?: BlockPosition): Matrix4;
//# sourceMappingURL=displayText.d.ts.map