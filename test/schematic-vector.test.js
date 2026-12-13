/** @fileoverview Native markings versus custom functional symbols. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {schematicSymbol} from '../src/visual/SchematicSymbols.js';
import {DOOR_OUTPUTS} from '../src/simulation/DoorOutputs.js';
test('each functional family has its own vector path and no font dependency',()=>{
 const ids=[405,406,407,408,409,410,411,412,413,479,662,663,664,665,666,667,668,669,670,671,672,938,939,979,980,1104,1105,1286,55,122,659];
 const glyphs=ids.map(schematicSymbol);
 for(const glyph of glyphs)assert.match(glyph.markup,/^<path d="M[^"]+"\/>$/);
 assert.equal(new Set(glyphs.map(g=>g.markup)).size,ids.length);
 for(const {type,name} of DOOR_OUTPUTS)assert.equal(schematicSymbol(type).kind,/forcefield/i.test(name)?'forcefield':'door');
 assert.equal(schematicSymbol(410).kind,'not');
 assert.equal(schematicSymbol(1286).kind,'logic-beam');
 assert.equal(schematicSymbol(942).kind,'lamp');
});
