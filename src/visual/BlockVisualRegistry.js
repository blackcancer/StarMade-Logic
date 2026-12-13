/**
 * @fileoverview
 * Installation-backed 2D block identity and state presentation — ES2023.
 *
 * A source texture selects a smooth symbol from the user's artwork. Simulation
 * state selects the native state texture, never another family. This adapter
 * only resolves uniform six-face markings; oriented/multi-face blocks remain
 * explicitly unresolved until the native renderer supplies a resolved texture.
 * Saved labels, graph position and incoming signals never determine identity.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.4
 * @module BlockVisualRegistry
 */
'use strict';
import { BLOCK_VISUAL_CATALOGUE } from '../../assets/block-visual-catalogue.js';
import { LogicSvgRegistry, createLogicSvgElement, serializeLogicSvg } from './LogicSvgRegistry.js';

/** @typedef {{type:number,active:boolean,label?:string,id?:string}} VisualBlock */
/** @typedef {import('./LogicSvgRegistry.js').LogicSvgDescriptor} LogicSvgDescriptor */
/** @typedef {{type:number,typeName:string,name:string,textureIds:readonly number[],hasActivationTexture:boolean,logicBlock:boolean}} BlockDefinition */
/** @typedef {{type:number,name:string,active:boolean,textureId:number|null,icon:Readonly<LogicSvgDescriptor>|null,status:'resolved'|'unknown-block'|'missing-symbol'|'multiple-faces',reason:string}} BlockPresentation */

/** Unmodified source geometry registry shared by views and exports. */
export const logicSymbols = new LogicSvgRegistry();
/** Explicit installation profile, not a compatibility claim for every game build. */
export const VISUAL_PROFILE = BLOCK_VISUAL_CATALOGUE.profile;
/** @type {Map<number,Readonly<BlockDefinition>>} */
const DEFINITIONS = new Map(BLOCK_VISUAL_CATALOGUE.blocks.map(entry => [entry.type,
  Object.freeze({...entry,textureIds:Object.freeze([...entry.textureIds])})]));

/**
 * Return immutable installation-backed entries for the palette and diagnostics.
 * @returns {ReadonlyArray<Readonly<BlockDefinition>>} Detached list of fixed records.
 */
export function visualCatalogue() { return Object.freeze([...DEFINITIONS.values()]); }

/**
 * Resolve a uniform block face and state without a label-based fallback.
 * @param {VisualBlock} block Actual document block identity.
 * @param {{active?:boolean,size?:number}} [options={}] Optional transient state and size.
 * @returns {Readonly<BlockPresentation>} Explicitly resolved or unresolved result.
 * @throws {TypeError|RangeError} For invalid IDs, states or output size.
 * @remarks In this supplied profile blue is the base/active texture, orange is
 * base+1/inactive for activation-textured pairs. Fixed-color blocks do not toggle.
 */
export function resolveBlockVisual(block, {active = block?.active, size = 32} = {}) {
  if (!block || !Number.isSafeInteger(block.type) || block.type < 0 || block.type > 8191
    || typeof active !== 'boolean') throw new TypeError('A valid block type and boolean state are required');
  if (!Number.isInteger(size) || size < 8 || size > 4096) throw new RangeError('size must be an integer in [8,4096]');
  const entry = DEFINITIONS.get(block.type);
  /** @type {BlockPresentation} */
  const result = {type:block.type,name:entry?.name ?? `Block ${block.type}`,active,
    textureId:null,icon:null,status:'unknown-block',reason:'No visual binding in the supplied installation catalogue.'};
  if (entry) {
    if (entry.textureIds.length !== 6 || new Set(entry.textureIds).size !== 1) {
      result.status = 'multiple-faces';
      result.reason = 'Multiple face markings require an explicitly resolved native face.';
    } else {
      result.textureId = entry.textureIds[0] + (entry.hasActivationTexture && !active ? 1 : 0);
      result.icon = logicSymbols.resolveTexture(result.textureId,{size,label:entry.name});
      result.status = result.icon ? 'resolved' : 'missing-symbol';
      result.reason = result.icon ? '' : `Texture ${result.textureId} has no matching smooth symbol in the supplied pack.`;
    }
  }
  return Object.freeze(result);
}

/**
 * Build a safe block icon or a clearly labeled unresolved placeholder.
 * @param {VisualBlock} block Document block.
 * @param {{active?:boolean,size?:number,document?:Document}} [options={}] View options.
 * @returns {Element} Detached DOM element, without handlers or external assets.
 * @throws {TypeError|RangeError} For invalid inputs or a missing DOM document.
 */
export function createBlockIcon(block,{active=block?.active,size=32,document:doc=globalThis.document}={}) {
  const visual = resolveBlockVisual(block,{active,size});
  if (!doc?.createElement) throw new TypeError('A DOM document is required');
  const element = visual.icon ? createLogicSvgElement(visual.icon,{document:doc,decorative:true}) : doc.createElement('span');
  element.setAttribute('data-block-icon','true');
  element.setAttribute('data-visual-status',visual.status);
  element.setAttribute('data-active',String(active));
  if (!visual.icon) {element.setAttribute('class','unresolved-icon');element.textContent=`#${block.type}`;element.setAttribute('title',visual.reason);}
  return element;
}

/**
 * Serialize a portable icon for a schematic; geometry is embedded, not referenced.
 * @param {VisualBlock} block Real block identity.
 * @param {{active?:boolean,size?:number,x?:number,y?:number}} [options={}] Placement.
 * @returns {string} Inline SVG or a marked text-only unresolved fallback.
 * @throws {TypeError|RangeError} For invalid identity or placement.
 */
export function blockIconMarkup(block,{active=block?.active,size=32,x=0,y=0}={}) {
  if (![x,y].every(Number.isFinite)) throw new TypeError('Icon position must be finite');
  const visual = resolveBlockVisual(block,{active,size});
  const attrs = `data-block-icon="true" data-active="${active}" data-visual-status="${visual.status}"`;
  if (visual.icon) return serializeLogicSvg(visual.icon).replace('<svg ',`<svg x="${x}" y="${y}" ${attrs} data-symbol="${visual.icon.key}" data-texture-id="${visual.textureId}" `);
  return `<g ${attrs}><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="5" fill="#182332" stroke="#6b7b8b" stroke-dasharray="3 3"/>`
    + `<text x="${x+size/2}" y="${y+size/2+4}" text-anchor="middle" fill="#acbccb" font-family="sans-serif" font-size="${Math.min(11,size/4)}">#${block.type}</text></g>`;
}
