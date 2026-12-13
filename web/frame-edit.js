import {technical} from './language.js';
/** @fileoverview Editor-only handles for schematic subcircuits. */
import {defineGroup,moveGroup} from '/src/commands/CircuitEdits.js';

const zero={top:0,left:0,bottom:0,right:0};
const margin=n=>Math.min(10000,Math.max(0,n));
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};

export function installFrames(host,panel){
 let drag=null,focus=null;
 const step=e=>e.altKey?1:Number(document.getElementById('snap-step').value)||1;
 function start(grip){
  const frame=grip.parentNode,index=Number(frame.dataset.groupFrame),doc=host.document();
  const group=doc.readOnly().groups[index],rect=frame.querySelector('rect');
  return {frame,index,doc,group,kind:grip.dataset.frameGrip,rect,p:group.padding??zero};
 }
 function change(state,x,y,fit=false){
  const {kind,p}=state;
  if(fit)return {padding:zero};
  if(kind==='move')return {delta:{x,y}};
  const padding={...p};
  if(kind.includes('w'))padding.left=margin(p.left-x);
  else padding.right=margin(p.right+x);
  if(kind.includes('n'))padding.top=margin(p.top-y);
  else padding.bottom=margin(p.bottom+y);
  return {padding};
 }
 function commit(state,{delta,padding}){
  const {index,group,p,doc}=state;
  if(doc!==host.document())return;
  try{
   if(delta){
    if(delta.x||delta.y)host.edit('Move group',d=>moveGroup(d,index,delta));
   }else if(Object.keys(p).some(k=>p[k]!==padding[k])){
    const next={...group,padding};
    if(padding===zero)delete next.padding;
    host.edit('Resize group',d=>defineGroup(d,group.members,next,index));
   }
  }catch(error){host.status(technical(document,error),true);}
 }
 function restore(state){
  panel.querySelector('[data-group-frame="'+state.index+'"] [data-frame-grip="'+state.kind+'"]')?.focus();
 }
 panel.addEventListener('keydown' ,e=>{
  const grip=e.target.closest('[data-frame-grip]');
  if(!grip||!(Object.hasOwn(arrows,e.key)||e.key==='Home'))return;
  e.stopPropagation();e.preventDefault();
  const state=start(grip),[x,y]=arrows[e.key]??[0,0];
  commit(state,change(state,x*step(e),y*step(e),e.key==='Home'));
  if(panel.hasAttribute('aria-busy'))focus=state;
  else restore(state);
 });
 panel.addEventListener('pointerdown',e=>{
  const grip=e.target.closest('[data-frame-grip]');
  if(!grip||e.button!==0||drag)return;
  e.preventDefault();e.stopImmediatePropagation();
  const state=start(grip),inverse=state.frame.getScreenCTM().inverse();
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse);
  const preview=state.rect.cloneNode();
  preview.setAttribute('stroke-opacity','1');preview.setAttribute('fill-opacity','.11');
  state.frame.append(preview);
  drag={...state,preview,point,anchor:point(e),id:e.pointerId};
  panel.setPointerCapture(e.pointerId);
 });
 panel.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {point,anchor,p,preview,rect}=drag,now=point(e),unit=step(e);
  const snap=n=>Math.round(n/unit)*unit;
  const {delta,padding:q}=drag.pending=change(drag,snap(now.x-anchor.x),snap(now.y-anchor.y));
  preview.setAttribute('x',delta?delta.x:p.left-q.left);
  preview.setAttribute('y',delta?delta.y:p.top-q.top);
  if(q){
   preview.setAttribute('width',Number(rect.getAttribute('width'))+q.left+q.right-p.left-p.right);
   preview.setAttribute('height',Number(rect.getAttribute('height'))+q.top+q.bottom-p.top-p.bottom);
  }
 });
 function stop(e){
  if(!drag||e.pointerId!==drag.id)return;
  const state=drag;drag=null;
  state.preview.remove();
  if(panel.hasPointerCapture(state.id))panel.releasePointerCapture(state.id);
  if(e.type==='pointerup'&&state.pending)commit(state,state.pending);
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(type,stop);
 window.addEventListener('keydown',e=>{if(drag&&e.key==='Escape')stop({pointerId:drag.id});},true);
 return function decorate(){
  for(const frame of panel.querySelectorAll('[data-group-frame]')){
   if(frame.querySelector('[data-frame-grip]'))continue;
   const rect=frame.querySelector('rect'),w=Number(rect.getAttribute('width')),h=Number(rect.getAttribute('height'));
   for(const [kind,x,y] of [['move',w-19,16],['nw',0,0],['ne',w,0],['sw',0,h],['se',w,h]]){
    if(frame.hasAttribute('data-module')&&kind!=='move')continue;
    const grip=document.createElementNS(frame.namespaceURI,'path');
    grip.dataset.frameGrip=kind;
    grip.setAttribute('transform','translate('+x+' '+y+')');
    grip.setAttribute('d',kind==='move'?'M-10 -10H10V10H-10Z M-4 -5V5 M0 -5V5 M4 -5V5':'M-6 -6H6V6H-6Z');
    grip.setAttribute('tabindex','0');
    grip.dataset.tooltip=(kind==='move'?'Move group':'Resize '+kind.toUpperCase())+' · Drag or use arrows · Alt for precision · Home to fit';
    grip.setAttribute('aria-label',grip.dataset.tooltip);
    frame.append(grip);
   }
  }
  if(focus){restore(focus);focus=null;}
 };
}
