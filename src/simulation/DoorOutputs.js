/**
 * @fileoverview Source-derived electrical door/forcefield collections.
 * Native source: ElementKeyMap.getCollectionType normalizes every Door=true
 * variant to 122; DoorUnit.activate queues non-delegating updates for the entire
 * six-face-connected collection, even if the addressed block is already active.
 * Installation profile: /srv/StarMade/data/config/{BlockConfig.xml,BlockTypes.properties}.
 * Config SHA256: 913ce2895315da19b8d5a69bce79ea5497e45b8202fd976716fccae2f2d880e8
 * No collision, animation, entity occupancy or native scheduling claim is made.
 */
'use strict';
import { positionKey } from '../core/validation.js';

/** Exact Door=true IDs/names in the supplied installation. */
export const DOOR_OUTPUTS = Object.freeze([
  [
    122,
    "Plex Door"
  ],
  [
    588,
    "Plex Door Wedge"
  ],
  [
    589,
    "Glass Door"
  ],
  [
    590,
    "Glass Door Wedge"
  ],
  [
    591,
    "Blast Door"
  ],
  [
    592,
    "Blast Door Wedge"
  ],
  [
    659,
    "Forcefield (Red)"
  ],
  [
    660,
    "Forcefield (Blue)"
  ],
  [
    661,
    "Forcefield (Yellow)"
  ],
  [
    673,
    "Forcefield (Red) Wedge"
  ],
  [
    674,
    "Forcefield (Blue) Wedge"
  ],
  [
    675,
    "Forcefield (Yellow) Wedge"
  ],
  [
    842,
    "Plex Door 1/4"
  ],
  [
    843,
    "Plex Door 1/2"
  ],
  [
    844,
    "Plex Door 3/4"
  ],
  [
    845,
    "Glass Door 1/4"
  ],
  [
    846,
    "Glass Door 1/2"
  ],
  [
    847,
    "Glass Door 3/4"
  ],
  [
    848,
    "Blast Door 1/4"
  ],
  [
    849,
    "Blast Door 1/2"
  ],
  [
    850,
    "Blast Door 3/4"
  ],
  [
    854,
    "Forcefield (Red) 1/4"
  ],
  [
    855,
    "Forcefield (Red) 1/2"
  ],
  [
    856,
    "Forcefield (Red) 3/4"
  ],
  [
    857,
    "Forcefield (Blue) 1/4"
  ],
  [
    858,
    "Forcefield (Blue) 1/2"
  ],
  [
    859,
    "Forcefield (Blue) 3/4"
  ],
  [
    860,
    "Forcefield (Yellow) 1/4"
  ],
  [
    861,
    "Forcefield (Yellow) 1/2"
  ],
  [
    862,
    "Forcefield (Yellow) 3/4"
  ],
  [
    981,
    "Forcefield (Green) 1/4"
  ],
  [
    982,
    "Forcefield (Green) 1/2"
  ],
  [
    983,
    "Forcefield (Green) 3/4"
  ],
  [
    1129,
    "Forcefield (Green)"
  ],
  [
    1130,
    "Forcefield (Green) Wedge"
  ],
  [
    1147,
    "Forcefield (Purple)"
  ],
  [
    1148,
    "Forcefield (Purple) 1/4"
  ],
  [
    1149,
    "Forcefield (Purple) 1/2"
  ],
  [
    1150,
    "Forcefield (Purple) 3/4"
  ],
  [
    1151,
    "Forcefield (Purple) Wedge"
  ]
].map(([type,name]) => Object.freeze({type,name,kind:'door',supported:true,reason:'Electrical state of the six-face-connected door/forcefield collection; motion and collisions are not simulated.'})));
const TYPES = new Set(DOOR_OUTPUTS.map(entry => entry.type));

/**
 * @param {import('../model/LogicDocument.js').LogicDocument} document Complete entity template.
 * @returns {Map<string,string[]>} Collection membership indexed by block ID.
 */
export function doorOutputCollections(document) {
  const doors = document.readOnly().blocks.filter(block => TYPES.has(block.type));
  const positions = new Map(doors.map(block => [positionKey(block.position),block]));
  const groups = new Map();
  for (const first of doors) {
    if (groups.has(first.id)) continue;
    const members = [], pending = [first]; groups.set(first.id,members);
    for (let i=0;i<pending.length;i++) {
      const block = pending[i]; members.push(block.id);
      const {x,y,z} = block.position;
      for (const point of [{x:x+1,y,z},{x:x-1,y,z},{x,y:y+1,z},{x,y:y-1,z},{x,y,z:z+1},{x,y,z:z-1}]) {
        const neighbor = positions.get(positionKey(point));
        if (neighbor && !groups.has(neighbor.id)) { groups.set(neighbor.id,members); pending.push(neighbor); }
      }
    }
  }
  return groups;
}
