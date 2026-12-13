/** @fileoverview Synthetic document/port fixtures. These are NOT native binary or game-parity fixtures. */
'use strict';
import { LogicDocument } from '../src/model/LogicDocument.js';

/** @returns {LogicDocument} A small structurally connected document. */
export function fixture() {
  return LogicDocument.create('Fixture').addBlock({x:0,y:0,z:0},405).addBlock({x:2,y:0,z:0},479).connect('n1','n2').setInitialText('n2','Status: ');
}

/**
 * Deliberately synthetic SDK boundary. Binary tests belong in integration/.
 * @param {object} template Pre-decoded test input.
 * @returns {object} Instrumented decoder port and observations.
 */
export function syntheticPort(template) {
  const positions = new Map(); let next = 1n;
  const observations = {reads:0,writes:0,lastWritten:null};
  const sdk = {
    parseSmtpl() { observations.reads++; return template; },
    writeSmtpl(value) { observations.writes++; observations.lastWritten = value; return Uint8Array.of(17,42); },
    templatePositionKey(point) {
      const name = JSON.stringify(point);
      for (const [key,value] of positions) if (JSON.stringify(value) === name) return key;
      const key = next++; positions.set(key,structuredClone(point)); return key;
    },
    templatePositionFromKey(key) {
      if (!positions.has(key)) throw new Error('Unknown synthetic key');
      return structuredClone(positions.get(key));
    },
  };
  return {sdk,observations};
}
