/**
 * @fileoverview
 * Native inventory thumbnails for StarMade-Logic's construction palette.
 *
 * Uses BlockConfig's `icon` attribute, NOT a face texture ID or a schematic SVG.
 * Source: SingleInventorySlotIcon.draw(), rawIcon / 256 and rawIcon % 256;
 * InventorySlotOverlayElement selects build-icons-NN-16x16-gui- sprites.
 * Assets remain in the selected installation. No native bitmap is bundled.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.7
 * @module BuildIcons
 */
'use strict';

/** @typedef {{layer:number,url:string,width:number,height:number}} BuildIconSheet */
/** @typedef {{id:number,name:string,iconIndex?:number|null,blockStyle?:number,lodShape?:string,lodShapeActive?:string,logicBlock?:boolean,lightSource?:boolean,door?:boolean,canActivate?:boolean,placable?:boolean,typeName?:string}} BuildPaletteEntry */

/**
 * Resolve the native 16-by-16 sprite cell in top-left image coordinates.
 * @param {number} iconIndex Native inventory index, not block type or face tile.
 * @param {number} width Full PNG width.
 * @param {number} height Full PNG height.
 * @returns {Readonly<{layer:number,index:number,column:number,row:number,x:number,y:number,width:number,height:number}>}
 * @throws {RangeError} For an invalid index, oversized or nonaligned sheet.
 */
export function buildIconCell(iconIndex, width, height) {
  if (!Number.isSafeInteger(iconIndex) || iconIndex < 0 || iconIndex > 8191
      || !Number.isInteger(width) || !Number.isInteger(height) || width < 16 || height !== width
      || width > 4096 || width % 16 !== 0) throw new RangeError('Invalid native inventory icon or sprite dimensions');
  const index = iconIndex % 256, column = index % 16, row = Math.floor(index / 16), size = width / 16;
  return Object.freeze({ layer: Math.floor(iconIndex / 256), index, column, row,
    x: column * size, y: row * size, width: size, height: size });
}

/**
 * Explain whether the encoded-block renderer can place a catalogue item.
 * @param {BuildPaletteEntry} entry Native read-only record.
 * @returns {string|null} Refusal reason, or null for the current render profile.
 * @remarks This does not certify the item's simulation behavior.
 */
export function buildPlacementRestriction(entry) {
  if (entry.placable === false) return 'This item is not placeable in the native configuration.';
  if (!Number.isInteger(entry.blockStyle) || entry.blockStyle < 0 || entry.blockStyle > 6)
    return 'This block shape is outside the current renderer profile.';
  if (![entry.lodShape, entry.lodShapeActive].every(value => !value || /^[012]$/.test(value)))
    return 'This block needs a detailed native LOD model not yet supported by this view.';
  return null;
}

/**
 * Select a construction category using native flags rather than translated names.
 * @param {BuildPaletteEntry} entry Catalogue record.
 * @param {'logic'|'outputs'|'all'} category Palette filter.
 * @returns {boolean} True if the record belongs in the category.
 */
export function matchesBuildCategory(entry, category) {
  const consoleBlock = /(?:^|_)CONSOLE(?:_|$)/.test(entry.typeName ?? '');
  const logic = entry.logicBlock === true && !consoleBlock && entry.id !== 479;
  if (category === 'logic') return logic;
  if (category === 'outputs') return entry.lightSource === true || entry.door === true || entry.id === 479
    || /(?:^|_)RAIL(?:_|$)/.test(entry.typeName ?? '') || (entry.canActivate === true && !logic);
  return category === 'all';
}

/**
 * Construct a native sprite thumbnail, or an honest numeric placeholder.
 * @param {BuildPaletteEntry} entry BlockConfig inventory identity.
 * @param {ReadonlyMap<number,BuildIconSheet>} sheets Validated local sprite sheets.
 * @param {{document?:Document,size?:number}} [options={}] Detached DOM element options.
 * @returns {HTMLSpanElement} Caller owns the element; no network requests are initiated here.
 * @throws {TypeError|RangeError} For invalid DOM, size or supplied sheet metadata.
 * @remarks Missing native icons never fall back to a schematic symbol. The item
 * icon is a fixed identity; runtime ON/OFF is displayed outside the thumbnail.
 */
export function createBuildIcon(entry, sheets, { document: doc = globalThis.document, size = 48 } = {}) {
  if (!doc?.createElement || !entry || !Number.isSafeInteger(entry.id)) throw new TypeError('A native block record and DOM document are required');
  if (!Number.isFinite(size) || size < 12 || size > 128) throw new RangeError('Invalid inventory thumbnail size');
  const element = doc.createElement('span');
  element.className = 'game-block-icon'; element.dataset.gameBlockIcon = String(entry.id);
  element.style.width = element.style.height = `${size}px`;
  element.setAttribute('aria-hidden', 'true');
  const index = entry.iconIndex, sheet = Number.isSafeInteger(index) && index >= 0 ? sheets.get(Math.floor(index / 256)) : null;
  if (!sheet) {
    element.classList.add('unavailable'); element.textContent = `#${entry.id}`;
    element.title = 'Native inventory icon unavailable — choose the matching game folder';
    return element;
  }
  const cell = buildIconCell(index, sheet.width, sheet.height);
  const url = new URL(sheet.url, doc.baseURI);
  if (!['blob:', 'http:', 'https:', 'file:'].includes(url.protocol)) throw new TypeError('Invalid native sprite URL');
  element.dataset.iconIndex = String(index); element.dataset.iconSheet = String(cell.layer);
  element.style.backgroundImage = `url(${JSON.stringify(url.href)})`;
  element.style.backgroundSize = '1600% 1600%';
  element.style.backgroundPosition = `${cell.column / 15 * 100}% ${cell.row / 15 * 100}%`;
  return element;
}
