/** @fileoverview Smooth SVG registry regression tests. */
/** @fileoverview Regression tests for the smooth SVG integration adapter. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LogicSvgRegistry, createLogicSvgElement, serializeLogicSvg } from '../src/visual/LogicSvgRegistry.js';
import { LOGIC_SVG_MANIFEST } from '../assets/icons/logic/manifest.js';

const registry = new LogicSvgRegistry();

class FakeElement {
  constructor(tag) { this.tag = tag; this.attributes = {}; this.children = []; }
  setAttribute(name, value) { this.attributes[name] = value; }
  append(child) { this.children.push(child); }
}
const doc = { createElementNS(namespace, tag) {
  assert.equal(namespace, 'http://www.w3.org/2000/svg');
  return new FakeElement(tag);
} };

function walk(element) { return [element, ...element.children.flatMap(walk)]; }

test('26 source texture variants share sixteen master geometries', () => {
  assert.equal(registry.textureCount, 26);
  assert.equal(registry.keys.length, 16);
});

test('all ten blue/orange state pairs use the exact same geometry object', () => {
  const pairs = LOGIC_SVG_MANIFEST.symbols.filter(s => s.textureIds.length === 2);
  assert.equal(pairs.length, 10);
  for (const pair of pairs) {
    const [a, b] = pair.textureIds.map(id => registry.resolveTexture(id));
    assert.equal(a.key, b.key);
    assert.strictEqual(a.geometry, b.geometry);
    assert.equal(a.geometrySha256, b.geometrySha256);
    assert.notEqual(a.color, b.color);
  }
});

test('six unpaired source symbols are retained', () => {
  assert.equal(LOGIC_SVG_MANIFEST.symbols.filter(s => s.textureIds.length === 1).length, 6);
  for (const id of [426,432,594,595,596,614]) assert.ok(registry.resolveTexture(id));
});

test('neutral symbols inherit color without assigning an activation state', () => {
  const icon = registry.resolveSymbol('or');
  assert.equal(icon.color, 'currentColor');
  assert.equal(icon.palette, 'inherited');
  assert.equal(icon.textureId, null);
});

test('renaming a block does not change its actual icon', () => {
  const icon = registry.resolveBlock({type: 405, label:'Memory output', textureIds:[427,427,427,427,427,427]});
  assert.equal(icon.key, 'activation');
});

test('explicit state texture selection does not apply an inferred plus-one rule', () => {
  assert.equal(registry.resolveBlock(null,{resolvedTextureId:428}).textureId, 428);
  assert.equal(registry.resolveBlock(null,{resolvedTextureId:427}).textureId, 427);
});

test('all six native face slots are handled without inferring a face order', () => {
  const ids = [427,429,433,435,437,439];
  for (let faceIndex=0;faceIndex<6;faceIndex++) {
    assert.equal(registry.resolveBlock({textureIds:ids},{faceIndex}).textureId,ids[faceIndex]);
  }
});

test('unknown symbol and texture identities remain unresolved', () => {
  assert.equal(registry.resolveSymbol('not-a-symbol'),null);
  assert.equal(registry.resolveTexture(99999),null);
});

test('invalid texture identifiers are rejected without coercion', () => {
  for (const id of ['435',null,NaN,Infinity,-1,1.5,2**60]) {
    assert.throws(() => registry.resolveTexture(id), TypeError);
  }
});

test('invalid sizes and labels are rejected', () => {
  for (const size of [0,7,4097,NaN,16.5,'32']) {
    assert.throws(() => registry.resolveSymbol('and',{size}), RangeError);
  }
  assert.throws(() => registry.resolveSymbol(4),TypeError);
  assert.throws(() => registry.resolveTexture(433,{label:9}),TypeError);
  assert.equal(registry.resolveTexture(433,{size:4096}).size,4096);
});

test('invalid faces and incomplete metadata are rejected', () => {
  for (const faceIndex of [-1,6,0.5,'0']) {
    assert.throws(() => registry.resolveBlock(null,{faceIndex,resolvedTextureId:427}), RangeError);
  }
  for (const block of [null,{}, {textureIds:[427]}, {textureIds:[427,427,427,427,427,NaN]}]) {
    assert.throws(() => registry.resolveBlock(block),TypeError);
  }
});

test('returned metadata and nested geometry cannot be mutated', () => {
  const icon=registry.resolveTexture(435);
  assert.throws(() => {icon.key='wrong';},TypeError);
  assert.throws(() => {icon.geometry.elements[0].attributes.d='M0 0';},TypeError);
  assert.throws(() => registry.keys.push('wrong'),TypeError);
});

test('inline SVG output preserves the drawing attributes and exposes a label', () => {
  const icon=registry.resolveTexture(435,{size:48,label:'OR output'});
  const svg=createLogicSvgElement(icon,{document:doc});
  assert.equal(svg.attributes.viewBox,'0 0 64 64');
  assert.equal(svg.attributes.width,'48');
  assert.equal(svg.attributes.color,icon.color);
  assert.equal(svg.attributes['aria-label'],'OR output');
  assert.equal(svg.children[0].attributes.d,icon.geometry.elements[0].attributes.d);
  assert.equal(svg.attributes['stroke-width'],'4');
});

test('repeated inline instances emit no duplicate title IDs or external references', () => {
  const icon=registry.resolveTexture(435);
  const all=[createLogicSvgElement(icon,{document:doc}),createLogicSvgElement(icon,{document:doc})];
  for (const svg of all) for (const element of walk(svg)) {
    assert.equal(element.attributes.id,undefined);
    assert.equal(element.attributes['aria-labelledby'],undefined);
    assert.equal(element.attributes.href,undefined);
  }
});

test('decorative SVG output is hidden from assistive label traversal', () => {
  const svg=createLogicSvgElement(registry.resolveSymbol('activation'),{document:doc,decorative:true});
  assert.equal(svg.attributes['aria-hidden'],'true');
  assert.equal(svg.attributes['aria-label'],undefined);
  assert.equal(svg.attributes.role,undefined);
});

test('forged descriptors and invalid DOM options cannot inject arbitrary SVG', () => {
  for (const value of [null,{}, {geometry:{elements:[{tag:'script'}]}}]) {
    assert.throws(() => createLogicSvgElement(value,{document:doc}),TypeError);
    assert.throws(() => serializeLogicSvg(value),TypeError);
  }
  const icon=registry.resolveTexture(435);
  assert.throws(() => createLogicSvgElement(icon,{document:{}}),TypeError);
  assert.throws(() => createLogicSvgElement(icon,{document:doc,className:1}),TypeError);
  assert.throws(() => createLogicSvgElement(icon,{document:doc,decorative:'yes'}),TypeError);
});

test('standalone exports are self-contained and escape host labels', () => {
  const svg=serializeLogicSvg(registry.resolveTexture(435,{label:'<script> & "\' \u0000\uD800 \uD83D\uDE80'}));
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes('&lt;script&gt;'));
  assert.ok(svg.includes('&amp;'));
  assert.ok(svg.includes('&quot;'));
  assert.ok(svg.includes('&apos;'));
  assert.ok(svg.includes('\uFFFD'));
  assert.ok(svg.includes('\uD83D\uDE80'));
  assert.ok(!svg.includes('<script>'));
  assert.ok(!svg.includes('<image'));
  assert.ok(!svg.includes('crispEdges'));
});

test('generated JSON and ES module manifests match', () => {
  const json=JSON.parse(readFileSync(new URL('../assets/icons/logic/manifest.json',import.meta.url),'utf8'));
  assert.deepEqual(json,LOGIC_SVG_MANIFEST);
});
