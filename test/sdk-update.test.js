/** @fileoverview Browser SDK compatibility and packaged template round trip. */
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import {isAscii} from 'node:buffer';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import browser,{isAscii as ascii} from '../scripts/browser-buffer.js';

test('Decoder byte helpers agree with Node on native byte order and sliced input',()=>{
 assert.equal(browser.endianness(),os.endianness());
 assert.equal(browser.endianness(Uint8Array.of(0,1).buffer),'BE');assert.equal(browser.endianness(Uint8Array.of(1,0).buffer),'LE');
 const bytes=Uint8Array.of(255,0,65,127,128);
 for(const sample of [bytes,bytes.subarray(1,4),bytes.subarray(4),bytes.subarray(0,0)])assert.equal(ascii(sample),isAscii(sample));
});
test('packaged browser Decoder reads and writes the native Rail Clock',async()=>{
 const context={Uint8Array,ArrayBuffer,TextDecoder,TextEncoder};
 runInNewContext(await readFile('web/native/decoder.js','utf8'),context);
 const sdk=context.SML_BROWSER_DECODER;
 const template=sdk.parseSmtpl(new Uint8Array(await readFile('test/fixtures/arkahys-10hz-clock.smtpl')));
 assert.equal(template.pieces.length,22);
 assert.equal(sdk.parseSmtpl(sdk.writeSmtpl(template)).pieces.length,22);
});

test('Node 24 and both SDK versions agree across builds and packaged distributions',async()=>{
 const json=async path=>JSON.parse(await readFile(path,'utf8'));
 const {references}=await json('references.lock.json');
 assert.equal((await json('package.json')).engines.node,'>=24.0.0');
 assert.equal((await readFile('.nvmrc','utf8')).trim(),'24');
 for(const name of ['validate','packages']){
  assert.match(await readFile('.github/workflows/'+name+'.yml','utf8'),/node-version: ['"]24['"]/);
 }
 for(const [sdk,version] of [[references.decoder,'2.5.2'],[references.renderer,'1.4.2']]){
  assert.equal(sdk.version,version);
  assert.equal((await json(sdk.directory+'/package.json')).version,version);
  assert.match(sdk.integrity,/^sha512-[A-Za-z0-9+/]{86}==$/);
 }
});
