/** @fileoverview Electrical schematic contacts, routing and bounded rendering. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {defaultRailClock,exportSchematicSvg,SmtplAdapter,LogicDocument} from '../src/index.js';
import {schematicSymbol,schematicContacts} from '../src/visual/SchematicSymbols.js';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';

test('every supported type has a distinct schematic glyph and unknown types retain numeric identity',()=>{
  const types=[405,408,409,410,667,407,406,666,479,979,662,672];
  const symbols=types.map(schematicSymbol);
  assert.equal(new Set(symbols.map(symbol=>symbol.kind)).size,types.length);
  for(const symbol of symbols)assert.match(symbol.markup,/<(?:path|circle|rect)/);
  assert.deepEqual(schematicSymbol(65535),{kind:'component',markup:'<rect x="10" y="5" width="56" height="31" rx="2"/><text x="38" y="26" text-anchor="middle" stroke="none" fill="currentColor" font-size="12" font-family="monospace">#65535</text>'});
});

test('every native link ends on the single logical input contact without an external collector',()=>{
  const document=defaultRailClock(),blocks=document.snapshot().blocks,edges=document.getEdges();
  const routing=routeSchematicWires(blocks,edges,120,72),svg=exportSchematicSvg(document);
  assert.equal(routing.routes.length,edges.length);
  for(const block of blocks){
    const pins=routing.inputs.get(block.id);
    const contact=schematicContacts(block.type);
    assert.deepEqual(pins,[{edgeId:null,x:block.layout.x+contact.input,y:block.layout.y+contact.y}]);
    for(const edge of edges.filter(edge=>edge.targetId===block.id)){
      const wire=routing.routes.find(route=>route.edgeId===edge.id);
      assert.deepEqual(wire.points.at(-1),{x:pins[0].x,y:pins[0].y});
    }
  }
  assert.equal((svg.match(/data-port="input"/g)??[]).length,blocks.length);
  assert.equal((svg.match(/data-port="output"/g)??[]).length,blocks.length);
  assert.doesNotMatch(svg,/data-input-collector|data-input-junction/,'No T-shaped collector or additional input points');
  for(const id of ['n14','n15','n16','n17'])assert.equal(routing.inputs.get(id).length,1);
  assert.match(svg,/data-port="input"[^>]*transform="translate\(20,/);
  assert.match(svg,/data-port="output" transform="translate\(100,41\)"/);
  assert.match(svg,/data-port-hit="true" r="10"/);
  assert.equal((svg.match(/data-wire="true"/g)??[]).length,edges.length);
  assert.doesNotMatch(svg,/data-junction=/,'Native relationships must not imply an electrical junction');
  assert.equal((svg.match(/data-wire-arrow="true"/g)??[]).length,edges.length);
  assert.equal((svg.match(/data-bridge-count="0"/g)??[]).length,25);
});

test('the legacy eight-column placement still draws bridges at cable crossings',()=>{
  const legacy=defaultRailClock().snapshot();
  legacy.blocks.forEach((b,i)=>{b.layout={x:(i%8)*210,y:Math.floor(i/8)*115};});
  const svg=exportSchematicSvg(new LogicDocument(legacy));
  assert.equal((svg.match(/data-wire="true"/g)??[]).length,25);
  assert((svg.match(/data-bridge-count="[1-9]/g)??[]).length>0);
});

test('large imported circuits remain importable and receive an explicit SVG summary',async()=>{
  const adapter=new SmtplAdapter(await loadDecoder());
  const bytes=new Uint8Array(await readFile(new URL('./fixtures/starmadedock/1-bit-memory.smtpl',import.meta.url)));
  const document=adapter.read(bytes,'1-bit-memory.smtpl'),svg=exportSchematicSvg(document);
  assert.equal(document.blockCount,1871);assert.equal(document.getEdges().length,7753);
  assert.match(svg,/data-routing-detail="summary"/);
  assert.match(svg,/1871 blocks · 7753 connections/);
  assert.match(svg,/Detailed schematic is limited to 300 connections/);
  assert.ok(!svg.includes('data-wire='));
});

test('separate routes do not acquire a bridge merely because their X spans overlap',()=>{
  const blocks=[
    {id:'a',layout:{x:0,y:0}},{id:'b',layout:{x:420,y:130}},
    {id:'c',layout:{x:-100,y:400}},{id:'d',layout:{x:500,y:400}},
  ];
  const edges=[{id:'ab',controllerId:'a',targetId:'b'},{id:'cd',controllerId:'c',targetId:'d'}];
  const result=routeSchematicWires(blocks,edges,120,72);
  assert.equal(result.routes.length,2);
  assert.equal(result.routes[1].bridges,0);
});

test('a route with aligned grid endpoints advances vertically until reaching its target',()=>{
  const blocks=[{id:'a',layout:{x:0,y:0}},{id:'b',layout:{x:136,y:200}}];
  const result=routeSchematicWires(blocks,[{id:'ab',controllerId:'a',targetId:'b'}],120,72);
  assert.equal(result.routes.length,1);
  assert.equal(result.routes[0].points.at(-1).x,156);
});

test('an obstructed input remains explicitly unrouted instead of drawing through another symbol',()=>{
  const blocks=[
    {id:'a',layout:{x:0,y:0}},{id:'b',layout:{x:300,y:0}},
    {id:'c',layout:{x:274,y:0}},
  ];
  const result=routeSchematicWires(blocks,[{id:'ab',controllerId:'a',targetId:'b'}],120,72);
  assert.equal(result.routes[0].unrouted,true);assert.equal(result.routes[0].path,'');
  let document=LogicDocument.create('Obstructed contact');
  for(let i=0;i<blocks.length;i++)document=document.addBlock({x:i,y:0,z:0},407).updateBlock('n'+(i+1),{layout:blocks[i].layout});
  document=document.connect('n1','n2');const svg=exportSchematicSvg(document);
  assert.match(svg,/data-routing-error=/);assert.match(svg,/Unrouted connection/);assert(!svg.includes('data-wire=')&&!svg.includes('data-wire-halo='));
});

test('small buttons and activators use the same physical contacts and glyph families',()=>{
 assert.deepEqual(schematicSymbol(399),schematicSymbol(666));
 assert.deepEqual(schematicSymbol(993),schematicSymbol(405));
});
