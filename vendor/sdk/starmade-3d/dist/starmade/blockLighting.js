import { Box3, Ray, Vector3 } from "three";
import { createStarMadeEncodedCubeShapeFaces } from "../geometry/starmadeEncodedCube.js";
export const STARMADE_OCCLUSION_COLOR_PERM = 31;
export const STARMADE_OCCLUSION_LIGHT_SCALE = 1.28;
export const STARMADE_OCCLUSION_RAY_LENGTH = 22;
export const STARMADE_OCCLUSION_DEFAULT_RAY_COUNT = 128;
/** Local lighting on an actual surface. Coordinates use the volume grid's block units. */
export function createStarMadeSurfaceLightSampler(volume, options = {}) {
    const solids = new Map(volume.solids.filter(solid => solid.active !== false).map(solid => [voxelKey(solid.position), solid]));
    const obstacles = new Map();
    for (const [key, solid] of solids) {
        if (!isRayBlockingVoxel(solid))
            continue;
        const triangles = solid.occlusionTriangles;
        if (!triangles)
            obstacles.set(key, true);
        else if (triangles.length)
            obstacles.set(key, surfaceLightTriangleTree(triangles));
    }
    const sources = volume.sources.filter(source => source.active !== false)
        .map(source => {
        const position = sourcePosition(source);
        const [x, y, z] = position;
        const offsets = options.emissionPoints?.(source) ?? [[0, 0, 0]];
        const points = offsets.map(([dx, dy, dz]) => [x + dx, y + dy, z + dz]);
        return { position, color: source.color, points };
    });
    const sourceCells = new Set(sources.map(source => voxelKey(source.position)));
    const radiusSquared = 4 ** 2;
    const nearbySources = new Map();
    for (const source of sources) {
        const [x, y, z] = source.position.map(Math.round);
        for (let dz = -4; dz <= 4; dz++)
            for (let dy = -4; dy <= 4; dy++)
                for (let dx = -4; dx <= 4; dx++) {
                    const key = voxelKey([x + dx, y + dy, z + dz]);
                    const emitters = nearbySources.get(key);
                    if (emitters)
                        emitters.push(source);
                    else
                        nearbySources.set(key, [source]);
                }
    }
    const bounceAlbedo = Math.min(1, Math.max(0, options.bounceAlbedo ?? 0));
    const bounceRadius = 2.5;
    const origin = new Vector3(), direction = new Vector3(), local = new Vector3();
    const ray = new Ray(local, direction);
    const hit = new Vector3();
    // Only inspection requests collect the actual ray paths and per-sample energy.
    let report;
    let blocker;
    function blocked(x, y, z) {
        if (report)
            blocker = [x, y, z];
        return true;
    }
    function rayIsBlocked(target, source, length) {
        let x = Math.round(origin.x), y = Math.round(origin.y), z = Math.round(origin.z);
        const { x: dx, y: dy, z: dz } = direction;
        const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
        const stepX = 1 / Math.abs(dx), stepY = 1 / Math.abs(dy), stepZ = 1 / Math.abs(dz);
        let tx = sx === 0 ? Infinity : (x + .5 * sx - origin.x) / dx;
        let ty = sy === 0 ? Infinity : (y + .5 * sy - origin.y) / dy;
        let tz = sz === 0 ? Infinity : (z + .5 * sz - origin.z) / dz;
        let entry = 0;
        while (entry < length) {
            if (x === source[0] && y === source[1] && z === source[2])
                break;
            const boundary = Math.min(tx, ty, tz);
            const exit = Math.min(length, boundary);
            const obstacle = obstacles.get(surfaceLightVoxelKey(x, y, z));
            if (exit > entry && obstacle) {
                if (obstacle === true) {
                    if (x !== target[0] || y !== target[1] || z !== target[2])
                        return blocked(x, y, z);
                }
                else {
                    local.set(origin.x - x, origin.y - y, origin.z - z);
                    if (surfaceLightTriangleHit(obstacle, ray, hit, entry - 1e-8, exit + 1e-8))
                        return blocked(x, y, z);
                }
            }
            entry = boundary;
            if (boundary === tx) {
                tx += stepX;
                x += sx;
            }
            else if (boundary === ty) {
                ty += stepY;
                y += sy;
            }
            else {
                tz += stepZ;
                z += sz;
            }
        }
        return false;
    }
    function directLight(position, normal, target) {
        const result = [0, 0, 0];
        origin.set(position[0] + normal[0] * 1e-4, position[1] + normal[1] * 1e-4, position[2] + normal[2] * 1e-4);
        const key = surfaceLightVoxelKey(Math.round(origin.x), Math.round(origin.y), Math.round(origin.z));
        for (const { position: source, color, points } of nearbySources.get(key) ?? []) {
            if (samePosition3(target, source))
                continue;
            for (const point of points) {
                direction.set(point[0] - origin.x, point[1] - origin.y, point[2] - origin.z);
                const distance2 = direction.lengthSq();
                if (distance2 === 0 || distance2 >= radiusSquared)
                    continue;
                const distance = Math.sqrt(distance2);
                direction.multiplyScalar(1 / distance);
                const exposure = direction.x * normal[0] + direction.y * normal[1] + direction.z * normal[2];
                if (exposure <= 0)
                    continue;
                blocker = undefined;
                if (rayIsBlocked(target, source, distance)) {
                    report?.rays.push({ kind: 'direct', from: position, to: point, sourceCell: source, blocker, contribution: [0, 0, 0] });
                    continue;
                }
                const energy = 2 * exposure * (1 - distance2 / radiusSquared) ** 2 * color[3] / (Math.max(1, distance2) * points.length);
                for (let channel = 0; channel < 3; channel++)
                    result[channel] += energy * color[channel];
                report?.rays.push({ kind: 'direct', from: position, to: point, sourceCell: source,
                    contribution: [energy * color[0], energy * color[1], energy * color[2]] });
            }
        }
        return result;
    }
    const patches = new Map();
    if (bounceAlbedo > 0 && sources.length > 0) {
        // Sample existing illuminated wall faces. Each patch can contribute only
        // when it sees both the emitter and the receiving surface on its open side.
        for (const solid of solids.values()) {
            const { position: cell } = solid;
            if (sourceCells.has(voxelKey(cell)) || !isRayBlockingVoxel(solid) ||
                !sources.some(source => Math.hypot(source.position[0] - cell[0], source.position[1] - cell[1], source.position[2] - cell[2]) < 4.5))
                continue;
            for (const { position, normal, area } of bounceSurfaceSamples(solid)) {
                const color = directLight(position, normal, cell);
                if (Math.max(...color) < 0.005)
                    continue;
                const patch = { cell, position, normal, color, area };
                const key = voxelKey(cell);
                const incoming = patches.get(key);
                if (incoming)
                    incoming.push(patch);
                else
                    patches.set(key, [patch]);
            }
        }
    }
    const nearbyPatches = new Map();
    const sample = (position, normal, target) => {
        const color = directLight(position, normal, target);
        if (report)
            report.direct = [...color];
        if (patches.size === 0)
            return color;
        const center = [Math.round(origin.x), Math.round(origin.y), Math.round(origin.z)];
        const key = voxelKey(center);
        let nearby = nearbyPatches.get(key);
        if (!nearby) {
            nearby = [];
            const [x, y, z] = center;
            // Include the near half of the patch cell and receiving cell.
            for (let dz = -3; dz <= 3; dz++)
                for (let dy = -3; dy <= 3; dy++)
                    for (let dx = -3; dx <= 3; dx++) {
                        const cellPatches = patches.get(voxelKey([x + dx, y + dy, z + dz]));
                        if (cellPatches)
                            nearby.push(...cellPatches);
                    }
            nearbyPatches.set(key, nearby);
        }
        for (const patch of nearby) {
            direction.set(patch.position[0] - origin.x, patch.position[1] - origin.y, patch.position[2] - origin.z);
            const distance2 = direction.lengthSq();
            if (distance2 < 1e-8 || distance2 >= bounceRadius ** 2)
                continue;
            const distance = Math.sqrt(distance2);
            direction.multiplyScalar(1 / distance);
            const incident = direction.x * normal[0] + direction.y * normal[1] + direction.z * normal[2];
            const outgoing = -(direction.x * patch.normal[0] + direction.y * patch.normal[1] + direction.z * patch.normal[2]);
            if (incident <= 0 || outgoing <= 0)
                continue;
            blocker = undefined;
            if (rayIsBlocked(target, patch.cell, distance - 1e-4)) {
                report?.rays.push({ kind: 'bounce', from: position, to: patch.position, sourceCell: patch.cell, blocker, contribution: [0, 0, 0] });
                continue;
            }
            const weight = bounceAlbedo * patch.area * incident * outgoing * (1 - distance2 / bounceRadius ** 2) / (Math.PI * Math.max(.0625, distance2));
            for (let channel = 0; channel < 3; channel++)
                color[channel] += weight * patch.color[channel];
            report?.rays.push({ kind: 'bounce', from: position, to: patch.position, sourceCell: patch.cell,
                contribution: [weight * patch.color[0], weight * patch.color[1], weight * patch.color[2]] });
        }
        return color;
    };
    function inspect(position, normal, target) {
        report = { direct: [0, 0, 0], indirect: [0, 0, 0], total: [0, 0, 0], rays: [] };
        try {
            const total = sample(position, normal, target);
            const direct = report.direct;
            report.total = total;
            report.indirect = [total[0] - direct[0], total[1] - direct[1], total[2] - direct[2]];
            return report;
        }
        finally {
            report = undefined;
        }
    }
    return Object.assign(sample, { inspect });
}
const surfaceLightTriangleTrees = new WeakMap();
function surfaceLightTriangleTree(triangles) {
    const cached = surfaceLightTriangleTrees.get(triangles);
    if (cached)
        return cached;
    const items = triangles.map(([a, b, c]) => {
        const points = [new Vector3(...a), new Vector3(...b), new Vector3(...c)];
        return { points, bounds: new Box3().setFromPoints([...points]) };
    });
    const tree = splitSurfaceLightTriangles(items);
    surfaceLightTriangleTrees.set(triangles, tree);
    return tree;
}
function splitSurfaceLightTriangles(triangles) {
    const bounds = new Box3();
    for (const triangle of triangles)
        bounds.union(triangle.bounds);
    // Allow for floating-point rounding at a box or triangle boundary.
    bounds.expandByScalar(1e-8);
    if (triangles.length <= 6)
        return { bounds, triangles };
    const size = bounds.getSize(new Vector3());
    const axis = size.x >= size.y && size.x >= size.z ? 0 : size.y >= size.z ? 1 : 2;
    triangles.sort((a, b) => a.bounds.min.getComponent(axis) + a.bounds.max.getComponent(axis) -
        b.bounds.min.getComponent(axis) - b.bounds.max.getComponent(axis));
    const middle = triangles.length >> 1;
    return { bounds, children: [splitSurfaceLightTriangles(triangles.slice(0, middle)), splitSurfaceLightTriangles(triangles.slice(middle))] };
}
function surfaceLightTriangleHit(node, ray, hit, entry, exit) {
    if (!ray.intersectsBox(node.bounds))
        return false;
    if (node.children)
        return surfaceLightTriangleHit(node.children[0], ray, hit, entry, exit) ||
            surfaceLightTriangleHit(node.children[1], ray, hit, entry, exit);
    for (const { points: [a, b, c] } of node.triangles) {
        if (!ray.intersectTriangle(a, b, c, false, hit))
            continue;
        const distance = hit.sub(ray.origin).dot(ray.direction);
        if (distance >= entry && distance < exit)
            return true;
    }
    return false;
}
function bounceSurfaceSamples(solid) {
    const [x, y, z] = solid.position;
    const faces = solid.shapeFaces?.filter(face => face.surface);
    if (solid.occlusionTriangles && !faces?.some(face => face.fullAxisSide === null))
        return [];
    if (!solid.occlusionTriangles) {
        return starMadeElementDirections.flatMap(normal => {
            const [nx, ny, nz] = normal;
            const center = [x + nx * .5, y + ny * .5, z + nz * .5];
            const axis = normal.findIndex(value => value !== 0);
            return [-.25, .25].flatMap(u => [-.25, .25].map(v => {
                const position = [...center];
                position[(axis + 1) % 3] += u;
                position[(axis + 2) % 3] += v;
                return { position, normal, area: .25 };
            }));
        });
    }
    const a = new Vector3(), b = new Vector3(), c = new Vector3();
    return faces.flatMap(({ vertices: [v0, v1, v2, v3], normal }) => [[v0, v1, v2], [v2, v3, v0]].flatMap(([p0, p1, p2]) => {
        a.set(...p0);
        b.set(...p1).sub(a);
        c.set(...p2).sub(a);
        const area = b.cross(c).length() / 8;
        if (area === 0)
            return [];
        return [{ position: [x + (p0[0] + p1[0] + p2[0]) / 6, y + (p0[1] + p1[1] + p2[1]) / 6,
                    z + (p0[2] + p1[2] + p2[2]) / 6], normal, area }];
    }));
}
export function starMadeBlockLightTraitsFromBlock(block, options = {}) {
    const isSprite = block.blockStyle === 3;
    const hasLod = block.lodShape.length > 0;
    const isPhysicalLod = hasLod && (block.lodCollisionPhysical ?? true);
    const orientation = options.orientation ?? FRONT;
    const slab = block.slab ?? 0;
    const lightPassOnBlockItself = isStarMadeSolidBlockStyle(block.blockStyle) || slab > 0;
    const lightCell = block.transparent || isSprite || block.lodShapeStyle === 1 || (hasLod && block.lightSource) || lightPassOnBlockItself;
    const rayPassable = (block.transparent && !isPhysicalLod) || isSprite || (block.lightSource && (isSprite || hasLod));
    const visibleSides = starMadeVisibleSidesForBlock(block, orientation);
    const visibilityBlockerSides = starMadeVisibilityBlockerSidesForBlock(block, orientation);
    const innerLightBlockedSides = slab > 0 ? [starMadeSlabVisibilityBlockerSide(orientation)] : undefined;
    const innerLightSides = slab > 0
        ? undefined
        : lightPassOnBlockItself
            ? starMadeInnerLightSidesForBlock(block, orientation)
            : undefined;
    const innerLightPassThroughSides = slab > 0
        ? undefined
        : lightPassOnBlockItself
            ? starMadeInnerLightPassThroughSidesForBlock(block, orientation)
            : undefined;
    return {
        lightCell,
        rayPassable,
        ...(lightPassOnBlockItself ? { lightPassOnBlockItself } : {}),
        ...(innerLightSides && innerLightSides.length > 0 ? { innerLightSides } : {}),
        ...(innerLightPassThroughSides && innerLightPassThroughSides.length > 0 ? { innerLightPassThroughSides } : {}),
        ...(innerLightBlockedSides ? { innerLightBlockedSides } : {}),
        ...(visibleSides ? { visibleSides } : {}),
        ...(visibilityBlockerSides.length > 0 ? { visibilityBlockerSides } : {})
    };
}
export function createStarMadeBlockLightSourceFromBlock(block, options) {
    return {
        grid: options.grid,
        position: options.position,
        color: block.lightSourceColor,
        active: options.active,
        ...starMadeBlockLightTraitsFromBlock(block, { orientation: options.orientation }),
        ...options.overrides
    };
}
export function createStarMadeBlockLightSolidFromBlock(block, options) {
    const shapeFaces = cachedShapeFacesForBlock(block, options.orientation);
    return {
        position: options.position,
        active: options.active,
        ...starMadeBlockLightTraitsFromBlock(block, { orientation: options.orientation }),
        shapeFaces,
        ...blockOcclusionGeometry(block, shapeFaces),
        ...options.overrides
    };
}
export function createStarMadeBlockLightBlockerFromBlock(block, options) {
    return {
        grid: options.grid,
        position: options.position,
        active: options.active,
        ...starMadeBlockLightTraitsFromBlock(block, { orientation: options.orientation }),
        ...blockOcclusionGeometry(block, cachedShapeFacesForBlock(block, options.orientation)),
        ...options.overrides
    };
}
function blockOcclusionGeometry(block, faces) {
    if (block.lodShape || !((block.slab ?? 0) > 0 || isStarMadeSolidBlockStyle(block.blockStyle))) {
        return {};
    }
    let triangles = blockOcclusionTriangles.get(faces);
    if (!triangles) {
        triangles = faces.filter((face) => face.surface).flatMap(({ vertices }) => {
            const [a, b, c, d] = vertices.map(([x, y, z]) => [x * .5, y * .5, z * .5]);
            // The visible mesh uses the same diagonal even when the winding flips.
            return [[a, b, c], [c, d, a]];
        });
        blockOcclusionTriangles.set(faces, triangles);
    }
    return { occlusionTriangles: triangles };
}
function cachedShapeFacesForBlock(block, orientation = 0) {
    let byOrientation = blockShapeFacesCache.get(block);
    if (!byOrientation) {
        byOrientation = new Map();
        blockShapeFacesCache.set(block, byOrientation);
    }
    const normalizedOrientation = positiveModulo(Math.trunc(orientation), 24);
    const cached = byOrientation.get(normalizedOrientation);
    if (cached) {
        return cached;
    }
    const shapeFaces = createStarMadeEncodedCubeShapeFaces({
        block: block,
        orientation: normalizedOrientation
    });
    byOrientation.set(normalizedOrientation, shapeFaces);
    return shapeFaces;
}
export function starMadeVisibleSidesForBlock(block, orientation = FRONT) {
    if (block.lodShape.length > 0 || block.blockStyle !== 3) {
        return undefined;
    }
    const normalizedOrientation = positiveModulo(Math.trunc(orientation), starMadeElementDirections.length);
    if (normalizedOrientation === TOP || normalizedOrientation === BOTTOM) {
        return [FRONT, BACK, RIGHT, LEFT];
    }
    if (normalizedOrientation === FRONT || normalizedOrientation === BACK) {
        return [TOP, BOTTOM, RIGHT, LEFT];
    }
    return [FRONT, BACK, TOP, BOTTOM];
}
export function starMadeSlabVisibilityBlockerSide(orientation) {
    return starMadeSwitchLeftRightSide(oppositeSide[positiveModulo(Math.trunc(orientation), starMadeElementDirections.length)]);
}
function starMadeVisibilityBlockerSidesForBlock(block, orientation) {
    if ((block.slab ?? 0) > 0) {
        return [starMadeSlabVisibilityBlockerSide(orientation)];
    }
    if (!isStarMadeSolidBlockStyle(block.blockStyle) || (block.lodShape.length > 0 && block.lodShapeStyle === 1)) {
        return [];
    }
    if (block.blockStyle === 1) {
        return starMadeWedgeSidesToCheckForVisForOrientation(orientation);
    }
    return fullAxisSidesForShapeFaces(cachedShapeFacesForBlock(block, orientation));
}
function starMadeInnerLightSidesForBlock(block, orientation) {
    // The only caller requires lightPassOnBlockItself and slab <= 0, which
    // already proves isStarMadeSolidBlockStyle(block.blockStyle).
    if (block.blockStyle === 1) {
        const sides = [];
        collectValidSides(sides, starMadeWedgeSidesAngledForOrientation(orientation));
        collectValidSides(sides, starMadeWedgeOpenToAirSidesForOrientation(orientation));
        return sides;
    }
    const sides = [];
    for (const face of cachedShapeFacesForBlock(block, orientation)) {
        if (face.surface && face.fullAxisSide === null && !sides.includes(face.lightSide)) {
            sides.push(face.lightSide);
        }
    }
    return sides;
}
function starMadeInnerLightPassThroughSidesForBlock(block, orientation) {
    // As above, the caller only requests these sides for a non-slab solid style.
    if (block.blockStyle === 1) {
        return starMadeWedgeSidesAngledForOrientation(orientation);
    }
    const sides = [];
    for (const face of cachedShapeFacesForBlock(block, orientation)) {
        if (face.surface && face.fullAxisSide === null && !sides.includes(face.lightSide)) {
            sides.push(face.lightSide);
        }
    }
    return sides;
}
function starMadeWedgeSidesAngledForOrientation(orientation) {
    return starMadeWedgeSidesAngled[positiveModulo(Math.trunc(orientation), starMadeWedgeSidesAngled.length)];
}
function starMadeWedgeOpenToAirSidesForOrientation(orientation) {
    return starMadeWedgeOpenToAirSides[positiveModulo(Math.trunc(orientation), starMadeWedgeOpenToAirSides.length)];
}
function starMadeWedgeSidesToCheckForVisForOrientation(orientation) {
    return starMadeWedgeSidesToCheckForVis[positiveModulo(Math.trunc(orientation), starMadeWedgeSidesToCheckForVis.length)];
}
const FRONT = 0;
const BACK = 1;
const TOP = 2;
const BOTTOM = 3;
const RIGHT = 4;
const LEFT = 5;
const blockShapeFacesCache = new WeakMap();
const blockOcclusionTriangles = new WeakMap();
const volumeSolidMapCache = new WeakMap();
const volumeCellMapCache = new WeakMap();
const oppositeSide = [BACK, FRONT, BOTTOM, TOP, LEFT, RIGHT];
const starMadeWedgeSidesAngled = [
    [TOP], // WedgeTopFront
    [TOP], // WedgeTopRight
    [TOP], // WedgeTopBack
    [TOP], // WedgeTopLeft
    [BOTTOM], // WedgeBottomFront
    [BOTTOM], // WedgeBottomRight
    [BOTTOM], // WedgeBottomBack
    [BOTTOM], // WedgeBottomLeft
    [RIGHT], // WedgeLeftFront
    [FRONT], // WedgeLeftRight
    [LEFT], // WedgeLeftBack
    [FRONT] // WedgeLeftLeft
];
const starMadeWedgeOpenToAirSides = [
    [LEFT, RIGHT], // WedgeTopFront
    [BACK, FRONT], // WedgeTopRight
    [LEFT, RIGHT], // WedgeTopBack
    [BACK, FRONT], // WedgeTopLeft
    [LEFT, RIGHT], // WedgeBottomFront
    [BACK, FRONT], // WedgeBottomRight
    [LEFT, RIGHT], // WedgeBottomBack
    [BACK, FRONT], // WedgeBottomLeft
    [BOTTOM, TOP], // WedgeLeftFront
    [BOTTOM, TOP], // WedgeLeftRight
    [BOTTOM, TOP], // WedgeLeftBack
    [BOTTOM, TOP] // WedgeLeftLeft
];
const starMadeWedgeSidesToCheckForVis = [
    [BOTTOM, FRONT], // WedgeTopFront
    [BOTTOM, RIGHT], // WedgeTopRight
    [BOTTOM, BACK], // WedgeTopBack
    [BOTTOM, LEFT], // WedgeTopLeft
    [TOP, FRONT], // WedgeBottomFront
    [LEFT, TOP], // WedgeBottomRight
    [TOP, BACK], // WedgeBottomBack
    [RIGHT, TOP], // WedgeBottomLeft
    [LEFT, FRONT], // WedgeLeftFront
    [LEFT, BACK], // WedgeLeftRight
    [RIGHT, FRONT], // WedgeLeftBack
    [RIGHT, BACK] // WedgeLeftLeft
];
const STARMADE_MUSHROOM_BLOCK_ID = 104;
const starMadeOriencubePrimarySides = [
    FRONT,
    FRONT,
    FRONT,
    FRONT,
    BACK,
    BACK,
    BACK,
    BACK,
    BOTTOM,
    BOTTOM,
    BOTTOM,
    BOTTOM,
    TOP,
    TOP,
    TOP,
    TOP,
    RIGHT,
    RIGHT,
    RIGHT,
    RIGHT,
    LEFT,
    LEFT,
    LEFT,
    LEFT
];
const starMadeElementDirections = [
    [0, 0, 1],
    [0, 0, -1],
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0]
];
export function createStarMadeOcclusionSample(options = {}) {
    const rayCount = options.rayCount ?? STARMADE_OCCLUSION_DEFAULT_RAY_COUNT;
    const rayLength = options.rayLength ?? STARMADE_OCCLUSION_RAY_LENGTH;
    if (!Number.isSafeInteger(rayCount) || rayCount <= 0) {
        throw new RangeError("rayCount must be a positive safe integer");
    }
    if (!Number.isSafeInteger(rayLength) || rayLength <= 0) {
        throw new RangeError("rayLength must be a positive safe integer");
    }
    const rays = [];
    const sideWeightSums = [0, 0, 0, 0, 0, 0];
    const increment = Math.PI * (3 - Math.sqrt(5));
    const offset = 2 / rayCount;
    for (let index = 0; index < rayCount; index++) {
        const y = index * offset - 1 + offset / 2;
        const radius = Math.sqrt(1 - y * y);
        const phi = index * increment;
        const ray = createStarMadeOcclusionRay(Math.cos(phi) * radius, y, Math.sin(phi) * radius, rayLength);
        rays.push(ray);
        for (let side = 0; side < sideWeightSums.length; side++) {
            sideWeightSums[side] += ray.sideWeights[side];
        }
    }
    return {
        rays,
        sideWeightSums,
        // A low ray count can leave a side unsampled; its contribution is zero,
        // rather than 0 * Infinity producing NaN in the gathered occlusion.
        sideWeightInv: sideWeightSums.map((value) => value > 0 ? 1 / value : 0)
    };
}
export function computeStarMadeBlockLightSurface(options) {
    const surfaceSolids = Array.from({ length: options.size * options.size }, (_, index) => {
        const x = index % options.size;
        const z = Math.floor(index / options.size);
        return { position: [x, 0, z] };
    });
    const blockerSolids = (options.blockers ?? [])
        .filter((blocker) => blocker.active ?? true)
        .map((blocker) => ({
        position: blocker.position ?? [blocker.grid[0], 1, blocker.grid[1]],
        active: blocker.active,
        passable: blocker.passable,
        rayPassable: blocker.rayPassable,
        lightCell: blocker.lightCell,
        lightPassOnBlockItself: blocker.lightPassOnBlockItself,
        innerLightSides: blocker.innerLightSides,
        innerLightPassThroughSides: blocker.innerLightPassThroughSides,
        innerLightBlockedSides: blocker.innerLightBlockedSides,
        visibleSides: blocker.visibleSides,
        visibilityBlockerSides: blocker.visibilityBlockerSides,
        occlusionTriangles: blocker.occlusionTriangles
    }));
    const maxY = Math.max(1, ...options.sources.filter((source) => source.active ?? true).map((source) => sourcePosition(source)[1]), ...blockerSolids.map((solid) => solid.position[1]));
    const volume = computeStarMadeBlockLightVolume({
        size: [options.size, maxY + 2, options.size],
        sources: options.sources,
        solids: [...surfaceSolids, ...blockerSolids],
        rayCount: options.rayCount,
        rayLength: options.rayLength
    });
    const cells = [];
    for (let z = 0; z < options.size; z++) {
        for (let x = 0; x < options.size; x++) {
            const airPosition = [x, 1, z];
            const volumeCell = getStarMadeBlockLightVolumeCell(volume, airPosition);
            const gather = volumeCell?.gather ?? [0, 0, 0];
            const occlusion = volumeCell?.occlusion ?? [0, 0, 0, 0, 0, 0];
            const topFaceLight = getStarMadeBlockLightFaceLight(volume, [x, 0, z], TOP);
            cells.push({
                grid: [x, z],
                airPosition,
                gather,
                occlusion,
                topFaceLight: topFaceLight ? rgbaToRgb(topFaceLight) : [0, 0, 0]
            });
        }
    }
    return {
        size: options.size,
        rayCount: volume.rayCount,
        rayLength: volume.rayLength,
        colorPerm: volume.colorPerm,
        lightScale: volume.lightScale,
        volume,
        cells
    };
}
export function computeStarMadeBlockLightVolume(options) {
    const sample = createStarMadeOcclusionSample({
        rayCount: options.rayCount,
        rayLength: options.rayLength
    });
    const activeSources = options.sources.filter((source) => source.active ?? true);
    const activeSolids = [
        ...(options.solids?.filter((solid) => solid.active ?? true) ?? []),
        ...(options.blockers?.filter((blocker) => blocker.active ?? true).map((blocker) => ({
            position: blocker.position ?? [blocker.grid[0], 1, blocker.grid[1]],
            active: blocker.active,
            passable: blocker.passable,
            rayPassable: blocker.rayPassable,
            lightCell: blocker.lightCell,
            lightPassOnBlockItself: blocker.lightPassOnBlockItself,
            innerLightSides: blocker.innerLightSides,
            innerLightPassThroughSides: blocker.innerLightPassThroughSides,
            innerLightBlockedSides: blocker.innerLightBlockedSides,
            visibleSides: blocker.visibleSides,
            visibilityBlockerSides: blocker.visibilityBlockerSides,
            occlusionTriangles: blocker.occlusionTriangles
        })) ?? [])
    ];
    const lookup = createStarMadeBlockLightVoxelLookup(activeSources, activeSolids);
    const cells = [];
    const dense = denseVoxelGrid(options.size, lookup);
    const candidates = new Map();
    // Only six-connected neighbors can receive a sample. Enumerating from the
    // occupied cells avoids scanning large air gaps between distant attachments.
    for (const occupied of [...activeSources.map(sourcePosition), ...activeSolids.map(solid => solid.position)]) {
        if (!occupied.every(Number.isInteger))
            continue;
        for (const [dx, dy, dz] of starMadeElementDirections) {
            const position = [occupied[0] + dx, occupied[1] + dy, occupied[2] + dz];
            if (isInsideVolume(options.size, position)) {
                candidates.set(positionKey3(position), position);
            }
        }
    }
    // Preserve the public Y/Z/X order, independent of input order or overlaps.
    const positions = [...candidates.values()].sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0]);
    for (const position of positions) {
        if (isBlockedVoxel(position, lookup))
            continue;
        const gather = gatherLightForAirBlock(position, options.size, lookup, sample, dense);
        const cell = {
            position,
            directionalColors: gather.sideColors,
            gather: [gather.red, gather.green, gather.blue],
            lightDirection: gather.lightDirection,
            occlusion: gather.occlusion,
            sideLights: starMadeElementDirections.map((_, side) => [
                gather.red,
                gather.green,
                gather.blue,
                gather.occlusion[side]
            ]),
            sideLightDirections: starMadeElementDirections.map(() => gather.lightDirection)
        };
        cells.push(cell);
    }
    return {
        size: options.size,
        rayCount: sample.rays.length,
        // Positive rayCount and rayLength guarantee a first ray and depth.
        rayLength: sample.rays[0].depths.length,
        colorPerm: STARMADE_OCCLUSION_COLOR_PERM,
        lightScale: STARMADE_OCCLUSION_LIGHT_SCALE,
        sources: activeSources,
        solids: activeSolids,
        cells
    };
}
export function getStarMadeBlockLightVolumeCell(volume, position) {
    let cellMap = volumeCellMapCache.get(volume);
    if (!cellMap) {
        cellMap = new Map(volume.cells.map((cell) => [positionKey3(cell.position), cell]));
        volumeCellMapCache.set(volume, cellMap);
    }
    return cellMap.get(positionKey3(position));
}
/**
 * Tests the exit boundary of a gather cell before exporting its light.
 * @param volume - Immutable sampled light volume.
 * @param position - Gather-cell grid coordinates.
 * @param exitSide - Direction from that cell toward the receiving face.
 * @returns Whether the solid geometry closes that boundary.
 * @remarks A LOD may need internal samples for its own material without being an
 * open conduit to its neighbors. Slabs/wedges only close their full boundary
 * faces. Explicit ray-passable materials (glass, sprites and native luminous LOD
 * exceptions) retain their transmission policy. No new full-cube proxy is added.
 */
function isGatherExitBlocked(volume, position, exitSide) {
    const solid = solidAtInVolume(volume, position);
    if (!solid || solid.passable || solid.rayPassable)
        return false;
    if (solid.visibilityBlockerSides)
        return solid.visibilityBlockerSides.includes(exitSide);
    return !solid.lightPassOnBlockItself;
}
export function getStarMadeBlockLightFaceLight(volume, position, faceSide) {
    const faceDirection = starMadeElementDirections[faceSide];
    if (!hasVolumeOccupant(volume, position)) {
        return null;
    }
    if (!faceDirection) {
        return null;
    }
    const airPosition = [
        position[0] + faceDirection[0],
        position[1] + faceDirection[1],
        position[2] + faceDirection[2]
    ];
    const airToBlockSide = oppositeSide[faceSide];
    const airCell = getStarMadeBlockLightVolumeCell(volume, airPosition);
    if (!airCell) {
        return null;
    }
    if (isGatherExitBlocked(volume, airPosition, airToBlockSide))
        return [0, 0, 0, 0];
    // Occlusion.setLightFromAirBlock clamps gather before CenterVertex averaging.
    // Clamping the average instead lets one saturated cell bleach its neighbors.
    return [
        Math.min(1, airCell.gather[0]),
        Math.min(1, airCell.gather[1]),
        Math.min(1, airCell.gather[2]),
        airCell.occlusion[airToBlockSide] ?? 0
    ];
}
export function getStarMadeBlockLightFaceLightDirection(volume, position, faceSide) {
    const faceDirection = starMadeElementDirections[faceSide];
    if (!hasVolumeOccupant(volume, position) || !faceDirection) {
        return null;
    }
    const airPosition = [
        position[0] + faceDirection[0],
        position[1] + faceDirection[1],
        position[2] + faceDirection[2]
    ];
    const airCell = getStarMadeBlockLightVolumeCell(volume, airPosition);
    if (airCell && isGatherExitBlocked(volume, airPosition, oppositeSide[faceSide]))
        return [0, 0, 0];
    return airCell?.lightDirection ?? null;
}
export function getStarMadeBlockLightFaceVertexLights(volume, position, faceSide) {
    return cubeFaceVertexOffsets(faceSide).map((offset) => {
        const vertex = [
            position[0] * 2 + offset[0],
            position[1] * 2 + offset[1],
            position[2] * 2 + offset[2]
        ];
        return getStarMadeBlockLightFaceVertexLight(volume, vertex, faceSide);
    });
}
export function getStarMadeBlockLightVertexLight(volume, vertex) {
    const sum = [0, 0, 0, 0];
    let count = 0;
    for (let side = 0; side < starMadeElementDirections.length; side++) {
        for (const position of blockPositionsForFaceVertex(vertex, side)) {
            const solid = solidAtInVolume(volume, position);
            if (!solid ||
                !(solid.active ?? true) ||
                (solid.passable ?? false) ||
                !isSolidFaceVisible(solid, side)) {
                continue;
            }
            const light = getStarMadeBlockLightFaceLight(volume, solid.position, side);
            if (!light) {
                continue;
            }
            sum[0] += light[0];
            sum[1] += light[1];
            sum[2] += light[2];
            sum[3] += light[3];
            count++;
        }
    }
    if (count === 0) {
        return null;
    }
    return [sum[0] / count, sum[1] / count, sum[2] / count, sum[3] / count];
}
export function getStarMadeBlockLightFaceVertexLight(volume, vertex, faceSide) {
    // A vertex is shared by all block faces that contain it.
    // We average the face light of every solid block whose face on
    // contains this vertex. The face light is sampled from the air cell adjacent
    // to that block on the given side (same as getStarMadeBlockLightFaceLight).
    const sum = [0, 0, 0, 0];
    let count = 0;
    for (const position of blockPositionsForFaceVertex(vertex, faceSide)) {
        const solid = solidAtInVolume(volume, position);
        if (!solid ||
            !(solid.active ?? true) ||
            (solid.passable ?? false) ||
            !isSolidFaceVisible(solid, faceSide)) {
            continue;
        }
        // getStarMadeBlockLightFaceLight reads the air cell adjacent to solid on faceSide
        const light = getStarMadeBlockLightFaceLight(volume, solid.position, faceSide);
        if (!light) {
            // Native setLightFromAirBlock only transfers through adjacent faces.
            // Rounding a corner to diagonal air bypasses the face's occluders.
            continue;
        }
        sum[0] += light[0];
        sum[1] += light[1];
        sum[2] += light[2];
        sum[3] += light[3];
        count++;
    }
    if (count === 0) {
        return null;
    }
    return [sum[0] / count, sum[1] / count, sum[2] / count, sum[3] / count];
}
export function getStarMadeBlockLightShapeFaceVertexLight(volume, position, vertex, face) {
    const sum = [0, 0, 0, 0];
    let count = 0;
    const self = solidAtInVolume(volume, position);
    const currentFace = typeof face === "number"
        ? solidShapeFaceForSide(self, face) ?? defaultShapeFace(face)
        : face;
    const relativeVertex = [
        vertex[0] - position[0] * 2,
        vertex[1] - position[1] * 2,
        vertex[2] - position[2] * 2
    ];
    const axisNormalSide = axisSideForNormal(currentFace.normal);
    const blockedSides = [];
    const addLight = (light) => {
        if (light) {
            sum[0] += light[0];
            sum[1] += light[1];
            sum[2] += light[2];
            sum[3] += light[3];
        }
        count++;
    };
    for (const offset of overlappingOffsetsForVertex(relativeVertex)) {
        if (offset[0] === 0 && offset[1] === 0 && offset[2] === 0) {
            continue;
        }
        if (axisNormalSide !== null && relevantCoordForSide(currentFace.sourceSide, offset) !== 0) {
            continue;
        }
        const other = activeSolidAtInVolume(volume, [
            position[0] + offset[0],
            position[1] + offset[1],
            position[2] + offset[2]
        ]);
        if (!other) {
            continue;
        }
        const otherFace = solidShapeFaceForNormal(other, currentFace.normal);
        if (!otherFace) {
            continue;
        }
        // Native SideProcessor iterates the original triangle's three corners.
        // The renderer repeats a corner to store every face as a four-vertex quad;
        // that storage duplicate must not give this neighbor twice the light weight.
        const visitedVertices = new Set();
        for (const otherVertex of otherFace.vertices) {
            const vertexKey = positionKey3(otherVertex);
            if (visitedVertices.has(vertexKey))
                continue;
            visitedVertices.add(vertexKey);
            const relativeOtherVertex = [
                offset[0] * 2 + otherVertex[0],
                offset[1] * 2 + otherVertex[1],
                offset[2] * 2 + otherVertex[2]
            ];
            if (!processorVerticesOverlap(currentFace.sourceSide, relativeVertex, relativeOtherVertex)) {
                continue;
            }
            const otherLightSide = axisNormalSide === null ? otherFace.lightSide : currentFace.sourceSide;
            const shareAllowed = axisNormalSide === null || isShapeVertexShareAllowed(volume, position, offset, starMadeElementDirections[axisNormalSide], blockedSides);
            if (shareAllowed) {
                addLight(shapeFaceLight(volume, other, otherFace, otherLightSide));
            }
            else {
                addLight(null);
            }
        }
    }
    if (self &&
        (self.active ?? true) &&
        !(self.passable ?? false) &&
        isSolidFaceVisible(self, currentFace.lightSide)) {
        addLight(shapeFaceLight(volume, self, currentFace, currentFace.lightSide));
    }
    if (count === 0) {
        return null;
    }
    return [sum[0] / count, sum[1] / count, sum[2] / count, sum[3] / count];
}
function shapeFaceLight(volume, solid, face, side) {
    // Unlike a full cube boundary, a recessed/partial face borders the open part
    // of its own voxel. Native gathering already computes that inner air sample;
    // using only the neighboring cell loses light behind slabs and angled faces.
    // Never reuse inner light across a complete opaque boundary.
    if (solid.lightPassOnBlockItself && face.fullAxisSide === null) {
        const inner = getStarMadeBlockLightVolumeCell(volume, solid.position);
        if (inner) {
            return [Math.min(1, inner.gather[0]), Math.min(1, inner.gather[1]),
                Math.min(1, inner.gather[2]), inner.occlusion[oppositeSide[side]] ?? 0];
        }
    }
    return getStarMadeBlockLightFaceLight(volume, solid.position, side);
}
export function createStarMadeLodSideDataFromVolume(volume, position) {
    if (!hasVolumeOccupant(volume, position)) {
        return starMadeElementDirections.map(() => null);
    }
    return starMadeElementDirections.map((direction, side) => {
        const airPosition = [
            position[0] - direction[0],
            position[1] - direction[1],
            position[2] - direction[2]
        ];
        const airCell = getStarMadeBlockLightVolumeCell(volume, airPosition);
        if (!airCell) {
            return null;
        }
        if (isGatherExitBlocked(volume, airPosition, side))
            return [0, 0, 0, 0];
        return normalizeLodLightData([
            airCell.gather[0],
            airCell.gather[1],
            airCell.gather[2],
            airCell.occlusion[side] ?? 0
        ]);
    });
}
export function getStarMadeBlockLightSurfaceCell(surface, gridX, gridZ) {
    if (gridX < 0 || gridX >= surface.size || gridZ < 0 || gridZ >= surface.size) {
        return undefined;
    }
    return surface.cells[gridZ * surface.size + gridX];
}
export function getStarMadeBlockLightSurfaceVertexLight(surface, gridX, gridZ, localX, localZ) {
    const vertexLight = getStarMadeBlockLightFaceVertexLight(surface.volume, [
        gridX * 2 + (localX < 0 ? -1 : 1),
        1,
        gridZ * 2 + (localZ < 0 ? -1 : 1)
    ], TOP);
    if (!vertexLight) {
        return [0, 0, 0];
    }
    return [
        normalizeFinalLightChannel(vertexLight[0]),
        normalizeFinalLightChannel(vertexLight[1]),
        normalizeFinalLightChannel(vertexLight[2])
    ];
}
export function getStarMadeBlockLightSurfaceTopAverageLight(surface, gridX, gridZ) {
    const vertexLights = getStarMadeBlockLightFaceVertexLights(surface.volume, [gridX, 0, gridZ], TOP).filter((entry) => entry !== null);
    if (vertexLights.length === 0) {
        return [0, 0, 0];
    }
    const sum = vertexLights.reduce((next, light) => {
        next[0] += light[0];
        next[1] += light[1];
        next[2] += light[2];
        return next;
    }, [0, 0, 0]);
    return [
        normalizeFinalLightChannel(sum[0] / vertexLights.length),
        normalizeFinalLightChannel(sum[1] / vertexLights.length),
        normalizeFinalLightChannel(sum[2] / vertexLights.length)
    ];
}
export function computeStarMadeLodBlockLight(options) {
    const primarySide = options.primarySide ?? starMadeLodPrimarySideForBlock(options.orientation ?? 0, options.blockId);
    const sideData = createStarMadeLodSideData(options.surface, options.grid);
    return computeStarMadeLodBlockLightFromSideData(sideData, primarySide);
}
export function computeStarMadeLodBlockLightFromVolume(options) {
    const primarySide = options.primarySide ?? starMadeLodPrimarySideForBlock(options.orientation ?? 0, options.blockId);
    const sideData = createStarMadeLodSideDataFromVolume(options.volume, options.position);
    const lighting = computeStarMadeLodBlockLightFromSideData(sideData, primarySide);
    const axisLight = starMadeElementDirections.map(([x, y, z], side) => {
        const donor = [options.position[0] - x, options.position[1] - y, options.position[2] - z];
        const data = sideData[side];
        if (!data)
            return [0, 0, 0];
        // A caller can also supply a volume assembled from public cell data.
        const cell = getStarMadeBlockLightVolumeCell(options.volume, donor);
        const directional = cell.directionalColors?.[side] ?? data;
        return [Math.min(data[0], directional[0]), Math.min(data[1], directional[1]), Math.min(data[2], directional[2])];
    });
    return { ...lighting, axisLight };
}
export function starMadeLodPrimarySideForBlock(orientation, blockId) {
    if (blockId === STARMADE_MUSHROOM_BLOCK_ID) {
        return starMadeMushroomLodPrimarySideForOrientation(orientation);
    }
    return starMadeOriencubePrimarySideForOrientation(orientation);
}
export function starMadeOriencubePrimarySideForOrientation(orientation) {
    const index = positiveModulo(Math.trunc(orientation), starMadeOriencubePrimarySides.length);
    return starMadeOriencubePrimarySides[index];
}
export function starMadeMushroomLodPrimarySideForOrientation(orientation) {
    return positiveModulo(Math.trunc(orientation), starMadeElementDirections.length);
}
export function computeStarMadeLodBlockLightFromSideData(sideData, primarySide = TOP) {
    const oppositePrimarySide = oppositeSide[primarySide] ?? BOTTOM;
    const primaryData = sideData[primarySide] ?? null;
    const lightDiffuse = [];
    const lightVec = [];
    for (let side = 0; side < starMadeElementDirections.length; side++) {
        if (side === primarySide || side === oppositePrimarySide) {
            continue;
        }
        const sideDirection = starMadeElementDirections[side];
        const primaryDirection = starMadeElementDirections[primarySide] ?? starMadeElementDirections[TOP];
        const diffuse = [0, 0, 0, 0];
        const directSideData = sideData[side] ?? null;
        let coloring = 0;
        lightVec.push([
            primaryDirection[0] + sideDirection[0],
            primaryDirection[1] + sideDirection[1],
            primaryDirection[2] + sideDirection[2]
        ]);
        if (directSideData && directSideData[0] >= 0) {
            diffuse[0] += directSideData[0];
            diffuse[1] += directSideData[1];
            diffuse[2] += directSideData[2];
            diffuse[3] += directSideData[3];
            coloring++;
        }
        if (primaryData && primaryData[0] >= 0) {
            const primaryFactor = 0.01;
            diffuse[0] += primaryData[0] * primaryFactor;
            diffuse[1] += primaryData[1] * primaryFactor;
            diffuse[2] += primaryData[2] * primaryFactor;
            diffuse[3] += primaryData[3] * primaryFactor;
            coloring += primaryFactor;
        }
        if (coloring > 0) {
            diffuse[0] /= coloring;
            diffuse[1] /= coloring;
            diffuse[2] /= coloring;
            diffuse[3] /= coloring;
        }
        lightDiffuse.push(diffuse);
    }
    return {
        primarySide,
        oppositePrimarySide,
        sideData: Array.from({ length: starMadeElementDirections.length }, (_, index) => sideData[index] ?? null),
        lightDiffuse,
        lightVec
    };
}
function createStarMadeLodSideData(surface, grid) {
    return starMadeElementDirections.map((direction, side) => {
        if (direction[1] !== 0) {
            return null;
        }
        const airGridX = grid[0] - direction[0];
        const airGridZ = grid[1] - direction[2];
        const airCell = getStarMadeBlockLightSurfaceCell(surface, airGridX, airGridZ);
        if (!airCell) {
            return null;
        }
        if (isGatherExitBlocked(surface.volume, airCell.airPosition, side))
            return [0, 0, 0, 0];
        return normalizeLodLightData([airCell.gather[0], airCell.gather[1], airCell.gather[2], airCell.occlusion[side] ?? 0]);
    });
}
function createStarMadeOcclusionRay(x, y, z, pointCount) {
    return {
        ...toGridRay(x, y, z, pointCount),
        sideWeights: [
            z < 0 ? -z : 0,
            z > 0 ? z : 0,
            y < 0 ? -y : 0,
            y > 0 ? y : 0,
            x < 0 ? -x : 0,
            x > 0 ? x : 0
        ]
    };
}
function positiveModulo(value, modulo) {
    return (value % modulo + modulo) % modulo;
}
function toGridRay(dirX, dirY, dirZ, pointCount) {
    const scaleDirX = dirX * 0.3;
    const scaleDirY = dirY * 0.3;
    const scaleDirZ = dirZ * 0.3;
    const points = [];
    const depths = [];
    let x = 0;
    let y = 0;
    let z = 0;
    let currentX = 0;
    let currentY = 0;
    let currentZ = 0;
    while (points.length < pointCount * 3) {
        const nextX = Math.round(x);
        const nextY = Math.round(y);
        const nextZ = Math.round(z);
        if (nextX !== currentX || nextY !== currentY || nextZ !== currentZ) {
            let rayX = nextX;
            let rayY = nextY;
            let rayZ = nextZ;
            while (points.length < pointCount * 3 && (rayX !== currentX || rayY !== currentY || rayZ !== currentZ)) {
                if (rayX !== currentX) {
                    currentX += currentX < rayX ? 1 : -1;
                }
                else if (rayY !== currentY) {
                    currentY += currentY < rayY ? 1 : -1;
                }
                else if (rayZ !== currentZ) {
                    currentZ += currentZ < rayZ ? 1 : -1;
                }
                const depth = Math.sqrt(x * x + y * y + z * z);
                points.push(currentX, currentY, currentZ);
                depths.push(1 / depth);
                rayX = nextX;
                rayY = nextY;
                rayZ = nextZ;
            }
        }
        x += scaleDirX;
        y += scaleDirY;
        z += scaleDirZ;
    }
    return { points, depths };
}
// Bounded direct lookup for compact hulls. Preserve sparse coordinates and
// external blockers without allocating in proportion to empty space.
function denseVoxelGrid(size, lookup) {
    const count = size[0] * size[1] * size[2];
    if (!size.every(Number.isSafeInteger) || count > 2_000_000)
        return;
    const solids = new Array(count);
    const sources = new Array(count);
    const index = ([x, y, z]) => (z * size[1] + y) * size[0] + x;
    for (const solid of lookup.solids.values()) {
        if (!isInsideVolume(size, solid.position) || !solid.position.every(Number.isInteger))
            return;
        solids[index(solid.position)] = solid;
    }
    for (const source of lookup.sources.values()) {
        const pos = sourcePosition(source);
        if (!isInsideVolume(size, pos) || !pos.every(Number.isInteger))
            return;
        sources[index(pos)] = source;
    }
    return { solids, sources };
}
function gatherLightForAirBlock(airPosition, size, lookup, sample, dense) {
    const gather = [0, 0, 0];
    let sideColors;
    const lightDirection = [0, 0, 0];
    const occlusion = [0, 0, 0, 0, 0, 0];
    const innerLightFilter = getInnerLightFilterForCell(airPosition, lookup);
    for (const ray of sample.rays) {
        // Validated positive rayLength guarantees a first nonzero cardinal step.
        const firstRaySide = sideFromOffset(ray.points[0], ray.points[1], ray.points[2]);
        if (innerLightFilter && !isInnerLightRayAllowed(firstRaySide, innerLightFilter)) {
            continue;
        }
        let collided = false;
        for (let index = 0, depthIndex = 0; index < ray.points.length; index += 3, depthIndex++) {
            const x = airPosition[0] + ray.points[index];
            const y = airPosition[1] + ray.points[index + 1];
            const z = airPosition[2] + ray.points[index + 2];
            let source, solid;
            if (dense) {
                if (x < 0 || y < 0 || z < 0 || x >= size[0] || y >= size[1] || z >= size[2])
                    break;
                const address = (z * size[1] + y) * size[0] + x;
                source = dense.sources[address];
                solid = dense.solids[address];
            }
            else {
                const key = surfaceLightVoxelKey(x, y, z);
                source = lookup.sources.get(key);
                solid = lookup.solids.get(key);
            }
            const passableInitialInnerLightStep = Boolean(innerLightFilter &&
                depthIndex === 0 &&
                innerLightFilter.passThroughSides.includes(firstRaySide));
            if (source) {
                const factor = ray.depths[depthIndex] * 2.5 * source.color[3];
                const red = source.color[0] * factor, green = source.color[1] * factor, blue = source.color[2] * factor;
                gather[0] += red;
                gather[1] += green;
                gather[2] += blue;
                sideColors ??= Array.from({ length: 6 }, () => [0, 0, 0]);
                for (let side = 0; side < sideColors.length; side++) {
                    if (ray.sideWeights[side] > 0) {
                        sideColors[side][0] += red;
                        sideColors[side][1] += green;
                        sideColors[side][2] += blue;
                    }
                }
                lightDirection[0] += factor * ray.points[index];
                lightDirection[1] += factor * ray.points[index + 1];
                lightDirection[2] += factor * ray.points[index + 2];
                if (isRayBlockingVoxel(source) && !passableInitialInnerLightStep &&
                    rayHitsSolidGeometry(solid?.occlusionTriangles, lookup, ray, depthIndex)) {
                    collided = true;
                    break;
                }
            }
            else {
                if (solid && isRayBlockingVoxel(solid) && !passableInitialInnerLightStep &&
                    rayHitsSolidGeometry(solid.occlusionTriangles, lookup, ray, depthIndex)) {
                    collided = true;
                    break;
                }
                if (!dense && !isInsideVolume(size, [x, y, z]))
                    break;
            }
        }
        if (!collided) {
            for (let side = 0; side < occlusion.length; side++) {
                occlusion[side] += ray.sideWeights[side];
            }
        }
    }
    // Occlusion.gatherAirBlock accumulates raw RGB radiance; only occlusion is
    // normalized with Sample.dataInv. A 128/rayCount gain here is not native and
    // prematurely saturates the face samples when fewer rays are requested.
    return {
        red: gather[0],
        green: gather[1],
        blue: gather[2],
        sideColors,
        lightDirection: normalizeLightDirection(lightDirection),
        occlusion: occlusion.map((value, side) => value * sample.sideWeightInv[side])
    };
}
function rayHitsSolidGeometry(triangles, lookup, sample, depth) {
    if (!triangles)
        return true;
    let bySample = lookup.rayHits.get(triangles);
    if (!bySample) {
        bySample = new WeakMap();
        lookup.rayHits.set(triangles, bySample);
    }
    let hits = bySample.get(sample);
    if (!hits) {
        hits = new Uint8Array(sample.depths.length);
        bySample.set(sample, hits);
    }
    if (hits[depth] === 0) {
        const weights = sample.sideWeights;
        const offset = depth * 3;
        const ray = new Ray(new Vector3(-sample.points[offset], -sample.points[offset + 1], -sample.points[offset + 2]), new Vector3(weights[LEFT] - weights[RIGHT], weights[BOTTOM] - weights[TOP], weights[BACK] - weights[FRONT]));
        const a = new Vector3(), b = new Vector3(), c = new Vector3(), intersection = new Vector3();
        hits[depth] = triangles.some(([v0, v1, v2]) => ray.intersectTriangle(a.set(...v0), b.set(...v1), c.set(...v2), false, intersection) !== null) ? 2 : 1;
    }
    return hits[depth] === 2;
}
function getInnerLightFilterForCell(position, lookup) {
    const openSides = [];
    const passThroughSides = [];
    const blockedSides = [];
    let hasOpenSides = false;
    const sourceFilter = collectInnerLightFilter(openSides, passThroughSides, blockedSides, sourceAtInLookup(lookup, position));
    const solidFilter = collectInnerLightFilter(openSides, passThroughSides, blockedSides, solidAtInLookup(lookup, position));
    hasOpenSides = sourceFilter.hasOpenSides || solidFilter.hasOpenSides;
    if (!sourceFilter.hasFilter && !solidFilter.hasFilter) {
        return undefined;
    }
    return {
        openSides: hasOpenSides ? openSides : undefined,
        passThroughSides,
        blockedSides
    };
}
function collectInnerLightFilter(openSides, passThroughSides, blockedSides, voxel) {
    if (!voxel || !voxel.lightPassOnBlockItself || (voxel.passable ?? false)) {
        return { hasFilter: false, hasOpenSides: false };
    }
    collectValidSides(openSides, voxel.innerLightSides);
    collectValidSides(passThroughSides, voxel.innerLightPassThroughSides);
    collectValidSides(blockedSides, voxel.innerLightBlockedSides);
    return {
        hasFilter: Boolean(voxel.innerLightSides || voxel.innerLightPassThroughSides || voxel.innerLightBlockedSides),
        hasOpenSides: Boolean(voxel.innerLightSides)
    };
}
function collectValidSides(target, sides) {
    if (!sides) {
        return;
    }
    for (const side of sides) {
        if (side >= 0 && side < starMadeElementDirections.length && !target.includes(side)) {
            target.push(side);
        }
    }
}
function isInnerLightRayAllowed(firstRaySide, filter) {
    if (filter.blockedSides.includes(firstRaySide)) {
        return false;
    }
    return !filter.openSides || filter.openSides.includes(firstRaySide);
}
function sideFromOffset(x, y, z) {
    if (z > 0) {
        return FRONT;
    }
    if (z < 0) {
        return BACK;
    }
    if (y > 0) {
        return TOP;
    }
    if (y < 0) {
        return BOTTOM;
    }
    if (x > 0) {
        return RIGHT;
    }
    // Both private callers supply a nonzero cardinal step: either the first
    // voxel of a generated ray, or an offset with Manhattan length exactly one.
    return LEFT;
}
function hasVolumeOccupant(volume, position) {
    return Boolean(sourceAt(volume.sources, position) || solidAtInVolume(volume, position));
}
function activeSolidAtInVolume(volume, position) {
    const solid = solidAtInVolume(volume, position);
    if (!solid || !(solid.active ?? true) || (solid.passable ?? false)) {
        return undefined;
    }
    return solid;
}
function sourceAt(sources, position) {
    return sources.find((source) => samePosition3(sourcePosition(source), position));
}
function solidAtInVolume(volume, position) {
    let solidMap = volumeSolidMapCache.get(volume);
    if (!solidMap) {
        solidMap = new Map(volume.solids.map((solid) => [positionKey3(solid.position), solid]));
        volumeSolidMapCache.set(volume, solidMap);
    }
    return solidMap.get(positionKey3(position));
}
function isRayBlockingVoxel(voxel) {
    return Boolean(voxel && !(voxel.passable ?? false) && !(voxel.rayPassable ?? false));
}
function isBlockedVoxel(position, lookup) {
    const source = sourceAtInLookup(lookup, position);
    const solid = solidAtInLookup(lookup, position);
    return Boolean(isBlockingOwnLightCell(source) || isBlockingOwnLightCell(solid));
}
function isBlockingOwnLightCell(voxel) {
    return Boolean(voxel && !(voxel.passable ?? false) && !(voxel.lightCell ?? false) && !(voxel.lightPassOnBlockItself ?? false));
}
function createStarMadeBlockLightVoxelLookup(sources, solids) {
    const sourceMap = new Map();
    const solidMap = new Map();
    for (const source of sources) {
        const key = voxelKey(sourcePosition(source));
        if (!sourceMap.has(key)) {
            sourceMap.set(key, source);
        }
    }
    for (const solid of solids) {
        const key = voxelKey(solid.position);
        if (!solidMap.has(key)) {
            solidMap.set(key, solid);
        }
    }
    return { sources: sourceMap, solids: solidMap, rayHits: new WeakMap() };
}
function sourceAtInLookup(lookup, position) {
    return lookup.sources.get(voxelKey(position));
}
function solidAtInLookup(lookup, position) {
    return lookup.solids.get(voxelKey(position));
}
/** Use 17 bits per axis within the common grid range, keeping all 51 bits exact. */
function voxelKey(position) {
    const [x, y, z] = position;
    return surfaceLightVoxelKey(x, y, z);
}
function surfaceLightVoxelKey(x, y, z) {
    // Sign extension tests both the range and the original integer value.
    if ((x << 15 >> 15) === x && (y << 15 >> 15) === y && (z << 15 >> 15) === z) {
        return ((x + 65536) * 131072 + y + 65536) * 131072 + z + 65536;
    }
    return `${x},${y},${z}`;
}
function isInsideVolume(size, position) {
    return (position[0] >= 0 &&
        position[0] < size[0] &&
        position[1] >= 0 &&
        position[1] < size[1] &&
        position[2] >= 0 &&
        position[2] < size[2]);
}
function sourcePosition(source) {
    return source.position ?? [source.grid[0], 1, source.grid[1]];
}
function samePosition3(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}
function positionKey3(position) {
    return `${position[0]},${position[1]},${position[2]}`;
}
function normalizeLightDirection(direction) {
    const length = Math.hypot(direction[0], direction[1], direction[2]);
    if (length <= 0) {
        return [0, 0, 0];
    }
    return [direction[0] / length, direction[1] / length, direction[2] / length];
}
function rgbaToRgb(color) {
    return [color[0], color[1], color[2]];
}
function solidShapeFaceForSide(solid, side) {
    return solidShapeFaces(solid).find((face) => face.sourceSide === side && face.surface);
}
function solidShapeFaceForNormal(solid, normal) {
    return solidShapeFaces(solid).find((face) => face.surface && isSolidFaceVisible(solid, face.lightSide) && sameShapeNormal(face.normal, normal));
}
function solidShapeFaces(solid) {
    if (solid?.shapeFaces?.length) {
        return solid.shapeFaces;
    }
    return defaultShapeFaces;
}
const defaultShapeFaces = starMadeElementDirections.map((normal, side) => ({
    sourceSide: side,
    lightSide: side,
    drawBucket: side,
    normal,
    vertices: cubeFaceVertexOffsets(side),
    surface: true,
    fullAxisSide: side
}));
function defaultShapeFace(side) {
    return defaultShapeFaces[side] ?? defaultShapeFaces[FRONT];
}
function overlappingOffsetsForVertex(vertex) {
    const x = Math.sign(vertex[0]);
    const y = Math.sign(vertex[1]);
    const z = Math.sign(vertex[2]);
    const offsets = [
        [x, 0, 0],
        [0, 0, z],
        [0, y, 0],
        [0, y, z],
        [x, y, 0],
        [x, 0, z],
        [x, y, z]
    ];
    // Half-height slab corners can have zero components. The seven cube-corner
    // candidates then alias the same neighbor; each neighbor contributes once.
    const seen = new Set();
    return offsets.filter(offset => {
        const key = positionKey3(offset);
        if (seen.has(key))
            return false;
        seen.add(key);
        return true;
    });
}
function relevantCoordForSide(side, offset) {
    if (side === FRONT || side === BACK || side === 6) {
        return offset[2];
    }
    if (side === TOP || side === BOTTOM) {
        return offset[1];
    }
    return offset[0];
}
function processorVerticesOverlap(side, current, other) {
    if (side === FRONT || side === BACK) {
        return other[0] === current[0] && other[1] === current[1];
    }
    if (side === TOP || side === BOTTOM) {
        return other[0] === current[0] && other[2] === current[2];
    }
    if (side === RIGHT || side === LEFT) {
        return other[1] === current[1] && other[2] === current[2];
    }
    return other[0] === current[0] && other[1] === current[1] && other[2] === current[2];
}
function isShapeVertexShareAllowed(volume, center, otherOffset, sideDirection, blockedSides) {
    // Port of SideProcessor.checkCloseBlock: a slab immediately in front of
    // the shaded face can block sharing across its closed edge, independently
    // of the solid above the neighboring face checked below. Slab traits carry
    // their closed side in innerLightBlockedSides; ordinary cubes do not.
    const close = activeSolidAtInVolume(volume, [
        center[0] + sideDirection[0],
        center[1] + sideDirection[1],
        center[2] + sideDirection[2]
    ]);
    if (close?.innerLightBlockedSides) {
        for (const side of fullAxisSidesForSolid(close)) {
            const direction = starMadeElementDirections[side];
            if ((direction[0] !== 0 && direction[0] === otherOffset[0]) ||
                (direction[1] !== 0 && direction[1] === otherOffset[1]) ||
                (direction[2] !== 0 && direction[2] === otherOffset[2]))
                return false;
        }
    }
    const remote = activeSolidAtInVolume(volume, [
        center[0] + otherOffset[0] + sideDirection[0],
        center[1] + otherOffset[1] + sideDirection[1],
        center[2] + otherOffset[2] + sideDirection[2]
    ]);
    const sidesToCheck = fullAxisSidesForSolid(remote);
    if (sidesToCheck.length === 0) {
        return true;
    }
    if (Math.abs(otherOffset[0]) + Math.abs(otherOffset[1]) + Math.abs(otherOffset[2]) === 1) {
        const direction = sideFromOffset(otherOffset[0], otherOffset[1], otherOffset[2]);
        if (sidesToCheck.includes(oppositeSide[direction])) {
            blockedSides.push(direction);
            return false;
        }
        return true;
    }
    return !blockedSides.some((direction) => sidesToCheck.includes(oppositeSide[direction]));
}
function fullAxisSidesForSolid(solid) {
    if (!solid) {
        return [];
    }
    if (solid.visibilityBlockerSides) {
        return solid.visibilityBlockerSides;
    }
    return fullAxisSidesForShapeFaces(solidShapeFaces(solid));
}
function fullAxisSidesForShapeFaces(faces) {
    const sides = [];
    for (const face of faces) {
        if (face.fullAxisSide !== null && !sides.includes(face.fullAxisSide)) {
            sides.push(face.fullAxisSide);
        }
    }
    return sides;
}
function isStarMadeSolidBlockStyle(blockStyle) {
    return blockStyle === 1 || blockStyle === 2 || blockStyle === 4 || blockStyle === 5;
}
function starMadeSwitchLeftRightSide(side) {
    if (side === LEFT) {
        return RIGHT;
    }
    if (side === RIGHT) {
        return LEFT;
    }
    return side;
}
function axisSideForNormal(normal) {
    for (let side = 0; side < starMadeElementDirections.length; side++) {
        const direction = starMadeElementDirections[side];
        if (sameShapeNormal(normal, direction)) {
            return side;
        }
    }
    return null;
}
function sameShapeNormal(a, b) {
    return (Math.abs(a[0] - b[0]) < 0.0001 &&
        Math.abs(a[1] - b[1]) < 0.0001 &&
        Math.abs(a[2] - b[2]) < 0.0001);
}
function cubeFaceVertexOffsets(faceSide) {
    if (faceSide === FRONT) {
        return [[1, 1, 1], [-1, 1, 1], [-1, -1, 1], [1, -1, 1]];
    }
    if (faceSide === BACK) {
        return [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]];
    }
    if (faceSide === TOP) {
        return [[1, 1, -1], [-1, 1, -1], [-1, 1, 1], [1, 1, 1]];
    }
    if (faceSide === BOTTOM) {
        return [[1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]];
    }
    if (faceSide === RIGHT) {
        return [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]];
    }
    return [[-1, 1, 1], [-1, 1, -1], [-1, -1, -1], [-1, -1, 1]];
}
function isSolidFaceVisible(solid, faceSide) {
    return !solid.visibleSides || solid.visibleSides.includes(faceSide);
}
function blockPositionsForFaceVertex(vertex, faceSide) {
    const direction = starMadeElementDirections[faceSide];
    if (!direction) {
        return [];
    }
    const axisCandidates = [[], [], []];
    for (let axis = 0; axis < 3; axis++) {
        if (direction[axis] !== 0) {
            const fixedCoord = blockCoordinateFromFaceVertex(vertex[axis], direction[axis]);
            if (fixedCoord === null) {
                return [];
            }
            axisCandidates[axis].push(fixedCoord);
            continue;
        }
        for (const offset of [-1, 1]) {
            const coord = blockCoordinateFromFaceVertex(vertex[axis], offset);
            if (coord !== null && !axisCandidates[axis].includes(coord)) {
                axisCandidates[axis].push(coord);
            }
        }
        if (axisCandidates[axis].length === 0) {
            return [];
        }
    }
    const positions = [];
    for (const x of axisCandidates[0]) {
        for (const y of axisCandidates[1]) {
            for (const z of axisCandidates[2]) {
                positions.push([x, y, z]);
            }
        }
    }
    return positions;
}
function blockCoordinateFromFaceVertex(vertexCoordinate, faceOffset) {
    const coord = (vertexCoordinate - faceOffset) / 2;
    return Number.isInteger(coord) ? coord : null;
}
export function normalizeFinalLightChannel(value) {
    const scaled = Math.max(0, value * STARMADE_OCCLUSION_LIGHT_SCALE);
    return Math.round(Math.min(1, scaled) * STARMADE_OCCLUSION_COLOR_PERM);
}
function normalizeLodLightData(value) {
    // LOD shader (lodcube.frag.glsl) receives lightDiffuse[i] and amplifies:
    //   lig_i = vec4(diffuse.rgb, min(1.0, diffuse.w * extraLight))  // extraLight = 8.0
    //   totOcc = sum(lig_i.w) * 0.36
    //   lightedColor *= 0.2  (normalize 5 contributions)
    //
    return [
        Math.min(1, Math.max(0, value[0])),
        Math.min(1, Math.max(0, value[1])),
        Math.min(1, Math.max(0, value[2])),
        value[3]
    ];
}
/**
 * Applies a sun occlusion floor to the first lightDiffuse slot of a LOD block-light result.
 * Mirrors StarMade-Open's minimum sun contribution on the primary side.
 * @param lighting result from computeStarMadeLodBlockLightFromSideData
 * @param floor minimum value for lightDiffuse[0].w (default 0.72)
 */
export function withStarMadeLodSunOcclusionFloor(lighting, floor = 0.72) {
    const lightDiffuse = lighting.lightDiffuse.map((entry, index) => {
        if (index !== 0) {
            return entry;
        }
        return [entry[0], entry[1], entry[2], Math.max(entry[3], floor)];
    });
    return { ...lighting, lightDiffuse };
}
/**
 * Scales the rgb channels of each lightDiffuse entry (not .w) by a boost factor, clamped to 1.
 * Used to compensate for block-light falloff in the volume.
 */
export function withStarMadeLodBlockLightBoost(lighting, boost) {
    const lightDiffuse = lighting.lightDiffuse.map((entry) => [
        Math.min(1, entry[0] * boost),
        Math.min(1, entry[1] * boost),
        Math.min(1, entry[2] * boost),
        entry[3]
    ]);
    const sideData = lighting.sideData.map((entry) => {
        if (!entry) {
            return null;
        }
        return [
            Math.min(1, entry[0] * boost),
            Math.min(1, entry[1] * boost),
            Math.min(1, entry[2] * boost),
            entry[3]
        ];
    });
    return { ...lighting, lightDiffuse, sideData };
}
//# sourceMappingURL=blockLighting.js.map