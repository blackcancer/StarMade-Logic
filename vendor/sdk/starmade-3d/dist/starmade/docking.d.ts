import { Matrix4 } from 'three';
/** Native row-major named Matrix4f fields (Decoder-compatible). */
export type StarMadeMatrix4f = Readonly<Record<`m${0 | 1 | 2 | 3}${0 | 1 | 2 | 3}`, number>>;
export interface StarMadeDockingPiece {
    readonly position: {
        readonly x: number;
        readonly y: number;
        readonly z: number;
    };
    readonly type: number;
    readonly orientation: number;
}
export interface StarMadeRailPose {
    readonly rail: StarMadeDockingPiece;
    readonly docked: StarMadeDockingPiece;
    /** RailRequest.turretTransform, called railTransform by Decoder. */
    readonly railTransform: StarMadeMatrix4f;
    /** RailRequest.movedTransform, called dockedTransform by Decoder. */
    readonly dockedTransform: StarMadeMatrix4f;
}
/** Read and validate an affine rigid native transform; no implicit transpose of translation. */
export declare function starMadeMatrix4f(value: StarMadeMatrix4f): Matrix4;
/** RailRelation.getTrans: NORMAL24 connector frames and core/shipyard anchors. */
export declare function starMadeDockingConnectorFrame(piece: StarMadeDockingPiece, blockStyle: number, mirrored: boolean): Matrix4;
/** Static saved pose in the parent entity frame, following RailRelation.getBlockTransform.
 * Does not advance rail movement, run collision tests or change the saved request.
 */
export declare function resolveStarMadeRailPose(request: StarMadeRailPose, railBlockStyle: number, dockedBlockStyle: number): Matrix4;
//# sourceMappingURL=docking.d.ts.map