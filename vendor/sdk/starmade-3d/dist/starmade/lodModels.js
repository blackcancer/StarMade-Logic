import { OgreMaxLoader } from "../vendor/OgreMaxLoader.js";
export { OgreMaxLoader };
export function parseStarMadeLodModelDefinitions(xml) {
    // Commented experiments in mainConfig.xml are not live model declarations.
    const declarations = xml.replace(/<!--[\s\S]*?-->/g, "");
    const lodMatch = /<LOD\b[^>]*>([\s\S]*?)<\/LOD>/i.exec(declarations);
    if (!lodMatch) {
        return [];
    }
    const definitions = [];
    const entryPattern = /<([A-Za-z_][\w:.-]*)\b([^/>]*\bfilename\s*=\s*"([^"]+)"[^/>]*\brelpath\s*=\s*"([^"]+)"[^/>]*)\/>/g;
    for (const match of lodMatch[1].matchAll(entryPattern)) {
        definitions.push({
            name: match[1],
            filename: match[3],
            relpath: normalizeLodRelpath(match[4])
        });
    }
    return definitions;
}
export function createStarMadeLodModelRegistry(definitions) {
    return new Map(definitions.map((definition) => [definition.name, definition]));
}
export function resolveStarMadeLodModelReference(modelName, registry, baseUrl = "/starmade-assets/models/lod") {
    const definition = registry.get(modelName);
    if (!definition) {
        return null;
    }
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
    const modelBaseUrl = `${normalizedBaseUrl}/${definition.relpath}`;
    return {
        ...definition,
        sceneUrl: `${modelBaseUrl}/${definition.filename}.scene`,
        texturePath: `${modelBaseUrl}/`
    };
}
export async function loadStarMadeLodModel(modelReference, options = {}) {
    const loader = new OgreMaxLoader(options.manager);
    loader.texturePath = modelReference.texturePath;
    return loader.load(modelReference.sceneUrl);
}
function normalizeLodRelpath(value) {
    return value.replace(/^\/+|\/+$/g, "");
}
//# sourceMappingURL=lodModels.js.map