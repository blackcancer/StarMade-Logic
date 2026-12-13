/** @fileoverview Independent SHA-256 known-answer, padding, subarray and budget checks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {snapshotSha256} from '../src/core/SnapshotHash.js';
const encode=value=>new TextEncoder().encode(value);
test('snapshot SHA-256 matches published empty and abc digests',()=>{
 assert.equal(snapshotSha256(encode('')),'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
 assert.equal(snapshotSha256(encode('abc')),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});
test('all padding boundaries and UTF-8 content agree with independent node crypto',()=>{
 for(const n of [1,2,7,31,55,56,57,63,64,65,111,112,127,128,129,1024,4096,65535,1000000]){
  const data=Uint8Array.from({length:n},(_,i)=>(i*73+19)%256);
  assert.equal(snapshotSha256(data),createHash('sha256').update(data).digest('hex'),'length='+n);
 }
 const unicode=encode('Énergie\0\r\n🛠\ud800');assert.equal(snapshotSha256(unicode),createHash('sha256').update(unicode).digest('hex'));
});
test('subarray hashing respects offsets and leaves source bytes untouched',()=>{
 const data=Uint8Array.from({length:200},(_,i)=>i),before=data.slice();
 assert.equal(snapshotSha256(data.subarray(7,193)),createHash('sha256').update(data.subarray(7,193)).digest('hex'));
 assert.deepEqual(data,before);
});
test('snapshot hash handles exact budget and rejects invalid or excessive input',()=>{
 const data=new Uint8Array(4*1024*1024);
 assert.equal(snapshotSha256(data),createHash('sha256').update(data).digest('hex'));
 assert.throws(()=>snapshotSha256(new Uint8Array(data.length+1)),RangeError);
 for(const bad of [null,'abc',[],new ArrayBuffer(1),new Uint16Array(1)])assert.throws(()=>snapshotSha256(bad),TypeError);
});
