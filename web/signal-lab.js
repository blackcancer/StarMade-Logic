import {translate} from './language.js';
import {icon} from './interface-icons.js';
/** @fileoverview Probe selection and time measurements over immutable dispatch records. */
import {SERVER_TICK_MILLISECONDS} from '/src/simulation/BehaviorRegistry.js';
import {blockReference} from '/src/visual/BlockReference.js';

import {createTraceReview,compareSignals} from './trace-review.js';

const changed=e=>e.before.active!==e.after.active;
function timing(period,width,tr){
 return 'T '+period+' '+tr('ticks')+' · '+Number((100*width/period).toFixed(2))+'% '+tr('high')+' · '+Number((1000/(period*SERVER_TICK_MILLISECONDS)).toPrecision(4))+' Hz';
}

// Only inspect the proven repeating interval. Its last transition wraps to
// the first, which can be a falling edge. Never append events to the trace.
export function cycleSignal(trace,id,cycle,tr=key=>key){
 if(cycle?.status!=='cycle'||!(cycle.periodTicks>0))return '';
 const start=cycle.transientSteps,end=start+cycle.periodSteps;
 if(end>trace.length||trace.slice(start,end).some((entry,i)=>entry.dispatchIndex!==start+i+1))return '';
 const edges=trace.slice(start,end).filter(e=>e.blockId===id&&changed(e));
 if(!edges.length||edges.length%2)return '';
 const period=cycle.periodTicks/(edges.length/2);
 const highs=[],lows=[];
 for(let i=0;i<edges.length;i++){
   const event=edges[i],next=edges[i+1];
   const duration=(next?next.at:edges[0].at+cycle.periodTicks)-event.at;
   (event.after.active?highs:lows).push(duration);
 }
 if(highs.length!==lows.length||highs.some(n=>n!==highs[0])||lows.some(n=>n!==lows[0]))return tr('irregular');
 return timing(period,highs[0],tr);
}

export function measureSignal(trace,id,rail,a,b,tr=key=>key){
 const start=Math.min(a,b),end=Math.max(a,b);
 if(end>trace.length||trace.slice(0,end).some((entry,i)=>entry.dispatchIndex!==i+1))return tr('Incomplete trace');
 if(rail)return (end-start)+' '+tr('steps · rail contacts');
 const time=step=>step===0?0:trace[step-1].at;
 const duration=(time(end)-time(start))+' '+tr('ticks');
 const edges=trace.slice(Math.max(0,start-1),end).filter(e=>e.blockId===id&&changed(e));
 const rises=edges.filter(e=>e.after.active);
 if(rises.length<2)return duration;
 const period=rises[1].at-rises[0].at;
 const widths=edges.slice(edges.indexOf(rises[0]),edges.indexOf(rises.at(-1))).filter(e=>!e.after.active).map((e,i)=>e.at-rises[i].at);
 if(widths.length!==rises.length-1||!period||rises.some((e,i)=>e.at!==rises[0].at+i*period)||widths.some(w=>w!==widths[0]))return duration+' · '+tr('irregular');
 return duration+' · '+timing(period,widths[0],tr);
}

export function createSignalLab(doc,host){
 const $=id=>doc.getElementById(id),tr=key=>translate(doc,key);
 const filter=$('signal-filter'),search=$('signal-search');
 const causeIcon=icon(doc,'cause');
 const pageSize=24;
 let offset,visible,ordered,gesture;
 const panel=$('diagram');
 function page(start){offset=start;redraw();}
 $('signals-prev').onclick=()=>page(Math.max(0,offset-pageSize));
 $('signals-next').onclick=()=>page(offset+pageSize);
 let pins,order,reference,referenceRail,name,a,b,lanes,trace,selected,cursor,cache;
 function replace(value,title){reference=value;referenceRail=cache.settings.rail;name=title;redraw();}
 const review=createTraceReview(doc,{seek:host.seek,replace});
 function redraw(){cache=null;host.redraw();}
 function reset(state={pins:[],order:[],filter:'all',search:'',reference:null,name:'',a:null,b:null}){
   cancelMove();
   offset=state.offset??0;selected=state.selected;review.reset();name=state.name;referenceRail=state.referenceRail;cache=null;pins=new Set(state.pins);order=state.order;reference=state.reference;a=state.a;b=state.b;
   filter.value=state.filter;search.value=state.search;
 }
 reset();
 function save(){return {offset,selected,pins:[...pins],order,filter:filter.value,search:search.value,reference,referenceRail,name,a,b};}
 // Reorder only the displayed slots, leaving filtered-out lanes in place.
 function move(id,to){
   const next=visible.slice();
   next.splice(visible.indexOf(id),1);next.splice(to,0,id);
   const included=new Set(next);
   let i=0;
   order=ordered.map(key=>included.has(key)?next[i++]:key);
   page(Math.floor(to/pageSize)*pageSize);
 }
 $('lane-up').onclick=()=>move(selected,visible.indexOf(selected)-1);
 $('lane-down').onclick=()=>move(selected,visible.indexOf(selected)+1);
 function cancelMove(){
   if(!gesture)return;
   const {pointer,row,target}=gesture;
   gesture=null;
   delete row.dataset.moving;
   if(target)delete target.dataset.drop;
   if(panel.hasPointerCapture(pointer))panel.releasePointerCapture(pointer);
 }
 function beginMove(event,row){
   if(gesture||!event.target.closest('rect,text'))return;
   gesture={pointer:event.pointerId,row,start:event.clientY};
   panel.setPointerCapture(event.pointerId);
   event.preventDefault();
 }
 panel.addEventListener('pointermove',event=>{
   if(!gesture||gesture.pointer!==event.pointerId)return;
   const {start,row,target}=gesture;
   if(target)delete target.dataset.drop;
   gesture.target=null;
   if(Math.abs(event.clientY-start)<4)return;
   row.dataset.moving='';
   const items=[...panel.querySelectorAll('[data-signal-lane]')];
   const index=items.findIndex(item=>event.clientY<=item.querySelector('rect').getBoundingClientRect().bottom+3);
   const over=items.at(index);
   if(row===over)return;
   gesture.target=over;
   over.dataset.drop=items.indexOf(over)<items.indexOf(row)?'before':'after';
 });
 panel.addEventListener('pointerup',event=>{
   if(!gesture||gesture.pointer!==event.pointerId)return;
   const {row,target}=gesture;
   cancelMove();
   if(target)move(row.dataset.blockId,visible.indexOf(target.dataset.blockId));
 });
 for(const type of ['lostpointercapture','pointercancel'])panel.addEventListener(type,event=>{if(gesture?.pointer===event.pointerId)cancelMove();});
 doc.addEventListener('keydown',event=>{if(event.key==='Escape')cancelMove();});
 filter.onchange=search.oninput=()=>page(0);
 function toggle(id){
   if(pins.has(id))pins.delete(id);else pins.add(id);
   redraw();
 }
 $('probe-pin').onclick=()=>toggle(selected);
 $('measure-a').onclick=()=>{a=cursor;redraw();};
 $('measure-b').onclick=()=>{b=cursor;redraw();};
 $('measure-clear').onclick=()=>{a=b=null;redraw();};
 $('signal-freeze').onclick=()=>replace(reference?null:trace,'Current recording');
 function update(document,snapshot,id){
   cursor=snapshot?.cursor??0;
   // A physical edit can switch a project between rail contacts and tick time.
   if(reference&&snapshot&&referenceRail!==!!snapshot.railPreview){reference=null;cache=null;}
   const members=filter.value==='selection'?host.selection():null;
   const key=members&&JSON.stringify([...members]);
   if(!cache||cache.lang!==doc.documentElement.lang||cache.key!==key||cache.document!==document||cache.trace!==snapshot?.trace||selected!==id){
     cache=prepare(document,snapshot,id,members);cache.key=key;cache.lang=doc.documentElement.lang;
   }
   const {edges,events,byStep,settings}=cache;
   const current=byStep.get(cursor);
   const parent=events.get(current?.cause);
   function jump(name,event){
     const button=$(name);button.disabled=!event;
     button.onclick=()=>host.seek(event.dispatchIndex,event.blockId);
   }
   jump('edge-prev',edges.findLast(event=>event.dispatchIndex<cursor));
   jump('edge-next',edges.find(event=>event.dispatchIndex>cursor));
   jump('signal-cause',parent);
   $('signal-cause').replaceChildren(causeIcon,parent?blockReference(document.block(parent.blockId)):tr('Cause'));
   review.update({trace,current,events,reference,name,rail:settings.rail,names:cache.names,
     effects:cache.children.get(current?.event)??[],changes:cache.changes});
   return settings;
 }
 // Keep the ruler in the same coordinate system as the traces and their seek targets.
 let ruler,canvas,pitch=0,anchor,scrolling=false;
 function pin(){
   ruler.setAttribute('transform','translate(0 '+(Math.max(0,panel.scrollTop/pitch-offset)*48)+')');
 }
 function size(svg,scale){
   const next=48*scale;
   if(!next){
     pitch=0;canvas=null;
     panel.style.removeProperty('--lane-tail');
     svg.style.marginTop='';
     ruler?.removeAttribute('transform');
     return;
   }
   const row=anchor??(canvas===svg?panel.scrollTop/pitch:offset);
   anchor=null;
   if(canvas!==svg){
     canvas=svg;
     ruler=svg.querySelector('[data-ruler]');
     if(!ruler){
       ruler=doc.createElementNS(svg.namespaceURI,'g');
       ruler.dataset.ruler='';
       const background=svg.querySelector('rect').cloneNode();
       background.setAttribute('height','123');
       ruler.append(background);
       for(const item of svg.querySelectorAll(':scope > text,:scope > [data-seek]')){
         if(Number(item.getAttribute('y'))<120)ruler.append(item);
       }
       svg.append(ruler);
     }
   }
   pitch=next;
   svg.style.marginTop=offset*pitch+'px';
   panel.style.setProperty('--lane-tail',(visible.length-offset-lanes.length)*pitch+'px');
   panel.scrollTop=row*pitch;
   pin();
 }
 panel.addEventListener('scroll',()=>{
   if(!pitch||!canvas.isConnected)return;
   const row=panel.scrollTop/pitch;
   const first=Math.floor(row+.025);
   const end=Math.ceil(row+panel.clientHeight/pitch-132/48);
   const start=Math.max(0,Math.min(first-2,visible.length-pageSize));
   if(start!==offset&&(first<offset||Math.min(visible.length,end)>offset+lanes.length)){
     anchor=row;
     offset=start;
     windowRows();
     Object.assign(cache.settings,{offset,lanes});
     scrolling=true;
     host.redraw();
     scrolling=false;
   }
   pin();
 });
 function windowRows(){
   const pageLanes=visible.slice(offset,offset+pageSize);
   if(!lanes||lanes.length!==pageLanes.length||lanes.some((lane,i)=>lane!==pageLanes[i]))lanes=pageLanes;
   $('signals-prev').hidden=$('signals-next').hidden=visible.length<=pageSize;
   $('signals-prev').disabled=!offset;
   $('signals-next').disabled=offset+pageSize>=visible.length;
   $('signal-count').textContent=(visible.length>pageSize?(offset+1)+'–'+(offset+lanes.length):lanes.length)+'/'+visible.length;
 }
 function prepare(document,snapshot,id,members){
   const blocks=document.readOnly().blocks.filter(block=>block.type!==479);
   const digital=new Set(blocks.map(block=>block.id));
   const changedSelection=selected!==id;
   selected=id;trace=snapshot?.trace??[];
   const query=search.value.toLowerCase().trim();
   const active=new Set(trace.filter(changed).map(e=>e.blockId));
   const matches=blocks.filter(block=>(blockReference(block)+' #'+block.type).toLowerCase().includes(query));
   const allowed=new Set(matches.map(block=>block.id));
   ordered=[...new Set([...order,...digital])];
   const pool=filter.value==='probes'?new Set([...order.filter(key=>pins.has(key)),...pins]):ordered;
   visible=[...pool].filter(key=>allowed.has(key)&&(!members||members.has(key))&&(filter.value!=='changed'||active.has(key)));
   const index=visible.indexOf(id);
   if(changedSelection&&index>=0&&(index<offset||index>=offset+pageSize))offset=Math.floor(index/pageSize)*pageSize;
   offset=Math.min(offset,Math.floor(Math.max(0,visible.length-1)/pageSize)*pageSize);
   windowRows();
   $('probe-pin').disabled=!digital.has(id);
   $('probe-pin').setAttribute('aria-pressed',String(pins.has(id)));
   $('lane-up').disabled=index<1;
   $('lane-down').disabled=index<0||index===visible.length-1;
   const edges=trace.filter(event=>event.blockId===id&&changed(event));
   const cycle=snapshot?.cycle;
   const start=cycle?.status==='cycle'?cycle.transientSteps:null;
   $('signal-phase').textContent=start===null?'':start+' '+tr('startup')+' · '+cycle.periodSteps+' '+tr('steps/cycle');
   for(const [name,value] of [['A',a],['B',b]])$('measure-'+name.toLowerCase()).textContent=name+(value===null?'':' '+value);
   $('signal-measure').textContent=a===null||b===null?cycleSignal(trace,id,cycle,tr):measureSignal(trace,id,snapshot?.railPreview,a,b,tr);
   $('signal-freeze').setAttribute('aria-pressed',String(!!reference));
   $('signal-freeze').disabled=!reference&&!trace.length;
   const changes=reference?compareSignals(reference,trace):[];
   $('signal-comparison').textContent=reference?changes.length+' '+tr('differences'):'';
   const children=new Map();
   for(const event of trace){
     if(!children.has(event.cause))children.set(event.cause,[]);
     children.get(event.cause).push(event);
   }
   const names=new Map(document.readOnly().blocks.map(block=>[block.id,blockReference(block)]));
   return {document,names,children,changes,trace:snapshot?.trace,edges,events:new Map(trace.map(event=>[event.event,event])),
     byStep:new Map(trace.map(event=>[event.dispatchIndex,event])),
     settings:{lanes,offset,start,a,b,rail:!!snapshot?.railPreview,reference}};
 }
 function exportSettings(document,snapshot,id){
   const settings=update(document,snapshot,id);
   return {...settings,lanes:visible};
 }
 return {exportSettings,size,get scrolling(){return scrolling;},reset,save,update,toggle,beginMove,cancelMove,pinned:id=>pins.has(id)};
}
