/** @fileoverview One active file read per workbench. A cancelled read never commits a document. */
import {LogicDocument} from '../src/model/LogicDocument.js';
import {readProject} from '../src/adapters/ProjectFile.js';
import {MAX_PROJECT_BYTES} from '../src/core/validation.js';
import {translate} from './language.js';

export function fileImport(doc,readNative,status,revision){
 const $=id=>doc.getElementById(id),tr=key=>translate(doc,key);
 const panel=$('import-task'),meter=$('import-meter'),label=$('import-label');
 let cancel,serial=0;
 $('cancel-import').onclick=()=>{
  cancel();
  status(tr('Import cancelled'));
 };
 function large(file,native){
  const host=globalThis.STARMADE_LOGIC_HOST;
  const worker=new Worker(host?.importWorkerUrl??'/web/import-worker.js',{type:host?.workerType??'module'});
  meter.max=file.size;meter.value=0;
  label.textContent=tr('Reading')+' · '+file.name;
  panel.hidden=false;
  return new Promise((resolve,reject)=>{
   function done(error,result){
    if(cancel!==abort)return;
    cancel=null;
    worker.terminate();
    panel.hidden=true;
    if(error)reject(error);
    else resolve(result);
   }
   function abort(){done(new DOMException('Cancelled','AbortError'));}
   cancel=abort;
   worker.onmessage=({data})=>{
    if(cancel!==abort)return;
    if(data.loaded){
     meter.value=data.loaded;
     label.textContent=tr('Reading')+' '+Math.floor(100*data.loaded/file.size)+'% · '+file.name;
    }else if(data.decoding){
     meter.removeAttribute('value');
     label.textContent=tr('Decoding')+' · '+file.name;
    }else if(data.error)done(Object.assign(Error(data.error),{code:data.code}));
    else done(null,data.project);
   };
   worker.onerror=e=>{e.preventDefault();done(Error(tr('Import failed')));};
   try{worker.postMessage({file,native});}catch(error){done(error);}
  });
 }
 return async(file,native)=>{
  if(file.size>MAX_PROJECT_BYTES)throw Error('File exceeds 64 MiB.');
  cancel?.();
  const ticket=++serial,before=revision();
  let parsed;
  if(file.size>=65536)parsed=await large(file,native);
  else parsed=native?await readNative(new Uint8Array(await file.arrayBuffer()),file.name):readProject(await file.text());
  if(ticket!==serial)throw new DOMException('Superseded','AbortError');
  if(before!==revision())throw Error('Document changed during import. Open the file again to avoid replacing newer work.');
  return parsed instanceof LogicDocument?parsed:new LogicDocument(parsed);
 };
}
