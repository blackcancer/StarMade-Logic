/**
 * @fileoverview Compatibility command for the now-packaged native SDK runtimes.
 * No repositories, sibling projects, network resources or game assets are changed.
 * @module verify-packaged-sdks
 */
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadDecoder} from './load-decoder.mjs';
await loadDecoder();
const checks=JSON.parse(await readFile(new URL('../vendor/runtime/checksums.json',import.meta.url),'utf8'));
for(const [name,expected] of Object.entries(checks)){
  const data=await readFile(new URL('../'+name,import.meta.url));
  if(createHash('sha256').update(data).digest('hex')!==expected)throw new Error('Runtime checksum mismatch: '+name);
}
console.log('Decoder and renderer are already packaged and verified. No SDK installation is required.');
