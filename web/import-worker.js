/** @fileoverview Chunked local imports. Terminating this worker also interrupts synchronous SDK decoding. */
import './native/decoder.js';
import {SmtplAdapter} from '../src/adapters/SmtplAdapter.js';
import {readProject} from '../src/adapters/ProjectFile.js';
import {MAX_PROJECT_BYTES} from '../src/core/validation.js';

self.onmessage=async({data:{file,native}})=>{
 try{
  if(file.size>MAX_PROJECT_BYTES)throw Error('File exceeds 64 MiB.');
  const bytes=new Uint8Array(file.size);
  for(let offset=0;offset<file.size;){
   const end=Math.min(offset+524288,file.size);
   bytes.set(new Uint8Array(await file.slice(offset,end).arrayBuffer()),offset);
   offset=end;
   self.postMessage({loaded:end});
  }
  self.postMessage({decoding:true});
  const doc=native?new SmtplAdapter(globalThis.SML_BROWSER_DECODER).read(bytes,file.name):readProject(new TextDecoder().decode(bytes));
  self.postMessage({project:doc.readOnly()});
 }catch(error){self.postMessage({error:error.message,code:error.code});}
};
