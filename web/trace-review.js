import {technical,translate} from './language.js';
/** @fileoverview Read-only signal comparisons and causal navigation over recorded dispatches. */
import {blockReference} from '/src/visual/BlockReference.js';

export function readReference(text,rail){
 const data=JSON.parse(text);
 if(!['starmade-logic-trace','starmade-logic-scenario-result'].includes(data?.format)||
    data.schemaVersion!==2||data.timeUnit!=='server-tick')throw Error('Unsupported trace format. Choose a Logic v2 trace or scenario result.');
 const final=data.format==='starmade-logic-trace'?data:data.final;
 if(final.railPreview!==rail)throw Error('Rail contacts and tick recordings cannot be compared.');
 const trace=data.trace;
 if(!Array.isArray(trace)||!trace.length||trace.length>20000||trace.length!==final.processed)
   throw Error('A complete trace of 1–20,000 events is required.');
 let previous=0;
 return trace.map((e,i)=>{
   if(e.dispatchIndex!==i+1||!Number.isSafeInteger(e.at)||e.at<previous||
      typeof e.blockId!=='string'||!e.blockId||typeof e.before?.active!=='boolean'||typeof e.after?.active!=='boolean')
     throw Error('Invalid event at step '+(i+1));
   previous=e.at;
   return {blockId:e.blockId,at:e.at,after:{active:e.after.active}};
 });
}

export function causalPath(events,current){
 const seen=new Set(),path=[];
 let missing=false;
 while(current){
   path.push(current);seen.add(current.event);
   if(current.cause===null)break;
   current=events.get(current.cause);
   if(!current||seen.has(current.event)){missing=true;break;}
 }
 return {path:path.reverse(),missing};
}

// Use the same ordinal, target, tick and digital-level criteria as the SVG.
export function compareSignals(old,now){
 const changes=[];
 for(let i=0;i<Math.max(old.length,now.length);i++){
   const a=old[i],b=now[i];
   if(!a||!b||a.blockId!==b.blockId||a.at!==b.at||a.after.active!==b.after.active)changes.push(i+1);
 }
 return changes;
}

export function createTraceReview(doc,host){
 const $=id=>doc.getElementById(id),tr=key=>translate(doc,key);
 const dialog=$('trace-dialog'),file=$('trace-file'),status=$('trace-status'),limit=50;
 let state,offset,request=0;
 function row(list,label,event){
   const el=doc.createElement(event?'button':'div');
   el.textContent=label;
   if(event)el.onclick=()=>{dialog.close();host.seek(event.dispatchIndex,event.blockId);};
   $(list).append(el);
 }
 function describe(e){
   if(!e)return '—';
   const name=state.names.get(e.blockId)??(tr('Unknown')+' '+e.blockId);
   return name+' · '+(e.after.active?'ON':'OFF')+(state.rail?'':' · '+e.at+' '+tr('ticks'));
 }
 function pages(){
   const {changes,reference,trace}=state;
   $('trace-deltas').replaceChildren();
   $('delta-page').hidden=changes.length<=limit;
   $('delta-less').disabled=offset===0;
   $('delta-more').disabled=offset+limit>=changes.length;
   $('delta-range').textContent=(offset+1)+'–'+Math.min(offset+limit,changes.length)+' / '+changes.length;
   for(const step of changes.slice(offset,offset+limit)){
     const now=trace[step-1];
     row('trace-deltas',step+'   '+describe(reference[step-1])+' → '+describe(now),now);
   }
 }
 function render(){
   const {events,current,effects,changes,reference,name}=state;
   const {path,missing}=causalPath(events,current);
   $('trace-path').replaceChildren();$('trace-effects').replaceChildren();
   if(!path.length)$('trace-path').textContent=translate(doc,'Select a playback step to follow its causes.');
   if(missing)row('trace-path',tr('Earlier cause unavailable'));
   for(const e of path){
     row('trace-path',e.dispatchIndex+'   '+describe(e)+' · '+e.kind,e);
   }
   for(const e of effects)row('trace-effects',e.dispatchIndex+'   '+describe(e)+' · '+e.kind,e);
   $('trace-children').hidden=!effects.length;
   $('trace-clear').disabled=!reference;
   status.textContent=reference?name+' · '+changes.length+' '+tr('differences')+' · '+tr('reference → current'):tr('Compare digital events by step, block, time and state.');
   offset=0;pages();
 }
 $('trace-review').onclick=()=>{ $('sim-pause').click();render();dialog.showModal(); };
 $('trace-close').onclick=()=>dialog.close();
 $('trace-load').onclick=()=>file.click();
 $('trace-clear').onclick=()=>{request++;host.replace(null,'');render();};
 $('delta-less').onclick=()=>{offset-=limit;pages();};
 $('delta-more').onclick=()=>{offset+=limit;pages();};
 file.onchange=async()=>{
   const [item]=file.files;file.value='';
   const key=++request;
   if(!item)return;
   try{
     if(item.size>16*1024*1024)throw Error('Trace exceeds 16 MiB.');
     const text=await item.text();
     if(key!==request)return;
     host.replace(readReference(text,state.rail),item.name);
     render();
   }catch(error){status.textContent=technical(doc,error);}
 };
 dialog.addEventListener('close',()=>request++);
 return {reset(){request++;},update(next){state=next;}};
}
