/** @fileoverview Load the packaged, checksum-checked real Decoder runtime. @module load-decoder */
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {LogicError} from '../src/core/LogicError.js';
let cached;
/** @returns {Promise<object>} Decoder's actual SMTPL public contract. @throws {LogicError} For missing or altered runtime. */
export async function loadDecoder(){
  if(!cached)cached=(async()=>{
    try{
      const file=new URL('../vendor/runtime/decoder.js',import.meta.url);
      const checks=JSON.parse(await readFile(new URL('../vendor/runtime/checksums.json',import.meta.url),'utf8'));
      const sha=createHash('sha256').update(await readFile(file)).digest('hex');
      if(checks['vendor/runtime/decoder.js']!==sha)throw new Error('Decoder runtime checksum mismatch');
      return await import(file.href);
    }catch(error){cached=undefined;throw new LogicError('E_DEPENDENCY',`Packaged Decoder unavailable: ${error.message}`);}
  })();
  return cached;
}
