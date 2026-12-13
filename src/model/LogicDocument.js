/**
 * @fileoverview
 * Immutable authoring document shared by all future StarMade-Logic views.
 *
 * Supported in this foundation
 * ----------------------------
 * - Stable block, connection-group and edge identities across edits and history.
 * - Separate physical positions, 2D layouts and initial Display text.
 * - All Decoder 2.0.1 SMTPL sections, including empty connection groups.
 * - External connection endpoints and orphan metadata retained for inspection.
 * - Atomic coordinate remapping and explicit cascading deletion.
 *
 * Native connections are stored as target -> controllers. getEdges() exposes
 * controller -> target, so renderers never have to infer native direction.
 * Native selection bounds are retained separately from relative piece positions.
 * Negative coordinates from imported/rotated templates are preserved; this first
 * lot does not implement native rotation, rebase or selection resizing.
 *
 * @module LogicDocument
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';
import {groupTree,remapGroups} from './GroupTree.js';
import { LogicError, requireCondition } from '../core/LogicError.js';
import { integer, text, record, position, positionKey, layout, array, MAX_BLOCKS, MAX_LINKS } from '../core/validation.js';

/** @typedef {import('../core/validation.js').Position} Position */
/** @typedef {{id:string, position:Position, type:number, hp:number, active:boolean, orientation:number, extra:number, label:string, locked?:boolean, layout:{x:number,y:number}}} LogicBlock */
/** @typedef {{id:string,position:Position,colour?:string,crossReference?:boolean,route?:{x:number,y:number}[],waypoints?:{x:number,y:number}[]}} ControllerEndpoint */
/** @typedef {{id:string,target:Position,controllers:ControllerEndpoint[]}} ConnectionGroup */
/** @typedef {{position:Position,initial:string}} TextRecord */
/** @typedef {{position:Position,entries:{type:number,count:number}[]}} InventoryFilter */
/**
 * @typedef {object} LogicSnapshot
 * @property {'starmade-logic'} format Project format discriminator.
 * @property {{author:string,version:string,description:string}} [info] Optional Logic project details.
 * @property {{revision:string,date:string,number:string,author:string,summary:string}[]} [revisions] Drawing register.
 * @property {1} schemaVersion Project schema version.
 * @property {string} name User-visible project name.
 * @property {string} profile Native behavior reference identifier.
 * @property {number} templateVersion Source/native export version.
 * @property {number} nextId Monotonic identity allocation counter.
 * @property {{min:Position,max:Position}} bounds Native selection bounds, not diagram bounds.
 * @property {{block:string|null,point:{x:number,y:number},text:string}[]} [annotations] Sheet position or offset from block layout.
 * @property {{name:string,note:string,colour:string,collapsed:boolean,parent?:number,padding?:{top:number,left:number,right:number,bottom:number},members:string[]}[]} [groups] Sheet groups.
 * @property {LogicBlock[]} blocks Physical block records, including non-logic blocks.
 * @property {ConnectionGroup[]} connections Native inverse connection groups.
 * @property {TextRecord[]} texts Initial texts, including orphan records.
 * @property {InventoryFilter[]} filters Inventory filters.
 * @property {{position:Position,type:number}[]} production Production selections.
 * @property {{position:Position,limit:number}[]} productionLimits Production limits.
 * @property {InventoryFilter[]} fillUpFilters Fill-up filters.
 */

const ROOT_KEYS = ['annotations','revisions','info','groups', 'format', 'schemaVersion', 'name', 'profile', 'templateVersion', 'nextId', 'bounds', 'blocks', 'connections', 'texts', 'filters', 'production', 'productionLimits', 'fillUpFilters'];

// The validated schema consists of plain records, arrays and primitives.
function freezeTree(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) freezeTree(value[key]);
  }
  return value;
}

/** An immutable circuit authoring snapshot; all mutations return a new instance. */
export class LogicDocument {
  /** @type {LogicSnapshot} */ #data;
  /** @type {Map<string,LogicBlock>} */ #byId;
  /** @type {Map<string,LogicBlock>} */ #byPosition;

  /**
   * @param {LogicSnapshot} input Complete project snapshot.
   * @throws {import('../core/LogicError.js').LogicError} For invalid or ambiguous data.
   */
  constructor(input) {
    validateSnapshot(input);
    this.#data = structuredClone(input);
    this.#byId = new Map(this.#data.blocks.map(block => [block.id, block]));
    this.#byPosition = new Map(this.#data.blocks.map(block => [positionKey(block.position), block]));
  }

  /**
   * Create an empty native-v5 authoring volume of 32 x 32 x 32 blocks.
   * @param {string} [name='Untitled circuit'] Project name.
   * @returns {LogicDocument} Empty document.
   */
  static create(name = 'Untitled circuit') {
    return new LogicDocument({
      format: 'starmade-logic', schemaVersion: 1, name,
      profile: 'starmade-open-e5a3b49', templateVersion: 5, nextId: 1,
      bounds: { min: {x: 0, y: 0, z: 0}, max: {x: 31, y: 31, z: 31} },
      blocks: [], connections: [], texts: [], filters: [], production: [], productionLimits: [], fillUpFilters: [],
    });
  }

  /** @returns {LogicSnapshot} Detached copy; mutating it cannot change this document. */
  snapshot() { return structuredClone(this.#data); }
  /** @returns {LogicSnapshot} Shared read-only model. Use snapshot() for edits. */
  readOnly() { return freezeTree(this.#data); }

  /** @returns {number} Number of physical block records. */
  get blockCount() { return this.#data.blocks.length; }
  /** @returns {string} Project name. */
  get name() { return this.#data.name; }

  /**
   * @param {string} id Stable block identifier.
   * @returns {LogicBlock} Detached block record.
   * @throws {import('../core/LogicError.js').LogicError} When the block does not exist.
   */
  block(id) {
    const block = this.#byId.get(id);
    requireCondition(block, 'E_NOT_FOUND', `Unknown block ${id}.`);
    return structuredClone(block);
  }

  /**
   * @param {Position} point Relative physical coordinates.
   * @returns {LogicBlock|null} Detached block record, or null for empty/external space.
   */
  blockAt(point) {
    position(point);
    const block = this.#byPosition.get(positionKey(point));
    return block ? structuredClone(block) : null;
  }

  /**
   * @param {string} name New project name.
   * @returns {LogicDocument} Renamed document.
   */
  rename(name) { return new LogicDocument({...this.#data, name}); }

  /**
   * Insert one block in the extensible workspace; native key limits still apply.
   * @param {Position} point Relative physical coordinates.
   * @param {number} type Native numeric block type; unknown types are not discarded.
   * @returns {LogicDocument} Updated document.
   * @throws {import('../core/LogicError.js').LogicError} For collisions or unrepresentable native coordinates.
   * @remarks Block-type-specific orientation and connection legality require the game catalogue (later lot).
   */
  addBlock(point, type) {
    this.#checkDestination(point);
    const data = this.snapshot();
    const id = allocateId(data);
    const index = data.blocks.length;
    data.blocks.push({id, position: structuredClone(point), type, hp: 127, active: false,
      orientation: 0, extra: 0, label: '', layout: {x: (index % 8) * 210, y: Math.floor(index / 8) * 115}});
    return new LogicDocument(data);
  }

  /**
   * Change non-spatial authoring fields without touching metadata or links.
   * @param {string} id Stable block identifier.
   * @param {Partial<Pick<LogicBlock,'type'|'hp'|'active'|'orientation'|'extra'|'label'|'layout'|'locked'>>} patch Field changes.
   * @returns {LogicDocument} Updated document.
   * @throws {import('../core/LogicError.js').LogicError} For invalid fields or unknown blocks.
   */
  updateBlock(id, patch) {
    this.block(id);
    record(patch, ['type','hp','active','orientation','extra','label','layout','locked'], 'patch');
    const data = this.snapshot();
    data.blocks = data.blocks.map(block => block.id === id ? {...block, ...structuredClone(patch)} : block);
    return new LogicDocument(data);
  }

  /**
   * Move a physical block and remap every attached endpoint and metadata record.
   * @param {string} id Stable block identifier.
   * @param {Position} point New workspace coordinates.
   * @returns {LogicDocument} Updated document, or this for a no-op.
   * @throws {import('../core/LogicError.js').LogicError} On collision, occupied orphan metadata or invalid destination.
   * @remarks Diagram coordinates and initial activation are unchanged.
   */
  moveBlock(id, point) {
    const block = this.block(id);
    position(point);
    if (positionKey(block.position) === positionKey(point)) return this;
    this.#checkDestination(point);
    const data = this.snapshot();
    const oldKey = positionKey(block.position);
    const metadata = [...data.texts, ...data.filters, ...data.production, ...data.productionLimits, ...data.fillUpFilters];
    for (const entry of metadata) if (positionKey(entry.position) === oldKey) entry.position = structuredClone(point);
    for (const group of data.connections) {
      if (positionKey(group.target) === oldKey) group.target = structuredClone(point);
      for (const endpoint of group.controllers) if (positionKey(endpoint.position) === oldKey) endpoint.position = structuredClone(point);
    }
    data.blocks.find(entry => entry.id === id).position = structuredClone(point);
    return new LogicDocument(data);
  }

  /**
   * Explicitly delete a block and every connection/text/inventory record at its position.
   * @param {string} id Stable block identifier.
   * @returns {LogicDocument} Updated document.
   * @throws {import('../core/LogicError.js').LogicError} For an unknown block.
   * @remarks Empty groups at surviving targets remain serialized rather than being silently normalized away.
   */
  removeBlock(id) {
    const key = positionKey(this.block(id).position);
    const data = this.snapshot();
    data.blocks = data.blocks.filter(block => block.id !== id);
    pruneGroups(data,new Set([id]));
    data.connections = data.connections.filter(group => positionKey(group.target) !== key);
    for (const group of data.connections) group.controllers = group.controllers.filter(endpoint => positionKey(endpoint.position) !== key);
    for (const field of ['texts','filters','production','productionLimits','fillUpFilters']) data[field] = data[field].filter(entry => positionKey(entry.position) !== key);
    return new LogicDocument(data);
  }

  /**
   * Add one controller -> target edge; self-feedback is allowed structurally.
   * @param {string} controllerId Controller block identifier.
   * @param {string} targetId Controlled block identifier.
   * @returns {LogicDocument} Updated document, or this for an existing connection.
   * @throws {import('../core/LogicError.js').LogicError} For missing blocks.
   * @remarks This verifies graph structure, not native block-pair legality.
   */
  connect(controllerId, targetId) {
    const controller = this.block(controllerId).position;
    const target = this.block(targetId).position;
    const data = this.snapshot();
    const groups = data.connections.filter(group => positionKey(group.target) === positionKey(target));
    if (groups.some(group => group.controllers.some(endpoint => positionKey(endpoint.position) === positionKey(controller)))) return this;
    let group = groups[0];
    if (!group) {
      group = {id: allocateId(data), target, controllers: []};
      data.connections.push(group);
    }
    group.controllers.push({id: allocateId(data), position: controller});
    return new LogicDocument(data);
  }

  /** @param {string} id Controller endpoint. @param {boolean} enabled Show paired callouts. */
  setCrossReference(id,enabled){
    const edge=this.getEdges().find(e=>e.id===id);
    requireCondition(edge,'E_NOT_FOUND','Unknown cable.');
    requireCondition(edge.controllerId&&edge.targetId,'E_FORMAT','Cannot pair external endpoints.');
    const data=this.snapshot();
    const endpoint=data.connections.flatMap(group=>group.controllers).find(e=>e.id===id);
    if(enabled)endpoint.crossReference=true;
    else delete endpoint.crossReference;
    return new LogicDocument(data);
  }

  /** @param {string} id Cable identity. @param {{x:number,y:number}[]|null} points Fixed path or release. */
  setRoute(id,points){
    const data=this.snapshot();
    const endpoint=data.connections.flatMap(group=>group.controllers).find(e=>e.id===id);
    requireCondition(endpoint,'E_NOT_FOUND','Unknown cable.');
    if(points)endpoint.route=points;
    else delete endpoint.route;
    return new LogicDocument(data);
  }

  /** @param {string} id Controller endpoint. @param {{x:number,y:number}[]} points Ordered paper coordinates. */
  setWaypoints(id,points){
    const data=this.snapshot();
    const endpoint=data.connections.flatMap(group=>group.controllers).find(e=>e.id===id);
    requireCondition(endpoint,'E_NOT_FOUND','Unknown cable.');
    delete endpoint.route;
    if(points.length)endpoint.waypoints=points;
    else delete endpoint.waypoints;
    return new LogicDocument(data);
  }

  /** @param {string} id Native controller endpoint. @param {string|null} colour Optional SVG stroke. */
  setWireColour(id,colour){
    const data=this.snapshot();
    const endpoint=data.connections.flatMap(group=>group.controllers).find(e=>e.id===id);
    requireCondition(endpoint,'E_NOT_FOUND','Unknown cable.');
    if(colour===null)delete endpoint.colour;
    else endpoint.colour=colour;
    return new LogicDocument(data);
  }

  /**
   * Delete one edge by identity, retaining the target group and all other edges.
   * @param {string} edgeId Stable edge identifier returned by getEdges().
   * @returns {LogicDocument} Updated document.
   * @throws {import('../core/LogicError.js').LogicError} For an unknown edge.
   */
  disconnect(edgeId) {
    const data = this.snapshot();
    const group = data.connections.find(entry => entry.controllers.some(endpoint => endpoint.id === edgeId));
    requireCondition(group, 'E_NOT_FOUND', `Unknown edge ${edgeId}.`);
    group.controllers = group.controllers.filter(endpoint => endpoint.id !== edgeId);
    return new LogicDocument(data);
  }

  /**
   * Set initial persisted text. null removes the record; an empty string retains it.
   * @param {string} id Block identifier.
   * @param {string|null} initial Initial text or explicit deletion.
   * @returns {LogicDocument} Updated document.
   * @throws {import('../core/LogicError.js').LogicError} For invalid text or unknown block.
   */
  setInitialText(id, initial) {
    const point = this.block(id).position;
    const key = positionKey(point);
    const data = this.snapshot();
    const index = data.texts.findIndex(entry => positionKey(entry.position) === key);
    if (initial === null) {
      if (index !== -1) data.texts.splice(index, 1);
    } else {
      text(initial, 'initial text');
      if (index === -1) data.texts.push({position: point, initial});
      else data.texts[index].initial = initial;
    }
    return new LogicDocument(data);
  }

  /**
   * @param {string} id Block identifier.
   * @returns {string|null} Initial persisted text; null means no record.
   */
  initialText(id) {
    const key = positionKey(this.block(id).position);
    const entry = this.#data.texts.find(item => positionKey(item.position) === key);
    return entry ? entry.initial : null;
  }

  /**
   * Resolve graph edges in logical direction without deleting external endpoints.
   * @returns {{id:string,colour?:string,crossReference?:boolean,route?:{x:number,y:number}[],waypoints?:{x:number,y:number}[],groupId:string,controller:Position,target:Position,controllerId:string|null,targetId:string|null}[]} Detached edge records.
   */
  getEdges() {
    return this.#data.connections.flatMap(group => group.controllers.map(endpoint => ({
      id: endpoint.id, groupId: group.id,
      ...endpoint.crossReference&&{crossReference:true},
      ...endpoint.route&&{route:structuredClone(endpoint.route)},
      ...endpoint.waypoints&&{waypoints:structuredClone(endpoint.waypoints)},
      ...endpoint.colour&&{colour:endpoint.colour},
      controller: {...endpoint.position}, target: {...group.target},
      controllerId: this.#byPosition.get(positionKey(endpoint.position))?.id ?? null,
      targetId: this.#byPosition.get(positionKey(group.target))?.id ?? null,
    })));
  }

  /**
   * Report preserved irregularities without repairing or silently discarding them.
   * @returns {{code:string,message:string,recordId?:string}[]} Structural diagnostics.
   */
  diagnostics() {
    const findings = [];
    const seen = new Set();
    for (const edge of this.getEdges()) {
      if (edge.controllerId === null || edge.targetId === null) findings.push({code:'W_EXTERNAL_LINK', message:`Edge ${edge.id} has an endpoint outside the document.`, recordId:edge.id});
      const key = `${positionKey(edge.controller)}>${positionKey(edge.target)}`;
      if (seen.has(key)) findings.push({code:'W_DUPLICATE_LINK', message:`Duplicate directed connection ${edge.id} is preserved.`, recordId:edge.id});
      seen.add(key);
    }
    for (const field of ['texts','filters','production','productionLimits','fillUpFilters']) {
      for (const entry of this.#data[field]) if (!this.#byPosition.has(positionKey(entry.position))) findings.push({code:'W_ORPHAN_METADATA', message:`${field} contains a preserved record at ${positionKey(entry.position)} without a block.`});
    }
    return findings;
  }

  /**
   * @param {Position} point Proposed authoring destination.
   * @returns {void}
   * @throws {import('../core/LogicError.js').LogicError} On collision or unrepresentable native coordinates.
   */
  #checkDestination(point) {
    position(point);
    const cell=positionKey(point),occupant=this.#byPosition.get(cell);
    if(occupant)throw new LogicError('E_CONFLICT','A block already occupies this position.',{collision:{id:occupant.id,cell}});
    const key = positionKey(point);
    requireCondition(!['texts','filters','production','productionLimits','fillUpFilters'].some(field => this.#data[field].some(entry => positionKey(entry.position) === key))
      && !this.#data.connections.some(group => positionKey(group.target) === key || group.controllers.some(endpoint => positionKey(endpoint.position) === key)),
    'E_CONFLICT', 'Destination is referenced by external endpoints or orphan metadata; resolve these explicitly before adding or moving.');

  }
}

/**
 * Validate the complete persisted schema, including budgets and cross-record identities.
 * @param {LogicSnapshot} data Untrusted snapshot.
 * @returns {void}
 * @throws {import('../core/LogicError.js').LogicError} On a malformed field, duplicate identity or duplicate occupied cell.
 */
export function validateSnapshot(data) {
  record(data, ROOT_KEYS, 'project');
  requireCondition(data.format === 'starmade-logic' && data.schemaVersion === 1, 'E_FORMAT', 'Unsupported StarMade-Logic project format or schema version.');
  if(data.revisions!==undefined){
    array(data.revisions,'revisions',1000);
    const used=new Set();
    for(const entry of data.revisions){
      record(entry,['revision','date','number','author','summary'],'drawing revision');
      const key=text(entry.revision,'revision',12).trim().toUpperCase();
      requireCondition(key,'E_FORMAT','Enter a revision.');
      requireCondition(!used.has(key),'E_CONFLICT','Revision already recorded.');
      used.add(key);
      const date=text(entry.date,'date',10);
      requireCondition(/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date),'E_FORMAT','Invalid revision date.');
      text(entry.number,'drawing number',36);
      text(entry.author,'author',60);
      requireCondition(text(entry.summary,'summary',240).trim(),'E_FORMAT','Enter a change description.');
    }
  }
  if(data.info!==undefined){
    record(data.info,['author','version','description'],'info');
    text(data.info.author,'info.author',128);
    text(data.info.version,'info.version',64);
    text(data.info.description,'info.description',2048);
  }
  text(data.name, 'name', 512); text(data.profile, 'profile', 128);
  integer(data.templateVersion, 'templateVersion', 1, 6);
  integer(data.nextId, 'nextId', 1, Number.MAX_SAFE_INTEGER - 1);
  record(data.bounds, ['min','max'], 'bounds');
  for (const endpoint of ['min','max']) {
    record(data.bounds[endpoint], ['x','y','z'], `bounds.${endpoint}`);
    for (const axis of ['x','y','z']) integer(data.bounds[endpoint][axis], `bounds.${endpoint}.${axis}`, -2147483648, 2147483647);
  }
  for (const axis of ['x','y','z']) requireCondition(data.bounds.max[axis] >= data.bounds.min[axis], 'E_RANGE', 'Selection bounds must be ordered.');
  array(data.blocks, 'blocks', MAX_BLOCKS);
  array(data.connections, 'connections', MAX_LINKS);
  const ids = new Set(); const occupied = new Set();
  for (const block of data.blocks) {
    record(block, ['id','position','type','hp','active','orientation','extra','label','layout','locked'], 'block');
    uniqueId(block.id, ids); position(block.position); layout(block.layout);
    const key = positionKey(block.position);
    requireCondition(!occupied.has(key), 'E_CONFLICT', `Duplicate block position ${key}.`); occupied.add(key);
    integer(block.type, 'type', 0, 8191); integer(block.hp, 'hp', 0, 255);
    integer(block.orientation, 'orientation', 0, 31); integer(block.extra, 'extra', 0, 63);
    requireCondition(typeof block.active === 'boolean', 'E_FORMAT', 'active must be boolean.');
    text(block.label, 'label', 512);
    if('locked' in block)requireCondition(typeof block.locked==='boolean','E_FORMAT','locked must be boolean.');
  }
  if('annotations' in data){
    array(data.annotations,'annotations',2000);
    for(const note of data.annotations){
      record(note,['block','point','text'],'annotation');
      requireCondition(note.block===null||ids.has(note.block),'E_FORMAT','Unknown annotation anchor.');
      layout(note.point);
      requireCondition(text(note.text,'annotation',512).trim(),'E_FORMAT','Enter a note.');
    }
  }
  if('groups' in data){
    array(data.groups,'groups',MAX_BLOCKS);
    for(const group of data.groups){
      record(group,['name','note','colour','members','collapsed','padding','parent'],'group');
      if('padding' in group){
        const sides=['left','top','right','bottom'];
        record(group.padding,sides,'group padding');
        for(const side of sides)integer(group.padding[side],'frame margin',0,10000);
      }
      requireCondition(text(group.name,'group name',80).trim(),'E_FORMAT','Enter a group name.');
      text(group.note,'group note',512);
      requireCondition(typeof group.colour==='string'&&/^#[a-f0-9]{6}$/i.test(group.colour),'E_FORMAT','Invalid group colour.');
      requireCondition(typeof group.collapsed==='boolean','E_FORMAT','Group collapsed must be boolean.');
      array(group.members,'members',MAX_BLOCKS);
      requireCondition(group.members.length,'E_FORMAT','A group needs at least one member.');
      for(const id of group.members){
        requireCondition(ids.has(id),'E_FORMAT','Unknown group member.');
      }
    }
    groupTree(data.groups);
  }
  let count = 0;
  for (const group of data.connections) {
    record(group, ['id','target','controllers'], 'connection'); uniqueId(group.id, ids); position(group.target);
    array(group.controllers, 'controllers', MAX_LINKS);
    count += group.controllers.length;
    requireCondition(count <= MAX_LINKS, 'E_LIMIT', 'Too many connection endpoints.');
    for (const endpoint of group.controllers) {
      record(endpoint, ['id','position','colour','waypoints','route','crossReference'], 'endpoint');
      if('crossReference' in endpoint)requireCondition(typeof endpoint.crossReference==='boolean','E_FORMAT','Invalid cross-reference flag.');
      if('route' in endpoint){
        const path=endpoint.route;
        array(path,'route',130);
        requireCondition(path.length>=2,'E_FORMAT','A fixed route needs both terminals.');
        for(const [i,p] of path.entries()){
          layout(p);
          if(i){
            const a=path[i-1];
            requireCondition((a.x===p.x)!==(a.y===p.y),'E_FORMAT','Route segments must be orthogonal and nonempty.');
          }
        }
      }
      if('waypoints' in endpoint){
        array(endpoint.waypoints,'waypoints',32);
        for(const pin of endpoint.waypoints)layout(pin);
      }
      if('colour' in endpoint)requireCondition(typeof endpoint.colour==='string'&&/^#[a-f0-9]{6}$/i.test(endpoint.colour),'E_FORMAT','Invalid cable colour.');
      uniqueId(endpoint.id, ids); position(endpoint.position);
    }
  }
  array(data.texts, 'texts', MAX_BLOCKS);
  const textPositions = new Set();
  for (const entry of data.texts) {
    record(entry, ['position','initial'], 'text'); position(entry.position); text(entry.initial, 'initial');
    const key = positionKey(entry.position);
    requireCondition(!textPositions.has(key), 'E_CONFLICT', `Duplicate text position ${key}.`); textPositions.add(key);
  }
  let filterEntries = 0;
  for (const field of ['filters','fillUpFilters']) {
    array(data[field], field, MAX_BLOCKS);
    for (const entry of data[field]) {
      record(entry, ['position','entries'], field); position(entry.position); array(entry.entries, 'filter entries', MAX_LINKS);
      filterEntries += entry.entries.length;
      requireCondition(filterEntries <= MAX_LINKS, 'E_LIMIT', 'Too many inventory filter entries.');
      for (const item of entry.entries) {
        record(item, ['type','count'], 'filter item'); integer(item.type, 'filter type', -32768, 32767); integer(item.count, 'filter count', -2147483648, 2147483647);
      }
    }
  }
  const scalarSections = /** @type {const} */ ([['production','type',-32768,32767],['productionLimits','limit',-2147483648,2147483647]]);
  for (const [field, property, min, max] of scalarSections) {
    array(data[field], field, MAX_BLOCKS);
    for (const entry of data[field]) {
      record(entry, ['position', property], field); position(entry.position); integer(entry[property], property, min, max);
    }
  }
}

/**
 * @param {string} id Candidate identity.
 * @param {Set<string>} seen Identities already used by this snapshot.
 * @returns {void}
 * @throws {import('../core/LogicError.js').LogicError} For a malformed or reused identity.
 */
function uniqueId(id, seen) {
  requireCondition(typeof id === 'string' && /^[A-Za-z0-9._:-]{1,128}$/.test(id), 'E_FORMAT', 'Record IDs must contain 1-128 ASCII identifier characters.');
  requireCondition(!seen.has(id), 'E_CONFLICT', `Duplicate record ID ${id}.`); seen.add(id);
}

/**
 * @param {LogicSnapshot} data Mutable transaction copy.
 * @returns {string} Unused identity.
 * @throws {import('../core/LogicError.js').LogicError} If the allocation counter is exhausted.
 */
function allocateId(data) {
  const used = new Set([...data.blocks.map(block => block.id), ...data.connections.flatMap(group => [group.id, ...group.controllers.map(endpoint => endpoint.id)])]);
  let id;
  do {
    integer(data.nextId, 'nextId', 1, Number.MAX_SAFE_INTEGER - 2);
    id = `n${data.nextId++}`;
  } while (used.has(id));
  return id;
}

/** Remove stale memberships during a delete transaction.
 * @param {LogicSnapshot} data Mutable transaction. @param {Set<string>} removed Deleted IDs.
 */
export function pruneGroups(data,removed){
  if(data.annotations){
    data.annotations=data.annotations.filter(note=>!removed.has(note.block));
    if(!data.annotations.length)delete data.annotations;
  }
  if(!data.groups)return;
  for(const group of data.groups)group.members=group.members.filter(id=>!removed.has(id));
  data.groups=remapGroups(data.groups,group=>group.members.length);
  if(!data.groups.length)delete data.groups;
}
