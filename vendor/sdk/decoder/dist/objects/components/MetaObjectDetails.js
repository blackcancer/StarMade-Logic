import { TagType } from '../../core/TagType.js';
/** Upper bound for non-logbook strings copied into a projection. */
const MAX_STRING = 4096;
/** Logbook.MAX_LENGTH in StarMade-Open, measured in UTF-16 code units. */
const MAX_LOGBOOK_TEXT = 1024;
/** Native item type IDs and their stable categories. */
const FAMILIES = Object.freeze({
    [-9]: 'blueprint', [-10]: 'recipe', [-11]: 'logbook', [-12]: 'helmet',
    [-13]: 'build-prohibiter', [-14]: 'flashlight', [-15]: 'virtual-blueprint',
    [-16]: 'block-storage', [-32]: 'weapon',
});
/** Positional Tags produced by the nine native Weapon.getBytesTag methods. */
const WEAPONS = Object.freeze({
    1: [['damage', 'int'], ['projectileSpeed', 'float'], ['reloadMs', 'int'], ['colorRgba', 'color']],
    2: [['healingPower', 'int'], ['projectileSpeed', 'float'], ['reloadMs', 'int'], ['colorRgba', 'color']],
    3: [['supplyPower', 'int'], ['projectileSpeed', 'float'], ['reloadMs', 'int'], ['colorRgba', 'color']],
    4: [['marking', 'string'], ['markerName', 'string'], ['markerLocation', 'long']],
    5: [['damage', 'int'], ['projectileSpeed', 'float'], ['reloadMs', 'int'], ['colorRgba', 'color'], ['radius', 'float'], ['range', 'float']],
    6: [['damage', 'int'], ['projectileSpeed', 'float'], ['reloadMs', 'float'], ['colorRgba', 'color'], ['range', 'float']],
    7: [['reloadMs', 'float'], ['colorRgba', 'color'], ['range', 'float']],
    8: [['damage', 'int'], ['reloadMs', 'float'], ['colorRgba', 'color'], ['range', 'float']],
    9: [['marking', 'string'], ['markerName', 'string'], ['markerLocation', 'long'], ['chargePerSecond', 'float']],
});
/** Projects a special inventory item without changing its stored Tag or bytes. */
export function describeMetaObject(item) {
    if (item.type >= 0 || item.type === -32768)
        return null;
    const meta = item.meta;
    const category = FAMILIES[item.type] ?? 'unknown';
    const subtype = meta?.subId ?? null;
    const iconIndex = category === 'unknown' ? null : category === 'weapon'
        ? subtype !== null && subtype >= 1 && subtype <= 9 ? 31 + subtype : null : -item.type;
    const base = { category, typeId: item.type, subtype, instanceId: meta?.id ?? null,
        iconIndex, properties: {}, invalidFields: [] };
    if (!meta?.payload)
        return { ...base, status: 'absent' };
    if (category === 'unknown' || (category === 'weapon' && !Object.hasOwn(WEAPONS, subtype))) {
        return { ...base, status: 'unknown' };
    }
    const payload = meta.payload;
    if (category === 'recipe' && payload.type === TagType.STRUCT &&
        payload.name !== 'v0' && payload.name !== 'v1' && payload.name !== 'v2') {
        return { ...base, status: 'unknown' };
    }
    const properties = {};
    const invalidFields = [];
    const read = (tag, [field, kind], limit = MAX_STRING) => {
        const value = readValue(tag, kind, limit);
        if (value === undefined)
            invalidFields.push(field);
        else
            properties[field] = value;
    };
    if (category === 'helmet')
        read(payload, ['model', 'byte']);
    else if (category === 'logbook')
        read(payload, ['text', 'string'], MAX_LOGBOOK_TEXT);
    else if (category === 'recipe') {
        if (payload.type !== TagType.STRUCT)
            invalidFields.push('$root');
        else
            readRecipe(payload, properties, invalidFields, read);
    }
    else {
        const fields = category === 'weapon' ? WEAPONS[subtype] :
            category === 'flashlight' ? [['colorRgba', 'color'], ['active', 'active']] :
                category === 'build-prohibiter' ? [['radius', 'float'], ['active', 'active']] :
                    category === 'blueprint' ? [['blueprintGoalBytes', 'bytes'], ['blueprintProgressBytes', 'bytes'], ['blueprintName', 'string']] :
                        category === 'virtual-blueprint' ? [['blueprintUid', 'string'], ['blueprintName', 'string']] :
                            [['storageBytes', 'bytes']];
        if (payload.type !== TagType.STRUCT)
            invalidFields.push('$root');
        else {
            const children = payload.getStruct().filter(tag => tag.type !== TagType.FINISH);
            fields.forEach((field, index) => read(children[index], field));
        }
    }
    return { ...base, status: invalidFields.length ? 'invalid' : 'ready',
        properties: properties, invalidFields };
}
/** Reads one primitive without coercion, clipping or interpreting encoded positions. */
function readValue(tag, kind, maxString) {
    if (!tag)
        return undefined;
    if (kind === 'int')
        return tag.type === TagType.INT ? tag.getInt() : undefined;
    if (kind === 'byte')
        return tag.type === TagType.BYTE ? tag.getByte() : undefined;
    if (kind === 'active')
        return tag.type === TagType.BYTE ? tag.getByte() !== 0 : undefined;
    if (kind === 'long')
        return tag.type === TagType.LONG ? tag.getLong().toString() : undefined;
    if (kind === 'integer64')
        return tag.type === TagType.LONG ? tag.getLong().toString()
            : tag.type === TagType.INT ? String(tag.getInt()) : undefined;
    if (kind === 'bytes')
        return tag.type === TagType.BYTE_ARRAY ? tag.getByteArray().length : undefined;
    if (kind === 'string')
        return tag.type === TagType.STRING && tag.getString().length <= maxString
            ? tag.getString() : undefined;
    if (kind === 'float')
        return tag.type === TagType.FLOAT && Number.isFinite(tag.getFloat())
            ? tag.getFloat() : undefined;
    if (tag.type !== TagType.VECTOR4f)
        return undefined;
    const { x, y, z, w } = tag.getVector4f();
    return [x, y, z, w].every(Number.isFinite) ? [x, y, z, w] : undefined;
}
/** Summarizes versioned recipes while leaving their nested product Tags opaque. */
function readRecipe(payload, properties, invalidFields, read) {
    properties.recipeVersion = payload.name;
    const children = payload.getStruct().filter(tag => tag.type !== TagType.FINISH);
    if (children[0]?.type !== TagType.STRUCT)
        invalidFields.push('recipeProductCount');
    else
        properties.recipeProductCount = children[0].getStruct().filter(tag => tag.type !== TagType.FINISH).length;
    read(children[1], ['producedGoods', 'integer64']);
    if (payload.name !== 'v0')
        read(children[2], ['fixedPrice', 'long']);
    if (payload.name === 'v2')
        read(children[3], ['maxLevel', 'byte']);
}
