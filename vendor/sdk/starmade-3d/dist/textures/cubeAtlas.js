import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, TextureLoader } from "three";
import { ClampToEdgeWrapping } from "three";
import { createStarMadeCubeAtlasLayout } from "../starmade/atlas.js";
export async function loadStarMadeCubeTexturePack(options) {
    const tileSize = options.tileSize ?? 64;
    const pack = options.pack ?? "Default";
    const loader = options.textureLoader ?? new TextureLoader();
    const layout = createStarMadeCubeAtlasLayout(tileSize);
    const layerEntries = layout.layers.filter((layer) => options.includeCustom !== false || layer.layer !== 7);
    const layers = new Map();
    const loadColors = () => Promise.all(layerEntries.map(async (layer) => {
        const texture = await loadTexture(loader, cubeTextureLayerUrl(options, pack, tileSize, layer.name, layer.layer));
        configureStarMadeTexture(texture, options);
        layers.set(layer.layer, texture);
    }));
    async function loadNormals() {
        if (!options.includeNormals)
            return undefined;
        const loadedNormals = new Map();
        await Promise.all(layerEntries.map(async (layer) => {
            const texture = await loadOptionalTexture(loader, cubeTextureLayerUrl(options, pack, tileSize, `${layer.name}_NRM`, layer.layer));
            if (texture) {
                configureStarMadeTexture(texture, options);
                loadedNormals.set(layer.layer, texture);
            }
        }));
        return loadedNormals;
    }
    async function loadOverlay() {
        if (options.includeOverlay === false)
            return undefined;
        const overlay = await loadTexture(loader, cubeTextureUrl(options.baseUrl, pack, tileSize, layout.overlayName));
        configureStarMadeTexture(overlay, options);
        return overlay;
    }
    if (options.parallel) {
        const [, normalLayers, overlay] = await Promise.all([loadColors(), loadNormals(), loadOverlay()]);
        return { layout, layers, normalLayers, overlay };
    }
    await loadColors();
    const normalLayers = await loadNormals();
    const overlay = await loadOverlay();
    return { layout, layers, normalLayers, overlay };
}
export function cubeTextureUrl(baseUrl, pack, tileSize, name) {
    const cleanBase = baseUrl.replace(/\/+$/g, "");
    return `${cleanBase}/${encodeURIComponent(pack)}/${tileSize}/${name}.png`;
}
export function customCubeTextureUrl(baseUrl, tileSize, name) {
    const cleanBase = baseUrl.replace(/\/+$/g, "");
    return `${cleanBase}/${tileSize}/${name}.png`;
}
function cubeTextureLayerUrl(options, pack, tileSize, name, layer) {
    if (layer === 7 && options.customBaseUrl) {
        return customCubeTextureUrl(options.customBaseUrl, tileSize, name);
    }
    return cubeTextureUrl(options.baseUrl, pack, tileSize, name);
}
function configureStarMadeTexture(texture, options) {
    texture.colorSpace = NoColorSpace;
    texture.flipY = false;
    texture.wrapS = options.wrapS ?? ClampToEdgeWrapping;
    texture.wrapT = options.wrapT ?? ClampToEdgeWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.needsUpdate = true;
}
function loadTexture(loader, url) {
    return new Promise((resolve, reject) => {
        loader.load(url, resolve, undefined, reject);
    });
}
function loadOptionalTexture(loader, url) {
    return new Promise((resolve) => {
        loader.load(url, resolve, undefined, () => resolve(undefined));
    });
}
//# sourceMappingURL=cubeAtlas.js.map