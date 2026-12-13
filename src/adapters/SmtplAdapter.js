/**
 * @fileoverview
 * Loss-aware boundary between StarMade-Decoder 2.5.0 and LogicDocument.
 *
 * The adapter calls the SDK's parseSmtpl/writeSmtpl and packed-position helpers;
 * it does not contain a second binary parser or writer. Native inverse connection
 * groups retain their order, duplicates, empty groups and external endpoints.
 * Every known SMTPL metadata section is carried through the authoring document.
 *
 * Input versions 1-6 are accepted when Decoder can parse them. The selected native
 * reference only permits export versions 1-5. Version conversion is explicit and
 * fails before the writer when it would lose text, metadata or block-word fields.
 * Native MUTF-8 size limits are checked independently of JavaScript string length.
 *
 * @module SmtplAdapter
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 * @see docs/INTEGRATION_CONTRACTS.md
 */
'use strict';
import {arrangeParallel} from '../commands/ParallelBranches.js';
import { LogicDocument } from '../model/LogicDocument.js';
import { LogicError, requireCondition } from '../core/LogicError.js';
import { integer, position, modifiedUtfLength, MAX_PROJECT_BYTES } from '../core/validation.js';

/** @typedef {import('../core/validation.js').Position} NativePosition */
/** @typedef {{x:number,y:number,z:number,type:number,hp:number,active:boolean,orientation:number,extra?:number}} NativePiece */
/** @typedef {{from:bigint,targets:bigint[]}} NativeConnection */
/** @typedef {{position:bigint,entries:{type:number,count:number}[]}} NativeInventoryFilter */
/**
 * @typedef {object} NativeTemplate
 * @property {number} version Native file version.
 * @property {number} minX Original selection minimum X.
 * @property {number} minY Original selection minimum Y.
 * @property {number} minZ Original selection minimum Z.
 * @property {number} maxX Original selection maximum X.
 * @property {number} maxY Original selection maximum Y.
 * @property {number} maxZ Original selection maximum Z.
 * @property {NativePiece[]} pieces Relative native block records.
 * @property {NativeConnection[]} connections Native inverse groups.
 * @property {Map<bigint,string>} texts Initial raw text indexed by native keys.
 * @property {NativeInventoryFilter[]} [filters] Inventory filter records.
 * @property {{position:bigint,type:number}[]} [production] Production selections.
 * @property {{position:bigint,limit:number}[]} [productionLimits] Production limits.
 * @property {NativeInventoryFilter[]} [fillUpFilters] Fill-up filter records.
 */
/**
 * @typedef {object} DecoderPort
 * @property {(bytes:Uint8Array)=>NativeTemplate} parseSmtpl SDK binary reader.
 * @property {(template:NativeTemplate)=>Uint8Array} writeSmtpl SDK binary writer.
 * @property {(key:bigint)=>import('../core/validation.js').Position} templatePositionFromKey SDK unpacker.
 * @property {(point:import('../core/validation.js').Position)=>bigint} templatePositionKey SDK packer.
 */

/** Explicitly injected native file boundary, testable without replacing the SDK. */
export class SmtplAdapter {
  /** @type {DecoderPort} */ #sdk;

  /**
   * @param {DecoderPort} sdk Decoder's public smd3 exports.
   * @throws {LogicError} If the public contract is unavailable.
   */
  constructor(sdk) {
    requireCondition(sdk !== null && typeof sdk === 'object', 'E_DEPENDENCY', 'Decoder exports are required.');
    for (const name of ['parseSmtpl','writeSmtpl','templatePositionFromKey','templatePositionKey']) {
      requireCondition(typeof sdk[name] === 'function', 'E_DEPENDENCY', `Decoder export ${name} is missing.`);
    }
    this.#sdk = sdk;
  }

  /**
   * Read real binary bytes through Decoder, then construct the authoring model.
   * @param {Uint8Array} bytes Native file data.
   * @param {string} [name='Imported template'] Project name.
   * @returns {LogicDocument} Imported document.
   * @throws {Error} Propagates typed SDK decoding errors; no fallback decoding is attempted.
   */
  read(bytes, name = 'Imported template') {
    requireCondition(bytes instanceof Uint8Array && bytes.byteLength > 0, 'E_FORMAT', 'SMTPL input must be a nonempty Uint8Array.');
    requireCondition(bytes.byteLength <= MAX_PROJECT_BYTES, 'E_LIMIT', 'SMTPL exceeds the 64 MiB input budget.');
    return this.fromTemplate(this.#sdk.parseSmtpl(bytes), name);
  }

  /**
   * Import a decoded template using only public SDK field contracts.
   * @param {NativeTemplate} template SDK BlueprintTemplate or equivalent decoded value.
   * @param {string} [name='Imported template'] Project name.
   * @returns {LogicDocument} Imported immutable document.
   * @throws {LogicError} For unrepresentable keys, malformed fields or resource overflow.
   */
  fromTemplate(template, name = 'Imported template') {
    requireCondition(template !== null && typeof template === 'object', 'E_FORMAT', 'Decoded template must be an object.');
    requireCondition(Array.isArray(template.pieces) && Array.isArray(template.connections) && template.texts instanceof Map,
      'E_FORMAT', 'Decoded template is missing pieces, connections or texts.');
    const data = LogicDocument.create(name).snapshot();
    data.templateVersion = template.version;
    data.bounds = {min:{x:template.minX,y:template.minY,z:template.minZ},max:{x:template.maxX,y:template.maxY,z:template.maxZ}};
    let nextId = 1;
    // Dense imports need room around contacts for independent cable lanes.
    const dense=template.connections.reduce((n,g)=>n+g.targets.length,0)>64;
    data.blocks = template.pieces.map((piece, index) => ({
      id:`n${nextId++}`, position:{x:piece.x,y:piece.y,z:piece.z},
      type:piece.type, hp:piece.hp, active:piece.active, orientation:piece.orientation,
      extra:piece.extra ?? 0, label:'', layout:{x:(index % 8)*(dense?480:210),y:Math.floor(index/8)*(dense?320:115)},
    }));
    data.connections = template.connections.map(group => ({
      id:`n${nextId++}`, target:this.#unpack(group.from),
      controllers:group.targets.map(key => ({id:`n${nextId++}`,position:this.#unpack(key)})),
    }));
    data.texts = [...template.texts].map(([key, initial]) => ({position:this.#unpack(key),initial}));
    for (const field of ['filters','production','productionLimits','fillUpFilters']) {
      data[field] = (template[field] ?? []).map(entry => ({...structuredClone(entry),position:this.#unpack(entry.position)}));
    }
    data.nextId = nextId;
    const document=new LogicDocument(data);
    return arrangeParallel(document)??document;
  }

  /**
   * Export authoring state without committing transient RuntimeState values.
   * @param {LogicDocument} document Authoring document.
   * @param {{targetVersion?:number}} [options={}] Explicit source-version conversion.
   * @returns {Uint8Array} SDK-produced binary data.
   * @throws {Error} Propagates validation or SDK write errors without retrying another format.
   */
  write(document, options = {}) {
    return this.#sdk.writeSmtpl(this.toTemplate(document, options));
  }

  /**
   * Build the SDK input record, preserving native group and metadata ordering.
   * @param {LogicDocument} document Authoring document.
   * @param {{targetVersion?:number}} [options={}] Explicit target version; defaults to source version.
   * @returns {NativeTemplate} Public Decoder SmtplFileInput representation.
   * @throws {LogicError} When conversion is unsupported or lossy.
   */
  toTemplate(document, options = {}) {
    requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'SMTPL export requires a LogicDocument.');
    const data = document.readOnly();
    const max={...data.bounds.max};
    const version = options.targetVersion ?? data.templateVersion;
    integer(version, 'targetVersion', 1, 6);
    for(const risk of exportRisks(data,version))throw new LogicError(risk.code,risk.message);
    // CopyArea uses selection size for clipboard bounds. Grow that envelope
    // for edited workspace positions without shifting pieces or attached keys.
    for (const axis of ['x','y','z']) {
      let low=0,high=data.bounds.max[axis]-data.bounds.min[axis];
      for (const block of data.blocks) { low=Math.min(low,block.position[axis]); high=Math.max(high,block.position[axis]); }
      max[axis]=integer(data.bounds.min[axis]+high-low,`export bounds.${axis}`,-2147483648,2147483647);
    }
    const result = {
      version, minX:data.bounds.min.x,minY:data.bounds.min.y,minZ:data.bounds.min.z,
      maxX:max.x,maxY:max.y,maxZ:max.z,
      pieces:data.blocks.map(block => ({...block.position,type:block.type,hp:block.hp,active:block.active,orientation:block.orientation,extra:block.extra})),
      connections:data.connections.map(group => ({from:this.#pack(group.target),targets:group.controllers.map(endpoint => this.#pack(endpoint.position))})),
      texts:new Map(data.texts.map(entry => [this.#pack(entry.position),entry.initial])),
    };
    for (const field of ['filters','production','productionLimits','fillUpFilters']) result[field] = data[field].map(entry => ({...structuredClone(entry),position:this.#pack(entry.position)}));
    return result;
  }

  /**
   * Reject packed-key truncation instead of aliasing a distinct native record.
   * @param {bigint} key Packed native key.
   * @returns {import('../core/validation.js').Position} Unpacked position.
   * @throws {LogicError} If the key does not round-trip exactly through Decoder.
   */
  #unpack(key) {
    requireCondition(typeof key === 'bigint', 'E_FORMAT', 'Native position keys must be bigint.');
    const point = this.#sdk.templatePositionFromKey(key);
    position(point);
    requireCondition(this.#sdk.templatePositionKey(point) === key, 'E_DATA_LOSS', 'Native packed position contains unsupported bits and would be truncated.');
    return point;
  }

  /**
   * @param {import('../core/validation.js').Position} point Unpacked position.
   * @returns {bigint} Native key produced by Decoder.
   * @throws {LogicError} For invalid coordinates or a broken SDK contract.
   */
  #pack(point) {
    position(point);
    const key = this.#sdk.templatePositionKey(point);
    requireCondition(typeof key === 'bigint', 'E_DEPENDENCY', 'Decoder returned a non-bigint position key.');
    return key;
  }
}

/**
 * Share loss checks between Problems and the writer. Yield every affected
 * record for inspection while the binary writer stops at the first failure.
 * @param {ReturnType<LogicDocument['readOnly']>} data Validated project.
 * @param {number} version Requested native version.
 */
export function* exportRisks(data,version){
  if(data.profile!=='starmade-open-e5a3b49')yield {code:'E_UNSUPPORTED',message:'This adapter only supports the pinned native export profile.'};
  if(version>5)yield {code:'E_UNSUPPORTED',message:'The pinned native profile accepts SMTPL versions 1-5, not version 6. Choose version 5 explicitly only when all data fits.'};
  if(version<2&&data.texts.length)yield {code:'E_DATA_LOSS',message:'Target version cannot store text records.'};
  if(version<3&&(data.filters.length||data.production.length))yield {code:'E_DATA_LOSS',message:'Target version cannot store inventory filters or production.'};
  if(version<5&&(data.productionLimits.length||data.fillUpFilters.length))yield {code:'E_DATA_LOSS',message:'Target version cannot store production limits or fill-up filters.'};
  for(const block of data.blocks){
    if(block.type>2047||block.hp>(version<=3?255:127)||block.orientation>(version<=3?15:31)||block.extra!==0)
      yield {code:'E_DATA_LOSS',blockId:block.id,message:`Block ${block.id} cannot be represented in target SMTPL version ${version}.`};
  }
  for(const entry of data.texts)if(modifiedUtfLength(entry.initial)>65535)
    yield {code:'E_RANGE',position:entry.position,message:"A Display text exceeds Java modified UTF-8's 65535-byte limit."};
}

