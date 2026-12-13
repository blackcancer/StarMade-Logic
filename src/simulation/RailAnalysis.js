/** @fileoverview Rail paths derived from native Oriencube orientations, without inventing dock motion. */
'use strict';
import {LogicDocument} from '../model/LogicDocument.js';
import {requireCondition} from '../core/LogicError.js';
import {positionKey} from '../core/validation.js';

// BlockShapeAlgorithm normal24 order; the native rail controller swaps left/right.
const sides = ['front','back','bottom','top','right','left'];
const secondaries = [
  ['bottom','left','top','right'],['bottom','left','top','right'],
  ['back','left','front','right'],['back','left','front','right'],
  ['front','top','back','bottom'],['front','top','back','bottom'],
];
const vectors = {front:[0,0,1],back:[0,0,-1],bottom:[0,-1,0],top:[0,1,0],right:[1,0,0],left:[-1,0,0]};

/** @param {number} orientation Native rail orientation in the range 0–23. */
export function railDirection(orientation) {
  const secondary = secondaries[Math.floor(orientation / 4)][orientation % 4];
  const direction = secondary === 'left' ? 'right' : secondary === 'right' ? 'left' : secondary;
  return {direction,vector:vectors[direction].slice()};
}

/** @param {LogicDocument} document Native authoring document. */
export function analyzeRailTopology(document) {
  requireCondition(document instanceof LogicDocument,'E_FORMAT','Rail analysis requires a LogicDocument.');
  const blocks = document.constructor===LogicDocument ? document.readOnly().blocks : document.snapshot().blocks;
  const rails = blocks.filter(block => block.type === 662);
  const byPosition = new Map(rails.map(block => [positionKey(block.position),block]));
  const next = new Map();
  /** @type {{from:string,to:string,orientation:number,direction:string}[]} */ const links = [];
  for (const rail of rails) {
    const orientation = rail.orientation;
    if (orientation < 0 || orientation >= 24) continue;
    const primary = sides[Math.floor(orientation / 4)];
    const {direction,vector:[dx,dy,dz]} = railDirection(orientation);
    const {x,y,z} = rail.position;
    const target = byPosition.get(positionKey({x:x+dx,y:y+dy,z:z+dz}));
    if (!target || target.orientation < 0 || target.orientation >= 24 || sides[Math.floor(target.orientation / 4)] !== primary) continue;
    next.set(rail.id,target.id);
    links.push({from:rail.id,to:target.id,orientation,direction});
  }
  /** @type {string[][]} */ const cycles = [];
  const visited = new Set();
  for (const rail of rails) {
    if (visited.has(rail.id)) continue;
    const chain = []; const positions = new Map();
    let id = rail.id;
    while (id && !visited.has(id) && !positions.has(id)) {
      positions.set(id,chain.length); chain.push(id); id = next.get(id);
    }
    if (positions.has(id)) cycles.push(chain.slice(positions.get(id)));
    chain.forEach(value => visited.add(value));
  }
  const byId = new Map(blocks.map(block => [block.id,block]));
  const edges = document.getEdges();
  const controllers = blocks.filter(block => block.type === 672).map(controller => {
    const targets = edges.filter(edge => edge.controllerId === controller.id).map(edge => byId.get(edge.targetId)).filter(Boolean);
    const activators = targets.filter(block => block.type === 405);
    return {id:controller.id,railIds:targets.filter(block => block.type === 662).map(block => block.id),
      activeActivators:activators.filter(block => block.active).length,activators:activators.length};
  });
  return {links,cycles,controllers};
}
