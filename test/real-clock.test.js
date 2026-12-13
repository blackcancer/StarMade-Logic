/** @fileoverview Regression checks for the user-supplied Arkahys 10 Hz SMTPL fixture. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {SmtplAdapter,analyzeCircuit,LogicSimulator,defaultRailClock} from '../src/index.js';

const fixture = new URL('./fixtures/arkahys-10hz-clock.smtpl',import.meta.url);
const checksum = '6a1d1934978ac195490d8e5bd3bd68f9417fd4a36cbe3d2cfebab6660da892ec';

test('Arkahys clock imports and exports losslessly with native decoder',async()=>{
  const bytes = await readFile(fixture);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),checksum);
  const adapter = new SmtplAdapter(await loadDecoder());
  const document = adapter.read(new Uint8Array(bytes));
  assert.equal(document.blockCount,22);
  assert.equal(document.getEdges().length,25);
  assert.deepEqual(document.snapshot().bounds,{min:{x:49,y:20,z:24},max:{x:54,y:20,z:27}});
  assert.deepEqual(Object.fromEntries([...new Set(document.snapshot().blocks.map(block=>block.type))]
    .map(type=>[type,document.snapshot().blocks.filter(block=>block.type===type).length])),
    {405:1,407:4,409:4,410:4,662:4,666:4,672:1});
  assert.equal(document.snapshot().blocks.filter(block=>block.active).length,8);
  assert.deepEqual(defaultRailClock().snapshot(),document.rename('Rail clock').snapshot());
  assert.deepEqual(Buffer.from(adapter.write(document)),bytes);
});

test('Arkahys clock requires rail and docking state before any 10 Hz claim',async()=>{
  const adapter = new SmtplAdapter(await loadDecoder());
  const document = adapter.read(new Uint8Array(await readFile(fixture)));
  const report = analyzeCircuit(document);
  assert.deepEqual(report.rail.cycles,[['n6','n7','n13','n12']]);
  assert.deepEqual(report.rail.links.map(link=>[link.from,link.to,link.direction]),[
    ['n6','n7','right'],['n7','n13','front'],['n12','n6','back'],['n13','n12','left']]);
  assert.deepEqual(report.rail.controllers,[{id:'n1',railIds:['n6','n13','n7','n12'],activeActivators:0,activators:1}]);
  assert.equal(report.canSimulate,false);
  assert.equal(report.diagnostics.filter(item=>item.code==='E_UNSUPPORTED_BLOCK').length,5);
  assert.ok(report.diagnostics.some(item=>item.blockId==='n1' && item.message.includes('Rail Speed Controller')));
  assert.ok(report.diagnostics.some(item=>item.blockId==='n6' && item.message.includes('Rail Basic')));
  const simulator = new LogicSimulator(document);
  assert.equal(simulator.status,'blocked');
  assert.throws(()=>simulator.send('n14',true),error=>error.code==='E_UNSUPPORTED');
});

test('rail path follows orientation and rejects a broken or outward-facing link',async()=>{
  const adapter = new SmtplAdapter(await loadDecoder());
  const document = adapter.read(new Uint8Array(await readFile(fixture)));
  const reversed = analyzeCircuit(document.updateBlock('n7',{orientation:12})).rail;
  assert.equal(reversed.cycles.length,0);
  assert.equal(reversed.links.some(link=>link.from==='n7' && link.to==='n13'),false);
  const wrongFace = analyzeCircuit(document.updateBlock('n7',{orientation:2})).rail;
  assert.equal(wrongFace.cycles.length,0);
  assert.equal(wrongFace.links.some(link=>link.from==='n6' && link.to==='n7'),false);
  const shared=document.connect('n6','n18');
  assert.equal(analyzeCircuit(shared,{railPreview:true}).canSimulate,false);
});
