/** @fileoverview Private regression fixtures downloaded from StarMade Dock Logic resources. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {SmtplAdapter,analyzeCircuit,LogicSimulator} from '../src/index.js';

const cases=[
  ['airlock-controller.smtpl',70,98,true],
  ['7-segment-decoder.smtpl',71,195,false],
  ['1-bit-memory.smtpl',1871,7753,false],
];

test('three independent public Logic templates import and reexport byte-identically',async()=>{
  const adapter=new SmtplAdapter(await loadDecoder());
  for(const [name,blocks,edges,canSimulate] of cases){
    const bytes=new Uint8Array(await readFile(new URL(`./fixtures/starmadedock/${name}`,import.meta.url)));
    const document=adapter.read(bytes,name);
    assert.equal(document.blockCount,blocks,name);
    assert.equal(document.getEdges().length,edges,name);
    assert.equal(analyzeCircuit(document).canSimulate,canSimulate,name);
    assert.equal(Buffer.from(adapter.write(document)).equals(Buffer.from(bytes)),true,name);
  }
});

test('airlock button drives a bounded complete ideal signal trace',async()=>{
  const adapter=new SmtplAdapter(await loadDecoder());
  const bytes=new Uint8Array(await readFile(new URL('./fixtures/starmadedock/airlock-controller.smtpl',import.meta.url)));
  const simulator=new LogicSimulator(adapter.read(bytes));
  simulator.send('n1',true);
  while(simulator.pending && simulator.processed<500)simulator.advance({maxEvents:128});
  assert.equal(simulator.status,'idle');
  assert.equal(simulator.processed,211);
  assert.equal(simulator.time,168);
  assert.equal(simulator.fault(),null);
  assert.equal(simulator.snapshot().nativeGameQualified,false);
});

test('dense imports reserve independent lanes without changing native coordinates',async()=>{
  const sdk=await loadDecoder(),bytes=await readFile(new URL('./fixtures/starmadedock/airlock-controller.smtpl',import.meta.url));
  const doc=new SmtplAdapter(sdk).read(bytes),blocks=doc.snapshot().blocks;
  const {routeSchematicWires}=await import('../src/visual/SchematicRouting.js');
  const {routes}=routeSchematicWires(blocks,doc.getEdges(),120,72);
  assert.equal(routes.length,98);
  assert(routes.every(route=>!route.unrouted));
  assert.deepEqual(blocks.map(b=>b.position),sdk.parseSmtpl(bytes).pieces.map(({x,y,z})=>({x,y,z})));
});
