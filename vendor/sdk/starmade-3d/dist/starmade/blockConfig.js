const DEFAULT_LIGHT = [1, 1, 1, 1];
const STARMADE_MAX_HITPOINTS_BYTE = 127;
const STARMADE_RESOURCE_INJECTION_INDEX = {
    off: 0,
    ore: 1,
    flora: 17
};
const STARMADE_ORIENTATION_RESOURCE_OVERLAY = Object.freeze([
    0, 1, 2, 3, 4, 5, 6, 7,
    8, 9, 10, 11, 12, 13, 14, 15,
    16, 17, 18, 19, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0
]);
/**
 * Resolves native atlas animation from the caller's block catalogue.
 * @param block - Block metadata from the installed BlockConfig or an override.
 * @returns Whether this block participates in the four-frame atlas animation.
 * @remarks IDs do not determine animation. System blocks such as the ship core,
 * shield capacitor and reactors have genuine frame sequences in the native pack.
 */
export function starMadeBlockUsesTextureAnimation(block) {
    return Boolean(block.animated);
}
export function blockDefinitionFromConfig(input) {
    const individualSides = input.individualSides ?? 1;
    const textureIds = normalizeTextureIds(input.textureIds ?? [0], individualSides);
    const slab = normalizeSlab(input.slab ?? inferSlab(input));
    const resourceInjection = normalizeResourceInjection(input.resourceInjection);
    return {
        id: input.id,
        name: input.name,
        maxHitPointsFull: normalizeMaxHitPoints(input.maxHitPointsFull ?? input.maxHitPoints ?? input.hp ?? 100),
        blockStyle: normalizeBlockStyle(input.blockStyle ?? 0),
        transparent: input.transparent ?? false,
        animated: input.animated ?? false,
        individualSides,
        slab,
        sideTexturesPointToOrientation: input.sideTexturesPointToOrientation ?? false,
        hasActivationTexture: input.hasActivationTexture ?? false,
        canActivate: input.canActivate ?? false,
        drawOnlyInBuildMode: input.drawOnlyInBuildMode ?? input.drawnOnlyInBuildMode ?? input.onlyInBuildMode ?? false,
        extendedTexture: input.extendedTexture ?? input.isExtendedTexture ?? false,
        reactorChamberSpecific: input.reactorChamberSpecific ?? Boolean(input.chamberRoot),
        resourceInjection,
        resourceInjectionIndex: STARMADE_RESOURCE_INJECTION_INDEX[resourceInjection],
        lightSource: input.lightSource ?? false,
        lightSourceColor: normalizeLight(input.lightSourceColor),
        drawLogicConnection: input.drawLogicConnection ?? false,
        logicBlock: input.logicBlock ?? false,
        logicSignaledByRail: input.logicSignaledByRail ?? false,
        logicBlockButton: input.logicBlockButton ?? false,
        lodShape: normalizeLodShapeName(input.lodShape),
        lodShapeActive: normalizeLodShapeName(input.lodShapeActive),
        lodShapeStyle: normalizeLodShapeStyle(input.lodShapeStyle ?? input.lodShapeFromFar ?? numericLodShapeFallback(input.lodShape)),
        lodCollisionPhysical: input.lodCollisionPhysical ?? true,
        textureIds,
        slabIds: input.slabIds?.slice(0, 3) ?? [],
        textures: faceTexturesFromTextureIds(textureIds)
    };
}
export function blockDefinitionFromElementInfo(input) {
    return blockDefinitionFromConfig({
        id: input.identity.id,
        name: input.identity.name,
        hp: input.block.hp,
        maxHitPointsFull: input.block.maxHitPointsFull,
        maxHitPoints: input.block.maxHitPoints,
        blockStyle: input.render.style.id,
        transparent: input.render.transparent,
        animated: input.render.animated,
        individualSides: input.render.individualSides,
        slab: input.block.slab,
        sideTexturesPointToOrientation: input.render.sideTexturesPointToOrientation,
        hasActivationTexture: input.render.hasActivationTexture,
        canActivate: input.logic.canActivate,
        drawOnlyInBuildMode: input.render.drawOnlyInBuildMode,
        extendedTexture: input.render.extendedTexture,
        reactorChamberSpecific: input.chamber.specific,
        resourceInjection: input.render.resourceInjection.index,
        lightSource: input.render.lightSource,
        lightSourceColor: input.render.lightSourceColor,
        drawLogicConnection: input.logic.drawLogicConnection,
        logicBlock: input.logic.signal,
        logicSignaledByRail: input.logic.signaledByRail,
        logicBlockButton: input.logic.button,
        lodShape: input.render.lodShape,
        lodShapeActive: input.render.lodShapeActive,
        lodShapeStyle: input.render.lodShapeStyle,
        lodCollisionPhysical: input.collision.lodCollisionPhysical,
        textureIds: input.render.textureIds,
        slabIds: input.block.slabIds,
        xmlTypeName: input.identity.typeName || input.block.xmlTypeName
    });
}
export function starMadeBlockTextureOrientationCode(block, side, orientation) {
    if (!block) {
        return side;
    }
    if (block.blockStyle === 6) {
        return getOrientationCode24(side, orientation);
    }
    if (block.individualSides >= 6) {
        return getOrientationCode6(side, orientation);
    }
    if (block.individualSides === 3) {
        return getOrientationCode3(side);
    }
    return side;
}
export function resolveStarMadeBlockTextureId(block, side, orientation, active) {
    const orientationCode = starMadeBlockTextureOrientationCode(block, side, orientation);
    const baseTextureId = block.textureIds[orientationCode] ?? block.textureIds[0] ?? 0;
    return block.hasActivationTexture && !active ? baseTextureId + 1 : baseTextureId;
}
export function resolveStarMadeBlockTextureLayerLocal(block, side, orientation, active) {
    const orientationCode = starMadeBlockTextureOrientationCode(block, side, orientation);
    const baseTextureId = block.textureIds[orientationCode] ?? block.textureIds[0] ?? 0;
    const textureId = block.hasActivationTexture && !active ? baseTextureId + 1 : baseTextureId;
    return {
        textureId,
        layer: Math.floor(Math.abs(textureId) / 256),
        localTile: textureId % 256,
        orientationCode
    };
}
export function starMadeHitPointsCodeFromByteHp(value) {
    const hpByte = Math.max(0, Math.min(STARMADE_MAX_HITPOINTS_BYTE, Math.trunc(value)));
    const hpFactor = hpByte / STARMADE_MAX_HITPOINTS_BYTE;
    return hpFactor < 1 ? Math.max(0, Math.min(7, Math.trunc((1 - hpFactor) * 7))) : 0;
}
export function starMadeResourceOverlay(block, orientation) {
    const injectionIndex = block?.resourceInjectionIndex ?? 0;
    if (injectionIndex <= 0) {
        return 0;
    }
    const resourceOverlay = STARMADE_ORIENTATION_RESOURCE_OVERLAY[Math.trunc(orientation)] ?? 0;
    return resourceOverlay > 0 ? injectionIndex + resourceOverlay - 1 : 0;
}
function normalizeLodShapeName(value) {
    const normalized = value?.trim() ?? "";
    return normalized === "0" || normalized === "1" || normalized === "2" ? "" : normalized;
}
function numericLodShapeFallback(value) {
    const normalized = value?.trim();
    return normalized === "0" || normalized === "1" || normalized === "2" ? normalized : undefined;
}
function normalizeLodShapeStyle(value) {
    const parsed = typeof value === "string" ? Number.parseInt(value, 10) : value;
    return parsed === 1 || parsed === 2 ? parsed : 0;
}
function normalizeMaxHitPoints(value) {
    return Number.isFinite(value) && value > 0 ? Math.trunc(value) : 100;
}
function normalizeResourceInjection(value) {
    const raw = typeof value === "object" && value !== null
        ? value.name ?? value.index
        : value;
    if (typeof raw === "number") {
        if (raw === STARMADE_RESOURCE_INJECTION_INDEX.ore) {
            return "ore";
        }
        if (raw === STARMADE_RESOURCE_INJECTION_INDEX.flora) {
            return "flora";
        }
        return "off";
    }
    const normalized = raw?.toLowerCase().trim();
    if (normalized === "ore") {
        return "ore";
    }
    if (normalized === "flora") {
        return "flora";
    }
    return "off";
}
function getOrientationCode6(side, orientation) {
    const mapping = [
        [5, 4, 3, 2, 0, 1],
        [4, 5, 3, 2, 1, 0],
        [1, 0, 5, 4, 2, 3],
        [0, 1, 4, 5, 3, 2],
        [1, 0, 3, 2, 4, 5],
        [0, 1, 3, 2, 5, 4]
    ];
    return 5 - mapping[clampInteger(orientation, 0, 5)][side];
}
function getOrientationCode24(side, orientation) {
    const mapping = [
        [5, 4, 2, 3, 0, 1],
        [4, 5, 2, 3, 1, 0],
        [0, 1, 4, 5, 3, 2],
        [1, 0, 5, 4, 2, 3],
        [1, 0, 3, 2, 4, 5],
        [0, 1, 2, 3, 5, 4]
    ];
    return 5 - mapping[Math.floor(clampInteger(orientation, 0, 23) / 4)][side];
}
function getOrientationCode3(side) {
    const mapping = [0, 0, 3, 2, 0, 0];
    return 5 - mapping[side];
}
function clampInteger(value, min, max) {
    return Math.min(max, Math.max(min, Math.trunc(value)));
}
export function normalizeTextureIds(textureIds, individualSides) {
    const base = textureIds[0] ?? 0;
    if (textureIds.length >= 6) {
        return textureIds.slice(0, 6);
    }
    if (individualSides >= 6) {
        return [base, base + 1, base + 2, base + 3, base + 4, base + 5];
    }
    if (individualSides === 3) {
        return [base + 2, base + 2, base, base + 1, base + 2, base + 2];
    }
    return [base, base, base, base, base, base];
}
export function faceTexturesFromTextureIds(textureIds) {
    const normalized = normalizeTextureIds(textureIds, textureIds.length >= 6 ? 6 : 1);
    return {
        front: normalized[0] ?? 0,
        back: normalized[1] ?? 0,
        top: normalized[2] ?? 0,
        bottom: normalized[3] ?? 0,
        right: normalized[4] ?? 0,
        left: normalized[5] ?? 0
    };
}
function normalizeBlockStyle(value) {
    if (value === 0 || value === 1 || value === 2 || value === 3 || value === 4 || value === 5 || value === 6) {
        return value;
    }
    return 0;
}
function normalizeLight(value) {
    if (!value) {
        return DEFAULT_LIGHT;
    }
    return [
        value[0] ?? DEFAULT_LIGHT[0],
        value[1] ?? DEFAULT_LIGHT[1],
        value[2] ?? DEFAULT_LIGHT[2],
        value[3] ?? DEFAULT_LIGHT[3]
    ];
}
function normalizeSlab(value) {
    if (value === 0 || value === 1 || value === 2 || value === 3) {
        return value;
    }
    return 0;
}
function inferSlab(input) {
    const slabIndex = input.slabIds?.indexOf(input.id) ?? -1;
    if (slabIndex >= 0) {
        return slabIndex + 1;
    }
    const typeName = input.xmlTypeName ?? "";
    if (/_THREE_QUARTER_SLAB$/i.test(typeName)) {
        return 1;
    }
    if (/_HALF_SLAB$/i.test(typeName)) {
        return 2;
    }
    if (/_QUARTER_SLAB$/i.test(typeName)) {
        return 3;
    }
    return 0;
}
//# sourceMappingURL=blockConfig.js.map