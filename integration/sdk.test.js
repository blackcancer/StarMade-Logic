/**
 * @fileoverview
 * Packaged real-SDK integration campaign; missing SDKs are failures, not skips.
 * These checks execute Decoder's real binary entry points and an independent minimal byte vector.
 * A writer/reader round trip is not an independent native-game qualification.
 *
 * @module sdk-integration-tests
 * @author InitSysRev
 */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {LogicDocument,SmtplAdapter,RuntimeState} from '../src/index.js';

/**
 * @param {object} template Decoded SDK template.
 * @returns {object} Known format fields with a consistent reserved-bits default.
 */
function semantic(template) {
  return {
    version:template.version,
    bounds:[template.minX,template.minY,template.minZ,template.maxX,template.maxY,template.maxZ],
    pieces:template.pieces.map(piece=>({...piece,extra:piece.extra??0})),
    connections:template.connections,texts:[...template.texts],
    filters:template.filters,production:template.production,
    productionLimits:template.productionLimits,fillUpFilters:template.fillUpFilters,
  };
}

test('real Decoder version-5 binary round trip preserves every supported metadata section',async()=>{
  const sdk=await loadDecoder(); const adapter=new SmtplAdapter(sdk);
  let document=LogicDocument.create('Real SDK contract probe').addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479);
  const [a,b]=document.snapshot().blocks;
  document=document.connect(a.id,b.id).setInitialText(b.id,'Initial\u0000 text \ud83d\ude80');
  const data=document.snapshot();
  data.filters=[{position:a.position,entries:[{type:5,count:3}]}];
  data.production=[{position:a.position,type:5}];
  data.productionLimits=[{position:a.position,limit:10}];
  data.fillUpFilters=[{position:a.position,entries:[{type:5,count:7}]}];
  document=new LogicDocument(data);
  const runtime=new RuntimeState(document); runtime.setText(b.id,'Transient only');
  const bytes=adapter.write(document); assert.equal(bytes[0],5);
  const decoded=sdk.parseSmtpl(bytes);
  assert.deepEqual(semantic(decoded),semantic(adapter.toTemplate(document)));
  assert.equal(adapter.read(bytes).snapshot().texts[0].initial,'Initial\u0000 text \ud83d\ude80');
});

test('independently specified SMTPL v5 bytes decode with the packaged real SDK',async()=>{
  const sdk=await loadDecoder();
  // Byte vector: version 5, origin bounds, one 405 block, HP 127, inactive,
  // orientation 0. Five zero section counts: connections, texts, filters,
  // production, production limits, plus fill-up filters (six total).
  const chunks=[Buffer.from([5]),Buffer.alloc(24),Buffer.from([0,0,0,1]),Buffer.alloc(12),Buffer.from([0x95,0xf9,0x03]),Buffer.alloc(24)];
  const bytes=Buffer.concat(chunks),decoded=sdk.parseSmtpl(bytes);
  assert.equal(decoded.version,5);assert.equal(decoded.pieces.length,1);
  assert.equal(decoded.pieces[0].type,405);assert.equal(decoded.pieces[0].hp,127);assert.equal(decoded.pieces[0].active,false);
  assert.deepEqual(sdk.writeSmtpl(decoded),bytes);
});

test('actual packaged renderer bundle exposes native workbench and local asset factories',async()=>{
  const {runInNewContext}=await import('node:vm');
  const scope={console,URL,TextEncoder,TextDecoder};
  const text=await readFile(new URL('../web/native/bundle.js',import.meta.url),'utf8');
  runInNewContext(text,scope,{timeout:10000});
  assert.equal(typeof scope.SML_NATIVE3D_FACTORY,'function');
  assert.equal(typeof scope.SML_NATIVE_ASSETS_FROM_FILES,'function');
  // This tests bundle execution. Actual shader/GPU tests run separately in browser-native.py.
});

test('all packaged runtime digests match the shipped runtime files',async()=>{
  const {createHash}=await import('node:crypto');
  const checks=JSON.parse(await readFile(new URL('../vendor/runtime/checksums.json',import.meta.url),'utf8'));
  for(const [name,expected] of Object.entries(checks)){
    const actual=createHash('sha256').update(await readFile(new URL('../'+name,import.meta.url))).digest('hex');assert.equal(actual,expected,name);
  }
});
