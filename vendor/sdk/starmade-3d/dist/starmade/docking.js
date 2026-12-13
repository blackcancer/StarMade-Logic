import { Matrix4, Vector3 } from 'three';
import { getStarMadeNormal24OrientationQuaternion } from './orientation.js';
/** Read and validate an affine rigid native transform; no implicit transpose of translation. */
export function starMadeMatrix4f(value) {
    const rows = Array.from({ length: 16 }, (_, i) => value[`m${Math.floor(i / 4)}${i % 4}`]);
    if (!rows.every(Number.isFinite) || rows[12] !== 0 || rows[13] !== 0 || rows[14] !== 0 || rows[15] !== 1)
        throw new Error('Invalid native affine matrix');
    const matrix = new Matrix4().set(...rows);
    const rotation = matrix.clone().setPosition(0, 0, 0);
    const gram = rotation.clone().transpose().multiply(rotation).elements;
    if (Math.abs(rotation.determinant() - 1) > 1e-4 || gram.some((v, i) => Math.abs(v - (i % 5 === 0 ? 1 : 0)) > 1e-4))
        throw new Error('Expected a rigid native transform');
    return matrix;
}
const directions = [[0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]];
/** RailRelation.getTrans: NORMAL24 connector frames and core/shipyard anchors. */
export function starMadeDockingConnectorFrame(piece, blockStyle, mirrored) {
    const p = piece.position;
    if (![p.x, p.y, p.z].every(Number.isSafeInteger))
        throw new Error('Invalid docking position');
    const position = new Vector3(p.x - 16, p.y - 16, p.z - 16);
    if (piece.type === 1)
        return new Matrix4().setPosition(position);
    if (blockStyle !== 6)
        throw new Error('Unsupported docking connector style; expected NORMAL24');
    if (!Number.isInteger(piece.orientation) || piece.orientation < 0 || piece.orientation >= 24)
        throw new Error('Invalid docking orientation');
    const orientation = mirrored ? piece.orientation ^ 4 : piece.orientation;
    if (!mirrored && piece.type !== 679)
        position.add(new Vector3(...directions[Math.floor(orientation / 4)]));
    return new Matrix4().makeRotationFromQuaternion(getStarMadeNormal24OrientationQuaternion(orientation)).setPosition(position);
}
/** Static saved pose in the parent entity frame, following RailRelation.getBlockTransform.
 * Does not advance rail movement, run collision tests or change the saved request.
 */
export function resolveStarMadeRailPose(request, railBlockStyle, dockedBlockStyle) {
    const moving = starMadeMatrix4f(request.dockedTransform);
    const turret = starMadeMatrix4f(request.railTransform).setPosition(0, 0, 0);
    const to = starMadeDockingConnectorFrame(request.rail, railBlockStyle, false);
    const from = starMadeDockingConnectorFrame(request.docked, dockedBlockStyle, true);
    const toOrigin = new Vector3().setFromMatrixPosition(to);
    const fromOrigin = new Vector3().setFromMatrixPosition(from);
    to.premultiply(moving.clone().setPosition(0, 0, 0)).setPosition(toOrigin);
    from.premultiply(turret.invert()).setPosition(fromOrigin).invert();
    return new Matrix4().setPosition(new Vector3().setFromMatrixPosition(moving)).multiply(to).multiply(from);
}
//# sourceMappingURL=docking.js.map