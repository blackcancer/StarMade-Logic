import { Catalog } from '../objects/Catalog.js';
/** Projects validated wire data without inventing system entries or treating permission flags as price. */
export function parseCatalog(root, options = {}) {
    const model = Catalog.fromTag(root, options), data = model.toJSON();
    return { ...data, totalCount: model.entries.length };
}
