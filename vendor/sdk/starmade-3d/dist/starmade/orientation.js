import { MathUtils, Quaternion, Vector3 } from "three";
var Side;
(function (Side) {
    Side["Front"] = "front";
    Side["Back"] = "back";
    Side["Top"] = "top";
    Side["Bottom"] = "bottom";
    Side["Right"] = "right";
    Side["Left"] = "left";
})(Side || (Side = {}));
const sideVectors = {
    [Side.Front]: new Vector3(0, 0, 1),
    [Side.Back]: new Vector3(0, 0, -1),
    [Side.Top]: new Vector3(0, 1, 0),
    [Side.Bottom]: new Vector3(0, -1, 0),
    [Side.Right]: new Vector3(1, 0, 0),
    [Side.Left]: new Vector3(-1, 0, 0)
};
const normal24Orientations = [
    [Side.Front, Side.Bottom],
    [Side.Front, Side.Left],
    [Side.Front, Side.Top],
    [Side.Front, Side.Right],
    [Side.Back, Side.Bottom],
    [Side.Back, Side.Left],
    [Side.Back, Side.Top],
    [Side.Back, Side.Right],
    [Side.Bottom, Side.Back],
    [Side.Bottom, Side.Left],
    [Side.Bottom, Side.Front],
    [Side.Bottom, Side.Right],
    [Side.Top, Side.Back],
    [Side.Top, Side.Left],
    [Side.Top, Side.Front],
    [Side.Top, Side.Right],
    [Side.Right, Side.Front],
    [Side.Right, Side.Top],
    [Side.Right, Side.Back],
    [Side.Right, Side.Bottom],
    [Side.Left, Side.Front],
    [Side.Left, Side.Top],
    [Side.Left, Side.Back],
    [Side.Left, Side.Bottom]
];
const spriteLodNormal24Indices = [
    0,
    4,
    8,
    12,
    16,
    20
];
const oriencubeSecondaryYRotation = Object.freeze({
    [`${Side.Front}:${Side.Bottom}`]: 0,
    [`${Side.Front}:${Side.Left}`]: 90,
    [`${Side.Front}:${Side.Top}`]: 180,
    [`${Side.Front}:${Side.Right}`]: 270,
    [`${Side.Back}:${Side.Bottom}`]: 180,
    [`${Side.Back}:${Side.Left}`]: 90,
    [`${Side.Back}:${Side.Top}`]: 0,
    [`${Side.Back}:${Side.Right}`]: 270,
    [`${Side.Bottom}:${Side.Back}`]: 180,
    [`${Side.Bottom}:${Side.Left}`]: 270,
    [`${Side.Bottom}:${Side.Front}`]: 0,
    [`${Side.Bottom}:${Side.Right}`]: 90,
    [`${Side.Top}:${Side.Back}`]: 180,
    [`${Side.Top}:${Side.Left}`]: 90,
    [`${Side.Top}:${Side.Front}`]: 0,
    [`${Side.Top}:${Side.Right}`]: 270,
    [`${Side.Right}:${Side.Front}`]: 0,
    [`${Side.Right}:${Side.Top}`]: 90,
    [`${Side.Right}:${Side.Back}`]: 180,
    [`${Side.Right}:${Side.Bottom}`]: 270,
    [`${Side.Left}:${Side.Front}`]: 0,
    [`${Side.Left}:${Side.Top}`]: 270,
    [`${Side.Left}:${Side.Back}`]: 180,
    [`${Side.Left}:${Side.Bottom}`]: 90
});
const normal24Quaternions = normal24Orientations.map(([primary, secondary]) => makeOriencubeBasicTransformQuaternion(primary, secondary));
export function getStarMadeNormal24OrientationQuaternion(orientation = 0) {
    return normal24Quaternions[modulo(orientation, normal24Quaternions.length)].clone();
}
export function getStarMadeLodOrientationQuaternion(orientation = 0, blockStyle = 0) {
    const lodOrientation = blockStyle === 3
        ? spriteLodNormal24Indices[modulo(orientation, spriteLodNormal24Indices.length)]
        : orientation;
    return getStarMadeNormal24OrientationQuaternion(lodOrientation);
}
function makeOriencubeBasicTransformQuaternion(primary, secondary) {
    return getOriencubePrimaryQuaternion(primary).multiply(getOriencubeSecondaryQuaternion(primary, secondary));
}
function getOriencubePrimaryQuaternion(primary) {
    switch (primary) {
        case Side.Front:
            return axisQuaternion("x", 90);
        case Side.Back:
            return axisQuaternion("x", -90);
        case Side.Top:
            return new Quaternion();
        case Side.Bottom:
            return axisQuaternion("z", -180);
        case Side.Right:
            return axisQuaternion("z", 90);
        case Side.Left:
            return axisQuaternion("z", -90);
    }
}
function getOriencubeSecondaryQuaternion(primary, secondary) {
    // Only the 24 statically listed pairs call this helper; each has an explicit rotation.
    return axisQuaternion("y", oriencubeSecondaryYRotation[`${primary}:${secondary}`]);
}
function axisQuaternion(axis, degrees) {
    return new Quaternion().setFromAxisAngle(sideVectors[axisSide(axis)], MathUtils.degToRad(degrees));
}
function axisSide(axis) {
    if (axis === "x") {
        return Side.Right;
    }
    if (axis === "y") {
        return Side.Top;
    }
    return Side.Front;
}
function modulo(value, divisor) {
    return ((Math.trunc(value) % divisor) + divisor) % divisor;
}
//# sourceMappingURL=orientation.js.map