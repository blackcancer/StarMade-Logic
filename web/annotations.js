/** @fileoverview Paper-space annotations. A pinned point is relative to the owning block. */
import {setAnnotation} from '/src/commands/CircuitEdits.js';
import {blockReference} from '/src/visual/BlockReference.js';

export function installAnnotations({document:current,edit,paperPoint,tr,safely}){
 const $=id=>document.getElementById(id);
 const panel=$('diagram'),dialog=$('annotation-dialog'),input=$('annotation-text');
 const get=index=>current().readOnly().annotations[index];
 const remove=index=>edit(tr('Delete note'),doc=>setAnnotation(doc,null,index));
 function show(note,index=null){
  $('annotation-owner').textContent=note.block?blockReference(current().block(note.block)):'';
  input.value=note.text;
  $('annotation-remove').hidden=index===null;
  $('annotation-remove').onclick=()=>{remove(index);dialog.close();};
  $('annotation-apply').onclick=()=>{
   const text=input.value.trim();
   if(!text){input.focus();return;}
   edit(tr('Annotation'),doc=>setAnnotation(doc,{...note,text},index));
   dialog.close();
  };
  dialog.showModal();input.focus();
 }
 $('annotation-close').onclick=()=>dialog.close();
 function open(event){
  const element=event.target.closest('[data-annotation]');
  if(!element)return;
  event.preventDefault();event.stopImmediatePropagation();
  const index=Number(element.dataset.annotation);
  if(event.key==='Delete')remove(index);
  else show(get(index),index);
 }
 panel.addEventListener('contextmenu',open);
 panel.addEventListener('keydown',event=>{
  if(['Enter',' ','Delete'].includes(event.key))open(event);
 });
 let drag=null;
 panel.addEventListener('pointerdown',event=>{
  const element=event.target.closest('[data-annotation]');
  if(!element||event.button!==0)return;
  event.preventDefault();event.stopImmediatePropagation();
  const index=Number(element.dataset.annotation),svg=element.ownerSVGElement;
  drag={index,element,svg,anchor:paperPoint(svg,event),start:element.getAttribute('transform'),id:event.pointerId,doc:current()};
  panel.setPointerCapture(event.pointerId);
 });
 panel.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  const point=paperPoint(drag.svg,event);
  drag.x=Math.round(point.x-drag.anchor.x);drag.y=Math.round(point.y-drag.anchor.y);
  drag.element.setAttribute('transform',drag.start+' translate('+drag.x+' '+drag.y+')');
 });
 function finish(event){
  if(!drag||drag.id!==event.pointerId)return;
  const {element,id,index,start,x,y,doc}=drag;
  drag=null;
  element.setAttribute('transform',start);
  if(panel.hasPointerCapture(id))panel.releasePointerCapture(id);
  if(event.type!=='pointerup'||doc!==current())return;
  const note=get(index);
  if(x||y){
   const point={x:note.point.x+x,y:note.point.y+y};
   safely(()=>edit(tr('Move note'),d=>setAnnotation(d,{...note,point},index)));
  }else show(note,index);
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(type,finish);
 return (add,block,action)=>{
  const svg=panel.querySelector('svg[data-routing-detail="full"], svg[data-routing-detail="preview"], svg[data-network][data-routing-detail="adaptive"]');
  if(!svg)return;
  add(block?'Attach note…':'Add note…',()=>{
   const {x,y}=block?{x:0,y:86}:paperPoint(svg,action);
   show({block,point:{x:Math.round(x),y:Math.round(y)},text:''});
  });
 };
}
