import {translate} from './language.js';
/** @fileoverview Orthographic X/Z placement preview. Y is the height offset. */
export function placementMap(doc,origin,source,fields,refresh,show){
 const map=doc.getElementById('placement-map'),toggle=doc.getElementById('placement-toggle');
 const before=origin.readOnly().blocks,after=source.readOnly().blocks;
 const occupied=new Set(before.map(({position:p})=>[p.x,p.y,p.z].join()));
 const paths=new Map();
 for(const kind of ['existing','incoming'])paths.set(kind,[]);
 const svg=map.firstElementChild;
 let drag;
 map.controller?.abort();
 map.controller=new doc.defaultView.AbortController();
 const listen=(type,handler)=>map.addEventListener(type,handler,{signal:map.controller.signal});
 function display(enabled){
   map.hidden=!enabled;
   doc.getElementById('preview-image').hidden=enabled;
   toggle.textContent=translate(doc,enabled?'Schematic':'Place on grid');
   toggle.setAttribute('aria-pressed',String(enabled));
 }
 display(show);
 toggle.onclick=()=>display(map.hidden);
 function draw(){
   const [dx,dy,dz]=fields.map(f=>Number(f.value));
   let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
   const shapes=[];
   for(const cells of paths.values())cells.length=0;
   function add(kind,x,z){
     left=Math.min(x,left);right=Math.max(x,right);top=Math.min(top,z);bottom=Math.max(bottom,z);
     const d='M'+(x-.43)+' '+(z-.43)+'h.86v.86h-.86Z';
     if(kind==='conflict')shapes.push('<path data-conflict="" d="'+d+'"/>');
     else paths.get(kind).push(d);
   }
   for(const {position:{x,z}} of before)add('existing',x,z);
   for(const {position:{x,y,z}} of after){
     const conflict=occupied.has([x+dx,y+dy,z+dz].join());
     add(conflict?'conflict':'incoming',x+dx,z+dz);
   }
   // The transform stays fixed during a gesture so the grid never slides under the pointer.
   if(!drag)svg.setAttribute('viewBox',Number.isFinite(left)?[left-3,top-3,right-left+6,bottom-top+6].join(' '):'0 0 6 6');
   svg.innerHTML='<path fill="#647992" d="'+paths.get('existing').join('')+'"/><path data-incoming="" fill="#56c8b3" opacity=".85" d="'+paths.get('incoming').join('')+'"/><g fill="#ff776f">'+shapes.join('')+'</g>';
 }
 function point(event){return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());}
 listen('pointerdown',event=>{
   if(event.button!==0||drag)return;
   event.preventDefault();map.focus();map.setPointerCapture(event.pointerId);
   drag={id:event.pointerId,start:point(event),x:Number(fields[0].value),z:Number(fields[2].value)};
 });
 listen('pointermove',event=>{
   if(drag?.id!==event.pointerId)return;
   const now=point(event);
   const x=drag.x+Math.round(now.x-drag.start.x),z=drag.z+Math.round(now.y-drag.start.y);
   if(x===fields[0].valueAsNumber&&z===fields[2].valueAsNumber)return;
   fields[0].value=String(x);fields[2].value=String(z);
   refresh(true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(type,event=>{
   if(drag?.id!==event.pointerId)return;
   if(event.type!=='pointerup'){
     fields[0].value=String(drag.x);fields[2].value=String(drag.z);
   }
   drag=null;
   if(map.hasPointerCapture(event.pointerId))map.releasePointerCapture(event.pointerId);
   refresh();
 });
 map.onkeydown=event=>{
   const step={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[2,-1],ArrowDown:[2,1]}[event.key];
   if(!step)return;
   event.preventDefault();
   const field=fields[step[0]];
   field.value=String(Number(field.value)+step[1]);refresh();
 };
 return draw;
}
