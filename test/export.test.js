/** @fileoverview Construction schedule accuracy and exported text escaping tests. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LogicDocument,constructionRows,exportBlocksCsv,exportConnectionsCsv,exportSchematicSvg } from '../src/index.js';
import { escapeXml } from '../src/export/ConstructionPlan.js';
import { fixture } from './helpers.js';

test('construction schedule uses physical coordinates, not schematic layout',()=>{
  const document=fixture().updateBlock('n1',{layout:{x:5000,y:6000}});
  assert.equal(constructionRows(document)[0].x,0); assert.equal(constructionRows(document)[1].text,'Status: ');
  assert.equal(constructionRows(document)[0].text,null);
  const csv=exportBlocksCsv(document); assert.ok(csv.startsWith('\uFEFF')); assert.ok(csv.includes('"HasText"')); assert.ok(!csv.includes('5000'));
});

test('CSV strings are quoted and protected against spreadsheet formulas',()=>{
  const document=fixture().updateBlock('n1',{label:'=HYPERLINK("bad")'}).setInitialText('n2','\n@SUM(1,2)');
  const csv=exportBlocksCsv(document); assert.ok(csv.includes('"\'=HYPERLINK(""bad"")"')); assert.ok(csv.includes('"\'\n@SUM(1,2)"'));
});

test('connection export preserves direction and external endpoints',()=>{
  const data=fixture().snapshot(); data.connections.push({id:'outside',target:{x:-1,y:0,z:0},controllers:[{id:'link',position:{x:-2,y:0,z:0}}]});
  const csv=exportConnectionsCsv(new LogicDocument(data)); assert.ok(csv.includes('"n4","n1","0","0","0","n2","2","0","0"'));
  assert.ok(csv.includes('"link","EXTERNAL","-2","0","0","EXTERNAL","-1","0","0"'));
});

test('SVG safely escapes malicious labels, names and initial text',()=>{
  const document=fixture().rename('<script>bad</script>').updateBlock('n1',{label:'<img onerror="bad">',active:true}).setInitialText('n2','<&"\'>');
  const svg=exportSchematicSvg(document); assert.ok(!svg.includes('<script>')); assert.ok(!svg.includes('<img'));
  assert.ok(svg.includes('&lt;script&gt;')); assert.ok(svg.includes('data-wire="true"')); assert.ok(svg.includes('data-block-id="n1"'));
  assert.equal(escapeXml('&<>"\''),'&amp;&lt;&gt;&quot;&apos;');
});

test('SVG includes self-feedback and every kind of external connection',()=>{
  const data=fixture().connect('n1','n1').snapshot();
  data.connections.push({id:'g1',target:{x:8,y:0,z:0},controllers:[{id:'e1',position:{x:0,y:0,z:0}}]});
  data.connections.push({id:'g2',target:{x:0,y:0,z:0},controllers:[{id:'e2',position:{x:8,y:0,z:0}}]});
  data.connections.push({id:'g3',target:{x:8,y:0,z:0},controllers:[{id:'e3',position:{x:9,y:0,z:0}}]});
  const svg=exportSchematicSvg(new LogicDocument(data)); assert.ok(svg.includes('EXTERNAL')); assert.ok(svg.includes('External connection e3'));
  assert.ok(exportSchematicSvg(LogicDocument.create()).includes('<svg'));
});

test('export input validation fails explicitly',()=>{
  for(const exporter of [constructionRows,exportBlocksCsv,exportConnectionsCsv,exportSchematicSvg]) assert.throws(()=>exporter({}));
});

test('SVG replaces forbidden XML characters without modifying persisted Display text',()=>{
  const source=LogicDocument.create().addBlock({x:0,y:0,z:0},479);
  const id=source.snapshot().blocks[0].id;
  const raw='NUL\u0000 surrogate\ud800 noncharacter\uffff';
  const value=source.setInitialText(id,raw);
  const svg=exportSchematicSvg(value);
  assert.ok(!svg.includes('\u0000')); assert.ok(!svg.includes('\ud800')); assert.ok(!svg.includes('\uffff'));
  assert.equal(value.initialText(id),raw);
});
