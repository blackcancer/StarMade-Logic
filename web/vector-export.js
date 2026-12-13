/** @fileoverview Send one SVG at a time to the isolated PDF converter. */
function sheetXml(sheet){
 const copy=sheet.cloneNode(true);
 const link=copy.querySelector('[data-project-qr]');
 link?.replaceWith(...link.childNodes);
 copy.setAttribute('width','100%');copy.setAttribute('height','100%');
 // Keep Latin and CJK runs on the same baseline using embedded fonts.
 for(const node of copy.querySelectorAll('text')){
  const parts=node.textContent.split(/([\u3000-\u30ff\u3400-\u9fff\uff01-\uffef]+)/u);
  if(parts.length<2)continue;
  node.replaceChildren();
  parts.forEach((value,i)=>{
   const span=document.createElementNS(copy.namespaceURI,'tspan');
   if(i%2)span.setAttribute('font-family','CJK');
   span.textContent=value;node.append(span);
  });
 }
 return new window.XMLSerializer().serializeToString(copy);
}

export async function vectorExport(sheets,[width,height],signal,{bytes,url},progress){
 const host=globalThis.STARMADE_LOGIC_HOST;
 const worker=new Worker(host?.vectorWorkerUrl??'/web/vector-worker.js',{type:host?.workerType??'module'});
 try{
  return await new Promise((resolve,reject)=>{
   let i=0;
   signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
   worker.onerror=event=>{event.preventDefault();reject(event);};
   worker.onmessage=({data})=>{
    try{
    if(data.error)reject(Error(data.error));
    else if(data.pdf)resolve(data.pdf);
    else if(i===sheets.length)worker.postMessage({finish:true});
    else{
     progress(i+1);
     worker.postMessage({svg:sheetXml(sheets[i++])});
    }
    }catch(error){reject(error);}
   };
   worker.postMessage({start:true,width,height,plan:{bytes,url}});
  });
 }finally{worker.terminate();}
}
