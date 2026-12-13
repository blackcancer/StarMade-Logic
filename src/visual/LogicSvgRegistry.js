/**
 * @fileoverview
 * StarMade-Logic — smooth, state-independent SVG geometry registry (ES2023).
 *
 * Uses the user's 2026-09-23 redrawn pack without modifying paths or fitting
 * curves. Twenty-six source texture variants share sixteen master geometries.
 * A native state-resolved texture ID selects the source color, never a node
 * label or a guessed blue/ON versus orange/OFF convention.
 *
 * All drawing data is local. DOM output is built with createElementNS; no
 * innerHTML, external resource, font or raster image is required. Every SVG
 * instance has its own accessible label and no repeated title IDs.
 *
 * @example
 * const registry = new LogicSvgRegistry();
 * const icon = registry.resolveTexture(435, { size: 32 });
 * if (icon) container.append(createLogicSvgElement(icon));
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.3.0
 * @module LogicSvgRegistry
 */
'use strict';

import { LOGIC_SVG_MANIFEST } from '../../assets/icons/logic/manifest.js';

/**
 * @typedef {object} SvgShape
 * @property {string} tag SVG element local name.
 * @property {Record<string, string>} attributes Original drawing attributes.
 * @property {SvgShape[]} [children] Nested drawing elements.
 */
/**
 * @typedef {object} SvgGeometry
 * @property {Record<string, string>} attributes Original inherited attributes.
 * @property {SvgShape[]} elements Original drawing elements.
 */
/**
 * @typedef {object} SymbolRecord
 * @property {string} key Stable descriptive key, not a verified gameplay type.
 * @property {string} label Color-independent human-readable label.
 * @property {string} viewBox Master coordinate system.
 * @property {number[]} textureIds Source texture variants sharing the geometry.
 * @property {string} masterPath Relative master asset path.
 * @property {string} spriteId Sprite symbol identifier.
 * @property {SvgGeometry} geometry Original shape records.
 * @property {string} geometrySha256 Canonical geometry fingerprint.
 */
/**
 * @typedef {object} TextureRecord
 * @property {number} textureId Source texture ID, not a block ID.
 * @property {string} key Shared symbol key.
 * @property {string} palette Source state palette name.
 * @property {string} color Source SVG default color.
 * @property {string} sourceVariantPath Path to the untouched original SVG.
 */
/**
 * @typedef {object} IconOptions
 * @property {number} [size=32] Display size, an integer between 8 and 4096.
 * @property {string} [label] Accessible label supplied by the host application.
 */
/**
 * @typedef {object} BlockIconOptions
 * @property {number} [size=32] Display size.
 * @property {string} [label] Accessible label.
 * @property {number} [faceIndex=0] Face slot from the matching six-face adapter.
 * @property {number} [resolvedTextureId] Actual state-resolved native texture ID.
 */
/**
 * @typedef {object} LogicSvgDescriptor
 * @property {string} key Shared symbol identity.
 * @property {string} label Accessible label, independent from selection rules.
 * @property {number} size Requested display size.
 * @property {number|null} textureId Source texture ID, or null for a neutral symbol.
 * @property {string} palette Source palette, or 'inherited' for neutral output.
 * @property {string} color CSS color; neutral symbols use currentColor.
 * @property {string} viewBox Original coordinate system.
 * @property {SvgGeometry} geometry Unmodified geometry.
 * @property {string} geometrySha256 Unmodified geometry fingerprint.
 * @property {string} masterPath Relative file path for the neutral symbol.
 * @property {string|null} sourceVariantPath Unmodified colored source SVG.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
/** @type {WeakSet<object>} */
const issued = new WeakSet();

/**
 * Freeze an acyclic JSON-shaped record recursively.
 * @template T
 * @param {T} value Record owned by this module.
 * @returns {T} The same frozen record.
 */
function freeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
}

/**
 * Validate a source texture identifier without numeric coercion.
 * @param {unknown} value Candidate identifier.
 * @returns {asserts value is number}
 * @throws {TypeError} For negative, fractional, unsafe or nonnumeric IDs.
 */
function assertTextureId(value) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new TypeError('textureId must be a nonnegative safe integer');
  }
}

/**
 * Validate common output options.
 * @param {IconOptions} options Requested display options.
 * @returns {number} Validated size.
 * @throws {RangeError|TypeError} For an invalid size or label.
 */
function validateOptions({ size = 32, label }) {
  if (!Number.isInteger(size) || size < 8 || size > 4096) {
    throw new RangeError('size must be an integer from 8 through 4096');
  }
  if (label !== undefined && typeof label !== 'string') {
    throw new TypeError('label must be a string');
  }
  return size;
}

/**
 * Require an immutable descriptor issued by this module.
 * @param {LogicSvgDescriptor} icon Candidate descriptor.
 * @returns {void}
 * @throws {TypeError} For arbitrary SVG markup, forged descriptors or null values.
 */
function assertDescriptor(icon) {
  if (!icon || !issued.has(icon)) {
    throw new TypeError('Use a descriptor returned by LogicSvgRegistry');
  }
}

/** Read-only registry with explicit source-texture and neutral-symbol lookup. */
export class LogicSvgRegistry {
  /** @type {Map<string, SymbolRecord>} */
  #symbols;
  /** @type {Map<number, TextureRecord>} */
  #textures;

  /**
   * Create a local registry. No DOM access or network request is performed.
   * @remarks Registry records are cloned before freezing, leaving imported data alone.
   */
  constructor() {
    const snapshot = freeze(structuredClone(LOGIC_SVG_MANIFEST));
    this.#symbols = new Map(snapshot.symbols.map(item => [item.key, /** @type {SymbolRecord} */ (item)]));
    this.#textures = new Map(snapshot.textures.map(item => [item.textureId, item]));
  }

  /** @returns {readonly string[]} All sixteen descriptive symbol keys. */
  get keys() { return Object.freeze([...this.#symbols.keys()]); }

  /** @returns {number} Number of supported source texture variants. */
  get textureCount() { return this.#textures.size; }

  /**
   * Resolve a neutral, CSS-inheriting symbol without assigning any state.
   * @param {string} key Symbol key, never an arbitrary block label.
   * @param {IconOptions} [options={}] Display size and accessible label.
   * @returns {Readonly<LogicSvgDescriptor>|null} Null for an unknown key.
   * @throws {TypeError|RangeError} For malformed keys or options.
   */
  resolveSymbol(key, options = {}) {
    validateOptions(options);
    if (typeof key !== 'string') throw new TypeError('key must be a string');
    const symbol = this.#symbols.get(key);
    return symbol ? this.#descriptor(symbol, null, options) : null;
  }

  /**
   * Resolve an already state-resolved texture while sharing its family geometry.
   * @param {number} textureId Actual texture ID from the native asset adapter.
   * @param {IconOptions} [options={}] Display size and accessible label.
   * @returns {Readonly<LogicSvgDescriptor>|null} Null for a missing texture.
   * @throws {TypeError|RangeError} For malformed identifiers or options.
   * @remarks No automatic textureId + 1, ON/OFF color guess or label inference occurs.
   */
  resolveTexture(textureId, options = {}) {
    assertTextureId(textureId);
    validateOptions(options);
    const texture = this.#textures.get(textureId);
    if (!texture) return null;
    const symbol = this.#symbols.get(texture.key);
    if (!symbol) throw new Error('The packaged texture-to-symbol mapping is inconsistent');
    return this.#descriptor(symbol, texture, options);
  }

  /**
   * Resolve one face from native block metadata or an explicit state texture.
   * @param {{textureIds: readonly number[], type?: number, label?: string}|null} block
   * Native face descriptor; optional type and label do not affect selection.
   * @param {BlockIconOptions} [options={}] Native face/state selection and UI options.
   * @returns {Readonly<LogicSvgDescriptor>|null} Resolved icon, or null if unsupported.
   * @throws {TypeError|RangeError} For malformed six-face metadata or options.
   */
  resolveBlock(block, { faceIndex = 0, resolvedTextureId, ...options } = {}) {
    if (!Number.isInteger(faceIndex) || faceIndex < 0 || faceIndex > 5) {
      throw new RangeError('faceIndex must be an integer from 0 through 5');
    }
    if (resolvedTextureId !== undefined) return this.resolveTexture(resolvedTextureId, options);
    if (!block || !Array.isArray(block.textureIds) || block.textureIds.length !== 6) {
      throw new TypeError('Six native face texture IDs are required');
    }
    for (const id of block.textureIds) assertTextureId(id);
    return this.resolveTexture(block.textureIds[faceIndex], options);
  }

  /**
   * Issue a validated descriptor over shared immutable geometry.
   * @param {SymbolRecord} symbol Resolved master symbol.
   * @param {TextureRecord|null} texture Optional source state variant.
   * @param {IconOptions} options Validated display options.
   * @returns {Readonly<LogicSvgDescriptor>} Immutable descriptor.
   */
  #descriptor(symbol, texture, { size = 32, label } = {}) {
    const descriptor = freeze({
      key: symbol.key, label: label ?? symbol.label, size,
      textureId: texture?.textureId ?? null, palette: texture?.palette ?? 'inherited',
      color: texture?.color ?? 'currentColor', viewBox: symbol.viewBox,
      geometry: symbol.geometry, geometrySha256: symbol.geometrySha256,
      masterPath: symbol.masterPath, sourceVariantPath: texture?.sourceVariantPath ?? null,
    });
    issued.add(descriptor);
    return descriptor;
  }
}

/**
 * Create a detached, accessible SVG using the user's unmodified smooth geometry.
 * @param {Readonly<LogicSvgDescriptor>} icon Descriptor issued by this registry.
 * @param {{document?: Document, className?: string, decorative?: boolean}} [options={}]
 * @returns {SVGSVGElement} Detached SVG; no innerHTML or external <use> dependency.
 * @throws {TypeError} For an invalid descriptor, DOM or options.
 * @remarks No IDs are emitted, so repeated instances cannot duplicate title IDs.
 * Color is a presentation attribute, which a host CSS rule can override.
 */
export function createLogicSvgElement(icon, {
  document: doc = globalThis.document, className = 'sml-logic-symbol', decorative = false,
} = {}) {
  assertDescriptor(icon);
  if (!doc || typeof doc.createElementNS !== 'function') throw new TypeError('A DOM document is required');
  if (typeof className !== 'string' || typeof decorative !== 'boolean') throw new TypeError('Invalid SVG options');
  const svg = doc.createElementNS(SVG_NS, 'svg');
  const attributes = {
    ...icon.geometry.attributes, viewBox: icon.viewBox,
    width: String(icon.size), height: String(icon.size), color: icon.color,
    class: className, focusable: 'false', 'data-symbol': icon.key, 'data-palette': icon.palette,
  };
  for (const [name, value] of Object.entries(attributes)) svg.setAttribute(name, value);
  if (decorative) svg.setAttribute('aria-hidden', 'true');
  else { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', icon.label); }
  if (icon.textureId !== null) svg.setAttribute('data-texture-id', String(icon.textureId));
  for (const record of icon.geometry.elements) svg.append(buildShape(doc, record));
  return svg;
}

/**
 * Construct a trusted shape record with original attributes.
 * @param {Document} doc Host DOM document.
 * @param {SvgShape} record Validated packaged geometry.
 * @returns {Element} Detached SVG drawing element.
 */
function buildShape(doc, record) {
  const element = doc.createElementNS(SVG_NS, record.tag);
  for (const [name, value] of Object.entries(record.attributes)) element.setAttribute(name, value);
  for (const child of record.children ?? []) element.append(buildShape(doc, child));
  return element;
}

/**
 * Escape a value for a quoted XML attribute or text node.
 * @param {string} value Plain text.
 * @returns {string} XML-safe text, including escaped markup and quote characters.
 */
function escapeXml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&apos;')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '\uFFFD')
    .replace(/[\uD800-\uDFFF]/gu, '\uFFFD');
}

/**
 * Serialize trusted SVG attributes.
 * @param {Record<string, string>} attributes XML attributes.
 * @returns {string} Escaped attribute string.
 */
function attributeText(attributes) {
  return Object.entries(attributes).map(([key, value]) => `${key}="${escapeXml(value)}"`).join(' ');
}

/**
 * Serialize a trusted drawing element recursively.
 * @param {SvgShape} shape Original geometry record.
 * @returns {string} Self-contained XML drawing element.
 */
function shapeText(shape) {
  return `<${shape.tag} ${attributeText(shape.attributes)}>`
    + (shape.children ?? []).map(shapeText).join('') + `</${shape.tag}>`;
}

/**
 * Export a standalone vector SVG for plans without external file references.
 * @param {Readonly<LogicSvgDescriptor>} icon Descriptor issued by this registry.
 * @returns {string} Complete SVG XML, ready for an image/svg+xml Blob or file.
 * @throws {TypeError} For a forged or missing descriptor.
 * @remarks Raster images, CSS filters and pixel-run rectangles are never generated.
 */
export function serializeLogicSvg(icon) {
  assertDescriptor(icon);
  const attributes = {
    xmlns: SVG_NS, viewBox: icon.viewBox, width: String(icon.size), height: String(icon.size),
    ...icon.geometry.attributes, color: icon.color, role: 'img', 'aria-label': icon.label,
  };
  return `<svg ${attributeText(attributes)}><title>${escapeXml(icon.label)}</title>`
    + icon.geometry.elements.map(shapeText).join('') + '</svg>\n';
}
