import { Box3, BasicDepthPacking, ClampToEdgeWrapping, Color, DoubleSide, FloatType, Matrix4, MeshDepthMaterial, NearestFilter, NoColorSpace, OrthographicCamera, PerspectiveCamera, RedFormat, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLArrayRenderTarget, WebGLRenderTarget } from "three";
import { applyStarMadeShadowParamsToCubeShaderMaterial, applyStarMadeShadowParamsToLodObject3D, createStarMadeCubeShadowDepthMaterial, createStarMadeLodShadowDepthMaterial } from "./cubeShaderMaterial.js";
// ─────────────────────────────────────────────────────────────────────────────
// Implementation
// ─────────────────────────────────────────────────────────────────────────────
const STARMADE_DEFAULT_SUN_DIRECTION = new Vector3(450, 900, 0).normalize();
const STARMADE_DEFAULT_SHADOW_MAP_SIZE = 1024;
const STARMADE_DEFAULT_SHADOW_STRENGTH = 0.35;
const STARMADE_DEFAULT_SHADOW_BIAS = 0.00001;
const STARMADE_DEFAULT_FRUSTUM_PADDING = 4;
/**
 * Creates a single-source directional shadow pipeline aligned with StarMade-Open's
 * shadow rendering path (one orthographic depth pass, scalar shadowCoef() in shader).
 *
 * Usage:
 * ```ts
 * const shadow = createStarMadeDirectionalShadowPipeline({ sceneBounds, lightDirection: sunDir });
 * bindStarMadeDirectionalShadowRoot(shadow, segmentRoot);
 * shadow.applyToCubeMaterial(cubeMaterial);
 * shadow.applyToLodObject3D(segmentRoot);
 * // in render loop:
 * shadow.render(renderer);
 * renderer.render(scene, camera);
 * ```
 */
export function createStarMadeDirectionalShadowPipeline(options) {
    const lightDirection = options.lightDirection?.clone().normalize() ?? STARMADE_DEFAULT_SUN_DIRECTION.clone();
    const mapSize = options.mapSize ?? STARMADE_DEFAULT_SHADOW_MAP_SIZE;
    const strength = options.strength ?? STARMADE_DEFAULT_SHADOW_STRENGTH;
    const bias = options.bias ?? STARMADE_DEFAULT_SHADOW_BIAS;
    const padding = options.frustumPadding ?? STARMADE_DEFAULT_FRUSTUM_PADDING;
    const splitCount = Math.max(1, Math.min(3, options.splitCount ?? 1));
    const splitLambda = options.splitLambda ?? 0.5;
    const cNear = options.cameraNearForSplits ?? options.viewCamera?.near ?? 0.1;
    const cFar = options.cameraFarForSplits ?? options.viewCamera?.far ?? 600;
    const viewProjection = options.viewCamera?.projectionMatrix ?? new PerspectiveCamera(50, 1, cNear, cFar).projectionMatrix;
    const center = options.sceneBounds.getCenter(new Vector3());
    const size = options.sceneBounds.getSize(new Vector3());
    const radius = size.length() * 0.5 + padding;
    // PSSM split distances: lambda blend of logarithmic and uniform schemes.
    const splitFarWorld = [];
    for (let i = 1; i <= splitCount; i++) {
        const uni = cNear + (cFar - cNear) * (i / splitCount);
        // Orthographic receivers can have near=0, where logarithmic splitting is undefined.
        const log = cNear > 0 ? cNear * Math.pow(cFar / cNear, i / splitCount) : uni;
        splitFarWorld.push(splitLambda * log + (1 - splitLambda) * uni);
    }
    // Fit all scene corners in light space, rather than a bounding sphere. A scene
    // bound is not a camera-frustum slice: do not crop it to splitFar/2, which drops
    // off-center casters. Cascade subdivision can improve resolution independently.
    function buildSplitCamera() {
        const cam = new OrthographicCamera(-radius, radius, radius, -radius, 0.1, radius * 5);
        cam.position.copy(center).addScaledVector(lightDirection, radius * 2.2);
        cam.lookAt(center);
        cam.updateMatrixWorld(true);
        const lightBounds = new Box3();
        for (const x of [options.sceneBounds.min.x, options.sceneBounds.max.x]) {
            for (const y of [options.sceneBounds.min.y, options.sceneBounds.max.y]) {
                for (const z of [options.sceneBounds.min.z, options.sceneBounds.max.z]) {
                    lightBounds.expandByPoint(new Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse));
                }
            }
        }
        cam.left = lightBounds.min.x - padding;
        cam.right = lightBounds.max.x + padding;
        cam.bottom = lightBounds.min.y - padding;
        cam.top = lightBounds.max.y + padding;
        cam.near = Math.max(0.01, -lightBounds.max.z - padding);
        cam.far = Math.max(cam.near + 0.01, -lightBounds.min.z + padding);
        cam.updateProjectionMatrix();
        return cam;
    }
    const splitCameras = [];
    const shadowMatrices = [];
    for (let i = 0; i < splitCount; i++) {
        const cam = buildSplitCamera();
        splitCameras.push(cam);
        shadowMatrices.push(buildShadowMatrix(cam));
    }
    const camera = splitCameras[0];
    // The shaders store raw normalized depth in red. RGBA8 truncates it to 256
    // levels, producing stripes/self-shadowing even with a perfectly flat receiver.
    // Require WebGL2 EXT_color_buffer_float; never silently fall back to RGBA8.
    // Nearest sampling compares actual depths rather than interpolated edge colors.
    // Render targets: plain 2D for 1 split, array for > 1 splits.
    function configureTexture(tex, name) {
        // r164 WebGLArrayRenderTarget ignores the fourth constructor argument.
        tex.type = FloatType;
        if (options.singleChannelDepth)
            tex.format = RedFormat;
        tex.name = name;
        tex.generateMipmaps = false;
        tex.minFilter = NearestFilter;
        tex.magFilter = NearestFilter;
        tex.wrapS = ClampToEdgeWrapping;
        tex.wrapT = ClampToEdgeWrapping;
        tex.colorSpace = NoColorSpace;
    }
    let arrayRenderTarget = null;
    let primaryRenderTarget;
    if (splitCount > 1) {
        arrayRenderTarget = new WebGLArrayRenderTarget(mapSize, mapSize, splitCount, { depthBuffer: true, type: FloatType });
        configureTexture(arrayRenderTarget.texture, "StarMadeDirectionalShadowMapArray");
        primaryRenderTarget = arrayRenderTarget;
    }
    else {
        primaryRenderTarget = new WebGLRenderTarget(mapSize, mapSize, { depthBuffer: true, type: FloatType });
        configureTexture(primaryRenderTarget.texture, "StarMadeDirectionalShadowMap");
    }
    const cubeDepthOpts = buildCubeDepthOptions(options.cubeTextureLayers);
    const depthMaterials = {
        cube: createStarMadeCubeShadowDepthMaterial(cubeDepthOpts),
        cubeAlpha: createStarMadeCubeShadowDepthMaterial({ ...cubeDepthOpts, alphaDiscard: true }),
        lod: createStarMadeLodShadowDepthMaterial({ lightPosition: lightDirection.clone() }),
        generic: createGenericShadowDepthMaterial()
    };
    const texelSize = new Vector2(1 / mapSize, 1 / mapSize);
    // Compare projected receiver depth with gl_FragCoord.z, never light-camera depth.
    // Preserve the public vector so materials already bound to it update each frame.
    const farDistances = new Vector4(0.9983, 0.9983, 0.9983, 1);
    function updateFarDistances() {
        if (splitCount === 1)
            return;
        const projection = options.viewCamera?.projectionMatrix ?? viewProjection;
        const depth = new Vector3();
        for (let i = 0; i < splitCount; i++) {
            depth.set(0, 0, -splitFarWorld[i]).applyMatrix4(projection);
            farDistances.setComponent(i, Math.min(1, Math.max(0, 0.5 * depth.z + 0.5)));
        }
        for (let i = splitCount; i < 3; i++) {
            farDistances.setComponent(i, farDistances.getComponent(splitCount - 1));
        }
    }
    updateFarDistances();
    const shadowParams = {
        maps: [primaryRenderTarget.texture],
        mapArray: splitCount > 1 ? arrayRenderTarget.texture : undefined,
        mapArrayMode: splitCount > 1 ? "splits" : undefined,
        matrices: shadowMatrices,
        strength,
        bias,
        texelSize,
        texSize: new Vector2(mapSize, 1 / mapSize),
        farDistances,
        splits: splitCount
    };
    let casterScenes = Array(splitCount).fill(null);
    let cachedMeshCount = 0;
    let cachedTriCount = 0;
    let boundRoots = [];
    let drawnRevision;
    let drawnRenderer;
    primaryRenderTarget.addEventListener("dispose", () => {
        drawnRevision = undefined;
        for (const material of Object.values(depthMaterials))
            material.dispose();
    });
    function ensureCasterScene(splitIdx) {
        if (!casterScenes[splitIdx]) {
            const scene = new Scene();
            for (const root of boundRoots)
                scene.add(buildCasterClone(root, depthMaterials));
            if (splitIdx === 0) {
                const stats = countCasterStats(scene);
                cachedMeshCount = stats.meshCount;
                cachedTriCount = stats.triangleCount;
            }
            casterScenes[splitIdx] = scene;
        }
        const scene = casterScenes[splitIdx];
        for (let i = 0; i < boundRoots.length; i++) {
            syncCasterWorldTransform(boundRoots[i], scene.children[i]);
        }
        return scene;
    }
    const pipeline = {
        get renderTarget() { return primaryRenderTarget; },
        get arrayRenderTarget() { return arrayRenderTarget; },
        get camera() { return camera; },
        get mapSize() { return mapSize; },
        get strength() { return strength; },
        get bias() { return bias; },
        get shadowParams() { return shadowParams; },
        get casterMeshCount() { return cachedMeshCount; },
        get casterTriangleCount() { return cachedTriCount; },
        async prepare(renderer) {
            if (boundRoots.length === 0)
                return;
            const previous = renderer.getRenderTarget();
            const face = renderer.getActiveCubeFace();
            const mip = renderer.getActiveMipmapLevel();
            const xrEnabled = renderer.xr.enabled;
            let compilation;
            try {
                renderer.xr.enabled = false;
                // All cascades use the same material types and target format. Compile
                // under the depth target, so the color-pass program key is not used.
                renderer.setRenderTarget(primaryRenderTarget);
                compilation = renderer.compileAsync(ensureCasterScene(0), camera);
            }
            finally {
                renderer.setRenderTarget(previous, face, mip);
                renderer.xr.enabled = xrEnabled;
            }
            await compilation;
        },
        render(renderer, revision) {
            updateFarDistances();
            if (boundRoots.length === 0) {
                return;
            }
            if (revision !== undefined && drawnRenderer === renderer && drawnRevision === revision)
                return;
            drawnRevision = undefined;
            const prev = renderer.getRenderTarget();
            const prevFace = renderer.getActiveCubeFace();
            const prevMip = renderer.getActiveMipmapLevel();
            const prevColor = renderer.getClearColor(new Color());
            const prevAlpha = renderer.getClearAlpha();
            const prevAutoClear = renderer.autoClear;
            const prevXr = renderer.xr.enabled;
            renderer.xr.enabled = false;
            renderer.autoClear = false;
            try {
                for (let i = 0; i < splitCount; i++) {
                    const scene = ensureCasterScene(i);
                    const cam = splitCameras[i];
                    if (arrayRenderTarget) {
                        renderer.setRenderTarget(arrayRenderTarget, i);
                    }
                    else {
                        renderer.setRenderTarget(primaryRenderTarget);
                    }
                    renderer.setClearColor(0xffffff, 1);
                    renderer.clear();
                    renderer.render(scene, cam);
                }
            }
            finally {
                renderer.setRenderTarget(prev, prevFace, prevMip);
                renderer.setClearColor(prevColor, prevAlpha);
                renderer.autoClear = prevAutoClear;
                renderer.xr.enabled = prevXr;
            }
            drawnRenderer = renderer;
            drawnRevision = revision;
        },
        applyToCubeMaterial(material) {
            applyStarMadeShadowParamsToCubeShaderMaterial(material, shadowParams);
        },
        applyToLodObject3D(root) {
            return applyStarMadeShadowParamsToLodObject3D(root, shadowParams);
        },
        _bindRoots(roots) {
            // Rebinding also explicitly invalidates topology/material snapshots.
            boundRoots = [...new Set(roots)];
            drawnRevision = undefined;
            casterScenes = Array(splitCount).fill(null);
            cachedMeshCount = 0;
            cachedTriCount = 0;
            if (boundRoots.length > 0)
                ensureCasterScene(0);
        }
    };
    return pipeline;
}
/**
 * Binds a world root Object3D to a directional shadow pipeline for rendering.
 * Must be called before the first pipeline.render() call.
 * Re-binding a different root triggers a caster scene rebuild.
 */
export function bindStarMadeDirectionalShadowRoot(pipeline, root) {
    bindStarMadeDirectionalShadowRoots(pipeline, [root]);
}
/**
 * Binds all caster roots without reparenting scene objects. Unlike repeated
 * single-root binding, this retains every group in the directional pass.
 * Rebind after changing child topology/materials; all descendant transforms are live.
 */
export function bindStarMadeDirectionalShadowRoots(pipeline, roots) {
    const p = pipeline;
    p._bindRoots?.(roots);
}
/**
 * Synchronizes the entire caster hierarchy without replacing its depth materials.
 * @param source - Live color-pass object, possibly below an external entity parent.
 * @param clone - Matching depth-pass snapshot; rebind when child topology changes.
 * @param worldRoot - Whether this node is detached from the source's parent.
 * @returns Nothing; local matrices and visibility are copied into the depth tree.
 * @remarks Local matrices are copied exactly (including caller-managed matrices).
 * Nested LOD transforms and activation visibility are not frozen at bind time.
 */
function syncCasterWorldTransform(source, clone, worldRoot = true) {
    source.updateWorldMatrix(worldRoot, false);
    clone.matrixAutoUpdate = false;
    clone.matrix.copy(worldRoot ? source.matrixWorld : source.matrix);
    clone.matrixWorldNeedsUpdate = true;
    clone.visible = source.visible;
    for (let i = 0; i < source.children.length; i++) {
        // A topology change must use the public bind API, not a partly rebuilt snapshot.
        const child = clone.children[i];
        if (child)
            syncCasterWorldTransform(source.children[i], child, false);
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function buildShadowMatrix(camera) {
    return new Matrix4()
        .set(0.5, 0.0, 0.0, 0.5, 0.0, 0.5, 0.0, 0.5, 0.0, 0.0, 0.5, 0.5, 0.0, 0.0, 0.0, 1.0)
        .multiply(camera.projectionMatrix)
        .multiply(camera.matrixWorldInverse);
}
function buildCubeDepthOptions(layers) {
    return {
        mainTexture0: layers?.get(0) ?? undefined,
        mainTexture1: layers?.get(1) ?? undefined,
        mainTexture2: layers?.get(2) ?? undefined,
        mainTexture3: layers?.get(3) ?? undefined,
        mainTexture7: layers?.get(7) ?? undefined
    };
}
function createGenericShadowDepthMaterial(name = "StarMadeGenericShadowDepthMaterial") {
    const material = new MeshDepthMaterial({
        name,
        depthPacking: BasicDepthPacking,
        side: DoubleSide,
        depthTest: true,
        depthWrite: true
    });
    // Use Three's vertex transforms and alpha tests with the increasing raw
    // depth format expected by StarMade's comparison shader.
    material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace("vec3( 1.0 - fragCoordZ ), opacity", "vec3( gl_FragCoord.z ), 1.0");
    };
    return material;
}
function buildCasterClone(root, materials) {
    const clone = root.clone(true);
    syncCasterWorldTransform(root, clone);
    clone.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh) {
            return;
        }
        const material = candidate.material;
        const sourceMaterials = Array.isArray(material) ? material : [material];
        const depthMaterials = sourceMaterials.map((source) => {
            if (source instanceof ShaderMaterial && source.name.startsWith("StarMadeCubeShaderMaterial")) {
                // The CPU sphere cannot describe a packed cube's shader displacement.
                candidate.frustumCulled = false;
                return source.transparent ? materials.cubeAlpha : materials.cube;
            }
            const isLod = source instanceof ShaderMaterial && source.name.startsWith("StarMadeLodShaderMaterial");
            if (isLod && source.alphaTest === 0)
                return materials.lod;
            if (!source || (source.alphaTest === 0 && source.visible))
                return materials.generic;
            const mapped = source;
            const depth = createGenericShadowDepthMaterial(materials.generic.name);
            depth.visible = source.visible;
            depth.alphaTest = source.alphaTest;
            depth.map = isLod ? source.uniforms.mainTex.value : mapped.map ?? null;
            depth.alphaMap = mapped.alphaMap ?? null;
            depth.opacity = source.opacity;
            return depth;
        });
        candidate.material = Array.isArray(material) ? depthMaterials : depthMaterials[0];
        // Casters share cached depth materials. Copy the live source frame before
        // each draw, not when the clone is constructed, so animated alpha masks and
        // different source-material clocks remain synchronized with the color pass.
        candidate.onBeforeRender = (_renderer, _scene, _camera, _geometry, depthMaterial, group) => {
            const source = sourceMaterials[group?.materialIndex ?? 0];
            if (depthMaterial instanceof ShaderMaterial && depthMaterial.uniforms.animationTime && source instanceof ShaderMaterial) {
                depthMaterial.uniforms.animationTime.value = source.uniforms.animationTime?.value ?? 0;
                // Native cube-3rd.vsh and shadowcube.vsh both apply shift * 32 and
                // lodThreshold. Cached depth materials must follow each color draw;
                // otherwise a translated chunk casts a shadow at its unshifted origin.
                const shift = source.uniforms.shift?.value;
                depthMaterial.uniforms.shift.value.set(shift?.x ?? 0, shift?.y ?? 0, shift?.z ?? 0);
                depthMaterial.uniforms.lodThreshold.value = source.uniforms.lodThreshold?.value ?? 128;
                depthMaterial.uniformsNeedUpdate = true;
            }
        };
    });
    return clone;
}
function countCasterStats(scene) {
    let meshCount = 0;
    let triangleCount = 0;
    scene.traverse((object) => {
        const candidate = object;
        if (!candidate.isMesh || !candidate.geometry) {
            return;
        }
        const position = candidate.geometry.getAttribute("position");
        const index = candidate.geometry.getIndex();
        meshCount++;
        triangleCount += (index?.count ?? position?.count ?? 0) / 3;
    });
    return { meshCount, triangleCount };
}
/**
 * Creates an experimental multi-source projected shadow pipeline.
 * This is not StarMade's voxel block-light propagation. It uses one orthographic
 * depth pass per source,
 * stored in a WebGLArrayRenderTarget, sampled via mapArrayMode "blockSources".
 */
export function createStarMadePointLightShadowPipeline(options) {
    const mapSize = options.mapSize ?? 1024;
    const strength = options.strength ?? 0.5;
    const bias = options.bias ?? 0.003;
    const frustumHalf = options.frustumHalfSize ?? 13;
    const cameraNear = options.cameraNear ?? 0.1;
    const cameraFar = options.cameraFar ?? 60;
    const sources = options.sources.slice(0, 3); // shader supports max 3
    const renderTarget = new WebGLArrayRenderTarget(mapSize, mapSize, Math.max(1, sources.length), { type: FloatType });
    renderTarget.depthBuffer = true;
    configurePointLightShadowTexture(renderTarget.texture, "StarMadePointLightShadowMapArray");
    const sourceEntries = sources.map((source, index) => {
        const camera = new OrthographicCamera(-frustumHalf, frustumHalf, frustumHalf, -frustumHalf, cameraNear, cameraFar);
        const direction = options.receiverCenter.clone().sub(source.position).normalize();
        camera.position.copy(source.position).addScaledVector(direction, -Math.abs(cameraFar * 0.4));
        camera.lookAt(options.receiverCenter);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld(true);
        const shadowMatrix = buildPointLightShadowMatrix(camera);
        const scene = new Scene();
        return { source, index, camera, shadowMatrix, scene };
    });
    const texelSize = new Vector2(1 / mapSize, 1 / mapSize);
    const cubeDepthOpts = buildPointLightCubeDepthOptions(options.cubeTextureLayers);
    const depthMaterials = {
        cube: createStarMadeCubeShadowDepthMaterial(cubeDepthOpts),
        cubeAlpha: createStarMadeCubeShadowDepthMaterial({ ...cubeDepthOpts, alphaDiscard: true }),
        lod: createStarMadeLodShadowDepthMaterial(),
        generic: createGenericShadowDepthMaterial("StarMadePointLightGenericShadowDepthMaterial")
    };
    function buildShadowParams(overrideStrength) {
        return {
            mapArray: renderTarget.texture,
            mapArrayMode: "blockSources",
            colors: sourceEntries.map((e) => e.source.color),
            matrices: sourceEntries.map((e) => e.shadowMatrix),
            strength: overrideStrength ?? strength,
            bias,
            texelSize,
            texSize: new Vector2(mapSize, 1 / mapSize),
            splits: sources.length
        };
    }
    let cachedShadowParams = buildShadowParams();
    let totalCasterMeshCount = 0;
    let totalCasterTriCount = 0;
    const liveCasters = [];
    const pipeline = {
        get renderTarget() { return renderTarget; },
        get mapSize() { return mapSize; },
        get strength() { return strength; },
        get bias() { return bias; },
        get sourceCount() { return sources.length; },
        get shadowParams() { return cachedShadowParams; },
        get casterMeshCount() { return totalCasterMeshCount; },
        get casterTriangleCount() { return totalCasterTriCount; },
        render(renderer) {
            const prev = renderer.getRenderTarget();
            const prevFace = renderer.getActiveCubeFace();
            const prevMip = renderer.getActiveMipmapLevel();
            const prevColor = renderer.getClearColor(new Color());
            const prevAlpha = renderer.getClearAlpha();
            const prevAutoClear = renderer.autoClear;
            const prevXr = renderer.xr.enabled;
            renderer.xr.enabled = false;
            renderer.autoClear = false;
            try {
                for (const caster of liveCasters) {
                    for (const clone of caster.clones)
                        syncCasterWorldTransform(caster.source, clone);
                }
                for (const entry of sourceEntries) {
                    renderer.setRenderTarget(renderTarget, entry.index);
                    renderer.setClearColor(0xffffff, 1);
                    renderer.clear();
                    renderer.render(entry.scene, entry.camera);
                }
            }
            finally {
                renderer.setRenderTarget(prev, prevFace, prevMip);
                renderer.setClearColor(prevColor, prevAlpha);
                renderer.autoClear = prevAutoClear;
                renderer.xr.enabled = prevXr;
            }
        },
        addCaster(root, _opts) {
            const stats = countCasterStats(root);
            totalCasterMeshCount += stats.meshCount;
            totalCasterTriCount += stats.triangleCount;
            // Auto-detects LOD, cube-alpha, cube and generic meshes from material names
            const clones = sourceEntries.map((entry) => {
                // Object3D.clone() does not copy per-draw callbacks. Build each source's
                // caster from the live object so its animation hook is retained.
                const clone = buildCasterClone(root, depthMaterials);
                entry.scene.add(clone);
                return clone;
            });
            liveCasters.push({ source: root, clones });
        },
        applyToCubeMaterial(material, overrideStrength) {
            if (overrideStrength !== undefined) {
                cachedShadowParams = buildShadowParams(overrideStrength);
            }
            applyStarMadeShadowParamsToCubeShaderMaterial(material, cachedShadowParams);
        },
        applyToLodObject3D(root, overrideStrength) {
            if (overrideStrength !== undefined) {
                cachedShadowParams = buildShadowParams(overrideStrength);
            }
            return applyStarMadeShadowParamsToLodObject3D(root, cachedShadowParams);
        }
    };
    return pipeline;
}
// helpers
function buildPointLightShadowMatrix(camera) {
    return new Matrix4()
        .set(0.5, 0.0, 0.0, 0.5, 0.0, 0.5, 0.0, 0.5, 0.0, 0.0, 0.5, 0.5, 0.0, 0.0, 0.0, 1.0)
        .multiply(camera.projectionMatrix)
        .multiply(camera.matrixWorldInverse);
}
function buildPointLightCubeDepthOptions(layers) {
    return {
        mainTexture0: layers?.get(0) ?? undefined,
        mainTexture1: layers?.get(1) ?? undefined,
        mainTexture2: layers?.get(2) ?? undefined,
        mainTexture3: layers?.get(3) ?? undefined,
        mainTexture7: layers?.get(7) ?? undefined
    };
}
function configurePointLightShadowTexture(texture, name) {
    // Three r164 array targets do not forward constructor texture options.
    texture.type = FloatType;
    texture.name = name;
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.wrapS = ClampToEdgeWrapping;
    texture.wrapT = ClampToEdgeWrapping;
    texture.generateMipmaps = false;
    texture.colorSpace = NoColorSpace;
}
//# sourceMappingURL=shadowPipeline.js.map