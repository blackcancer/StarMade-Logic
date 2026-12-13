import { BufferAttribute, Float32BufferAttribute, FrontSide, Group, Matrix3, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import { starMadeSegmentBlockWorldPosition } from "./blockLightScene.js";
import { computeStarMadeLodBlockLightFromVolume, withStarMadeLodSunOcclusionFloor } from "./blockLighting.js";
import { getStarMadeLodOrientationQuaternion } from "./orientation.js";
import { loadStarMadeLodModel } from "./lodModels.js";
import { resolveStarMadeLodModelReference } from "./lodModels.js";
import { applyStarMadeLodBlockLightToObject3D, collectStarMadeLodShaderMaterials, createStarMadeLodShaderMaterial } from "../shaders/cubeShaderMaterial.js";
import { applyStarMadeSceneSunToShaderMaterial } from "../shaders/cubeShaderMaterial.js";
/** Cache oriented model geometry for use as a voxel light occluder. */
export function createStarMadeLodOcclusionResolver(prototypes) {
    const cache = new Map();
    return (entry) => {
        const block = entry.blockDefinition;
        const prototype = prototypes.get(entry.modelReference.name);
        if (!prototype || !block.lodCollisionPhysical || block.lightSource || block.transparent)
            return undefined;
        const key = JSON.stringify([entry.modelReference.name, block.blockStyle, entry.block.orientation]);
        const cached = cache.get(key);
        if (cached)
            return cached;
        const triangles = [];
        const matrix = new Matrix4().makeRotationFromQuaternion(getStarMadeLodOrientationQuaternion(entry.block.orientation, block.blockStyle));
        const transform = new Matrix4(), vertex = new Vector3();
        prototype.updateMatrixWorld(true);
        prototype.traverseVisible(object => {
            if (!(object instanceof Mesh))
                return;
            const positions = object.geometry.getAttribute("position");
            if (!positions)
                return;
            const indices = object.geometry.getIndex();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            const groups = Array.isArray(object.material) ? object.geometry.groups : [{ start: 0, count: indices?.count ?? positions.count, materialIndex: 0 }];
            transform.multiplyMatrices(matrix, object.matrixWorld);
            for (const { start, count, materialIndex } of groups) {
                const material = materials[materialIndex ?? 0];
                if (!material?.visible || material.transparent || material.alphaTest > 0)
                    continue;
                for (let i = start; i + 2 < start + count; i += 3) {
                    const point = (index) => vertex.fromBufferAttribute(positions, indices ? indices.getX(index) : index).applyMatrix4(transform).toArray();
                    triangles.push([point(i), point(i + 1), point(i + 2)]);
                }
            }
        });
        cache.set(key, triangles);
        return triangles;
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// Segment collection
// ─────────────────────────────────────────────────────────────────────────────
export function collectStarMadeLodBlockInstances(options) {
    const entries = [];
    for (const entity of options.entities) {
        const entityName = entity.name ?? "entity";
        const entityOffset = entity.offset ?? [0, 0, 0];
        for (const segment of entity.segments) {
            for (let index = 0; index < segment.blocks.length; index++) {
                const block = segment.blocks[index];
                if (!block || block.type === 0) {
                    continue;
                }
                const blockDefinition = options.blockDefinitions.get(block.type);
                if (!isStarMadeLodBlockDefinition(blockDefinition)) {
                    continue;
                }
                const position = starMadeSegmentBlockWorldPosition(segment, index);
                const modelReference = resolveStarMadeBlockLodModelReference(blockDefinition, options.registry, options.modelBaseUrl, block.active ?? true) ?? missingStarMadeLodModelReference(blockDefinition, block.active ?? true);
                entries.push({
                    entityName,
                    key: starMadeSegmentBlockInstanceKey(entityName, segment, index),
                    block,
                    blockDefinition,
                    blockId: block.type,
                    modelReference,
                    position,
                    worldPosition: [
                        position[0] + entityOffset[0],
                        position[1] + entityOffset[1],
                        position[2] + entityOffset[2]
                    ]
                });
            }
        }
    }
    return entries;
}
export function starMadeSegmentBlockInstanceKey(entityName, segment, index) {
    return `${entityName}:${segment.x},${segment.y},${segment.z}:${index}`;
}
export function isStarMadeLodBlockDefinition(blockDefinition) {
    return blockDefinition !== undefined && (blockDefinition.lodShape.length > 0 || blockDefinition.lodShapeActive.length > 0);
}
export function resolveStarMadeBlockLodModelReference(blockDefinition, registry, modelBaseUrl, active) {
    const modelName = starMadeBlockLodModelName(blockDefinition, active);
    if (!modelName) {
        return null;
    }
    return resolveStarMadeLodModelReference(modelName, registry, modelBaseUrl);
}
export function starMadeBlockLodModelName(blockDefinition, active) {
    return active && blockDefinition.lodShapeActive ? blockDefinition.lodShapeActive : blockDefinition.lodShape;
}
function missingStarMadeLodModelReference(blockDefinition, active) {
    return {
        name: starMadeBlockLodModelName(blockDefinition, active),
        filename: "",
        relpath: "",
        sceneUrl: "",
        texturePath: ""
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// Loading
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Loads and prepares LOD prototype Object3Ds for a set of block instances.
 * Deduplicates asset requests. Pass the same pending map for a streamed scene.
 * Returns the map of prototypes and any model names that failed to load.
 */
export async function loadStarMadeLodPrototypes(entries, pending = new Map()) {
    const references = new Map();
    const missing = new Set();
    for (const entry of entries) {
        if (!entry.modelReference.sceneUrl) {
            missing.add(entry.modelReference.name);
            continue;
        }
        references.set(entry.modelReference.name, entry.modelReference);
    }
    const loaded = await Promise.all([...references.values()].map(async (reference) => {
        try {
            const key = JSON.stringify([reference.sceneUrl, reference.texturePath]);
            let task = pending.get(key);
            if (!task) {
                task = (async () => {
                    const raw = await loadStarMadeLodModel(reference);
                    await waitForStarMadeLodTextures(raw);
                    return prepareStarMadeLodObject(raw);
                })();
                pending.set(key, task);
            }
            const prepared = await task;
            return [reference.name, prepared];
        }
        catch (error) {
            console.warn("[StarMade-3D] LOD prototype load failed:", reference.name, error);
            missing.add(reference.name);
            return null;
        }
    }));
    return {
        prototypes: new Map(loaded.filter((e) => e !== null)),
        missing: [...missing].sort()
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// Instancing
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Creates a positioned, lit LOD instance from a loaded prototype.
 * Clones the prototype, converts Ogre materials to StarMade LOD shader materials,
 * applies block-light and sun, positions and orients the result.
 */
export function createStarMadeLodInstance(prototype, entry, options) {
    const object = cloneStarMadeLodObject(prototype);
    // Convert Ogre materials → StarMade LOD shader materials
    convertLodObjectMaterials(object, options.sun);
    // Apply block-light from volume
    const gridPosition = [
        Math.round(entry.worldPosition[0] + options.volumeShift[0]),
        Math.round(entry.worldPosition[1] + options.volumeShift[1]),
        Math.round(entry.worldPosition[2] + options.volumeShift[2])
    ];
    applyStarMadeLodBlockLightToObject3D(object, withStarMadeLodSunOcclusionFloor(computeStarMadeLodBlockLightFromVolume({
        volume: options.volume,
        position: gridPosition,
        orientation: entry.block.orientation,
        blockId: entry.blockId
    }), options.sunOcclusionFloor ?? 0));
    // Apply sun uniforms
    if (options.sun) {
        for (const material of collectStarMadeLodShaderMaterials(object)) {
            applyStarMadeSceneSunToShaderMaterial(material, options.sun);
        }
    }
    // Apply material state (emissive, active/inactive)
    applyStarMadeLodMaterialState(object, entry.blockDefinition, entry.block.active !== false);
    // Position and orient in scene
    const target = new Group();
    target.name = `lod:${entry.blockDefinition.name}:${entry.modelReference.name}`;
    target.position.set(entry.position[0], entry.position[1], entry.position[2]);
    target.quaternion.copy(getStarMadeLodOrientationQuaternion(entry.block.orientation, entry.blockDefinition.blockStyle));
    target.add(object);
    if (options.surfaceLight) {
        // Sample in the volume's axes. The host can translate the rendered scene
        // afterwards without moving its lighting relative to the model.
        target.updateMatrixWorld(true);
        const normalMatrix = new Matrix3(), point = new Vector3(), normal = new Vector3();
        const shift = new Vector3(...gridPosition).sub(target.position);
        const sample = options.surfaceLight;
        object.traverse(child => {
            if (!(child instanceof Mesh))
                return;
            const positions = child.geometry.getAttribute("position"), normals = child.geometry.getAttribute("normal");
            if (!positions || !normals)
                return;
            const geometry = child.geometry.clone();
            const colors = new Float32Array(positions.count * 3);
            const byVertex = new Map();
            normalMatrix.getNormalMatrix(child.matrixWorld);
            for (let i = 0; i < positions.count; i++) {
                point.fromBufferAttribute(positions, i);
                normal.fromBufferAttribute(normals, i);
                // Ogre meshes repeat positions at triangle and UV seams. A different
                // normal still needs its own visibility and lighting evaluation.
                const key = `${point.x},${point.y},${point.z},${normal.x},${normal.y},${normal.z}`;
                let rgb = byVertex.get(key);
                if (!rgb) {
                    point.applyMatrix4(child.matrixWorld).add(shift);
                    normal.applyNormalMatrix(normalMatrix);
                    rgb = sample(point.toArray(), normal.toArray(), gridPosition);
                    byVertex.set(key, rgb);
                }
                colors.set(rgb, i * 3);
            }
            geometry.setAttribute("starMadeLodSurfaceLight", new BufferAttribute(colors, 3));
            child.geometry = geometry;
            for (const material of collectStarMadeLodShaderMaterials(child)) {
                const useSurface = material.uniforms.starMadeLodUseSurfaceLight;
                if (useSurface)
                    useSurface.value = true;
            }
        });
    }
    return target;
}
/**
 * Instantiates all LOD blocks into the provided parent Object3Ds.
 * Skips entries whose prototype is not in the map.
 * Returns aggregate stats.
 */
export function addStarMadeLodInstances(entries, prototypes, options, getParent) {
    let instanceCount = 0;
    let meshCount = 0;
    let vertexCount = 0;
    let triangleCount = 0;
    let texturedMaterials = 0;
    let fallbackMaterials = 0;
    let emissiveMaterials = 0;
    let normalMappedMaterials = 0;
    let spriteStyleInstances = 0;
    for (const entry of entries) {
        const prototype = prototypes.get(entry.modelReference.name);
        if (!prototype) {
            continue;
        }
        const object = createStarMadeLodInstance(prototype, entry, options);
        const stats = collectStarMadeLodInstanceStats(object);
        meshCount += stats.meshCount;
        vertexCount += stats.vertexCount;
        triangleCount += stats.triangleCount;
        texturedMaterials += stats.texturedMaterials;
        fallbackMaterials += stats.fallbackMaterials;
        emissiveMaterials += stats.emissiveMaterials;
        normalMappedMaterials += stats.normalMappedMaterials;
        if (entry.blockDefinition.blockStyle === 3) {
            spriteStyleInstances++;
        }
        instanceCount++;
        getParent(entry).add(object);
    }
    return {
        instanceCount,
        meshCount,
        vertexCount,
        triangleCount,
        texturedMaterials,
        fallbackMaterials,
        emissiveMaterials,
        normalMappedMaterials,
        spriteStyleInstances
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────────────────────────────────
function cloneStarMadeLodObject(source) {
    const clone = source.clone(true);
    clone.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh) {
            return;
        }
        const mat = candidate.material;
        candidate.material = Array.isArray(mat)
            ? mat.map(cloneLodMaterial)
            : mat === undefined ? undefined : cloneLodMaterial(mat);
    });
    return clone;
}
/**
 * Copies per-draw lighting hooks with each independently owned material.
 * @param source - Prototype material, never mutated by an instance.
 * @returns A clone whose camera updates use the clone as their receiver.
 */
function cloneLodMaterial(source) {
    const material = source;
    const clone = material.clone();
    clone.onBeforeRender = material.onBeforeRender;
    if (clone instanceof ShaderMaterial) {
        // Three.js slices uniform arrays but shares their nested objects. Lighting
        // updates must not mutate the prototype or another instance's light samples.
        for (const name of ["starMadeLightSources", "lightVec", "lightDiffuse"]) {
            const uniform = clone.uniforms[name];
            if (uniform)
                uniform.value = cloneLodLightValue(uniform.value);
        }
    }
    return clone;
}
/**
 * Detaches nested light records and vector arrays, without duplicating textures.
 * @param value - A compatibility light record, vector, array, or scalar.
 * @returns An independent lighting value; scalar values are retained unchanged.
 */
function cloneLodLightValue(value) {
    if (value instanceof Vector3 || value instanceof Vector4)
        return value.clone();
    if (Array.isArray(value))
        return value.map(cloneLodLightValue);
    if (value !== null && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneLodLightValue(item)]));
    }
    return value;
}
function convertLodObjectMaterials(root, sun) {
    root.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh) {
            return;
        }
        const mats = Array.isArray(candidate.material) ? candidate.material : [candidate.material];
        const converted = mats.map((entry) => {
            if (entry instanceof ShaderMaterial) {
                return entry; // already converted
            }
            const mapped = entry;
            const mainTexture = resolveUploadableTexture(mapped.map);
            const emissiveTexture = resolveUploadableTexture(mapped.emissiveMap);
            const normalTexture = resolveUploadableTexture(mapped.normalMap);
            configureStarMadeLodTexture(mainTexture);
            configureStarMadeLodTexture(emissiveTexture);
            configureStarMadeLodTexture(normalTexture);
            const hasEmissiveTexture = emissiveTexture !== null;
            const hasNormalTexture = normalTexture !== null;
            const shader = createStarMadeLodShaderMaterial({
                mainTexture,
                emissiveTexture,
                normalTexture,
                emissiveOn: hasEmissiveTexture,
                alphaTest: mapped.alphaTest,
                blended: false,
                sun
            });
            shader.name = `StarMadeLodShaderMaterial:${entry.name ?? "unnamed"}`;
            shader.transparent = false;
            shader.depthWrite = true;
            shader.side = FrontSide;
            shader.userData.hasEmissiveTexture = hasEmissiveTexture;
            shader.userData.hasNormalTexture = hasNormalTexture;
            shader.userData.sourceMaterialName = entry.name;
            shader.userData.usesFallbackMainTexture = mainTexture === null;
            return shader;
        });
        candidate.material = Array.isArray(candidate.material) ? converted : converted[0];
    });
    // Ensure tangent/color attributes after material conversion
    root.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh || !candidate.geometry) {
            return;
        }
        ensureLodTangentColorAttribute(candidate.geometry);
    });
}
function applyStarMadeLodMaterialState(root, _blockDefinition, _active) {
    root.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh) {
            return;
        }
        const mats = Array.isArray(candidate.material) ? candidate.material : [candidate.material];
        for (const mat of mats) {
            // convertLodObjectMaterials guarantees ShaderMaterial on each mesh.
            const shader = mat;
            if (shader.uniforms.emissiveOn) {
                shader.uniforms.emissiveOn.value = shader.userData.hasEmissiveTexture === true;
            }
            shader.transparent = false;
            shader.depthWrite = true;
            shader.side = FrontSide;
            shader.needsUpdate = true;
        }
        candidate.renderOrder = 0;
    });
}
function prepareStarMadeLodObject(root) {
    replaceStaticSkinnedMeshes(root);
    return root;
}
function replaceStaticSkinnedMeshes(root) {
    const replacements = [];
    root.traverse((object) => {
        const candidate = object;
        const hasSkinAttrs = candidate.geometry?.getAttribute("skinIndex") !== undefined &&
            candidate.geometry?.getAttribute("skinWeight") !== undefined;
        if (!candidate.isMesh || !candidate.isSkinnedMesh || hasSkinAttrs || !candidate.parent) {
            return;
        }
        const src = candidate;
        const replacement = new Mesh(src.geometry, src.material);
        replacement.name = src.name;
        replacement.position.copy(src.position);
        replacement.quaternion.copy(src.quaternion);
        replacement.scale.copy(src.scale);
        replacement.visible = src.visible;
        replacement.castShadow = src.castShadow;
        replacement.receiveShadow = src.receiveShadow;
        replacement.renderOrder = src.renderOrder;
        replacement.userData = { ...src.userData };
        replacements.push({ parent: candidate.parent, source: candidate, replacement });
    });
    for (const { parent, source, replacement } of replacements) {
        const idx = parent.children.indexOf(source);
        parent.remove(source);
        if (idx >= 0) {
            parent.children.splice(idx, 0, replacement);
            replacement.parent = parent;
        }
        else {
            parent.add(replacement);
        }
    }
}
function ensureLodTangentColorAttribute(geometry) {
    const position = geometry.getAttribute("position");
    if (!position) {
        return;
    }
    if (!geometry.getAttribute("color")) {
        const count = position.count;
        const colors = new Float32Array(count * 3).fill(1);
        geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    }
    if (!geometry.getAttribute("tangent")) {
        const count = position.count;
        const tangents = new Float32Array(count * 4);
        for (let i = 0; i < count; i++) {
            tangents[i * 4] = 1;
            tangents[i * 4 + 3] = 1;
        }
        geometry.setAttribute("tangent", new BufferAttribute(tangents, 4));
    }
}
function resolveUploadableTexture(texture) {
    if (!texture) {
        return null;
    }
    const img = texture.image;
    if (!img) {
        return null;
    }
    if (img.data !== undefined) {
        return texture;
    }
    if (typeof img.width === "number" && typeof img.height === "number") {
        return img.width > 0 && img.height > 0 && img.complete !== false ? texture : null;
    }
    return null;
}
function configureStarMadeLodTexture(texture) {
    if (!texture) {
        return;
    }
    texture.colorSpace = "";
    texture.needsUpdate = true;
}
async function waitForStarMadeLodTextures(root) {
    const textures = new Set();
    root.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh) {
            return;
        }
        const mats = Array.isArray(candidate.material) ? candidate.material : [candidate.material];
        for (const mat of mats) {
            const m = mat;
            if (m.map) {
                textures.add(m.map);
            }
            if (m.emissiveMap) {
                textures.add(m.emissiveMap);
            }
            if (m.normalMap) {
                textures.add(m.normalMap);
            }
        }
    });
    await Promise.all([...textures].map(waitForTextureImage));
}
function waitForTextureImage(texture) {
    const img = texture.image;
    if (img && (img.data !== undefined || (typeof img.width === "number" && img.width > 0 && img.complete !== false))) {
        return Promise.resolve();
    }
    return new Promise((resolve) => {
        const start = performance.now();
        const check = () => {
            const i = texture.image;
            if (performance.now() - start > 10000 ||
                (i && (i.data !== undefined || (typeof i.width === "number" && i.width > 0 && i.complete !== false)))) {
                resolve();
                return;
            }
            setTimeout(check, 16);
        };
        check();
    });
}
function collectStarMadeLodInstanceStats(root) {
    let meshCount = 0;
    let vertexCount = 0;
    let triangleCount = 0;
    let texturedMaterials = 0;
    let fallbackMaterials = 0;
    let emissiveMaterials = 0;
    let normalMappedMaterials = 0;
    root.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh || !candidate.geometry) {
            return;
        }
        const position = candidate.geometry.getAttribute("position");
        const index = candidate.geometry.getIndex();
        meshCount++;
        vertexCount += position?.count ?? 0;
        triangleCount += Math.floor((index?.count ?? position?.count ?? 0) / 3);
        const mats = Array.isArray(candidate.material) ? candidate.material : [candidate.material];
        for (const mat of mats) {
            // convertLodObjectMaterials guarantees ShaderMaterial on each mesh.
            const shader = mat;
            if (shader.userData.usesFallbackMainTexture) {
                fallbackMaterials++;
            }
            else {
                texturedMaterials++;
            }
            if (shader.userData.hasEmissiveTexture) {
                emissiveMaterials++;
            }
            if (shader.userData.hasNormalTexture) {
                normalMappedMaterials++;
            }
        }
    });
    return { meshCount, vertexCount, triangleCount, texturedMaterials, fallbackMaterials, emissiveMaterials, normalMappedMaterials };
}
//# sourceMappingURL=lodInstancing.js.map