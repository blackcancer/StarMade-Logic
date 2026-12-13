/** @fileoverview Preserve keyboard targets through synchronous and worker-driven SVG redraws. */
export function blockNode(area,id){
 return [...area.querySelectorAll('[data-block-id]')].find(n=>n.dataset.blockId===id);
}

export function keepBlockFocus(area,run){
 const origin=area.ownerDocument.activeElement;
 const block=origin.closest('[data-block-id]');
 if(!block||!area.contains(block))return run();
 const result=run();
 if(!origin.isConnected){
  const next=blockNode(area,block.dataset.blockId);
  let target=next;
  if(next&&origin.dataset.port)target=next.querySelector('[data-port="'+origin.dataset.port+'"]');
  (target??area).focus();
 }
 return result;
}

export function keyboardDelta(event,view,step){
 const {key,shiftKey,ctrlKey,metaKey,altKey}=event;
 if(altKey||view==='timeline')return;
 if(shiftKey&&!ctrlKey&&!metaKey&&view==='native'&&(key==='PageUp'||key==='PageDown')){
  return {x:0,y:key==='PageUp'?1:-1,z:0};
 }
 if(shiftKey||!(ctrlKey||metaKey))return;
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];
 if(!delta)return;
 const [x,y]=delta;
 if(view==='schematic')return {x:x*step,y:y*step};
 return {x,y:0,z:y};
}

export function previewKeyboardWire(panel,source,target){
 const from=blockNode(panel,source)?.querySelector('[data-port=output]');
 const to=target.querySelector('[data-port=input]');
 if(!from||!to)return;
 const svg=from.ownerSVGElement;
 const inverse=svg.getScreenCTM()?.inverse();
 if(!inverse)return;
 const centre=node=>{
  const r=node.getBoundingClientRect();
  return new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform(inverse);
 };
 const a=centre(from),b=centre(to),line=document.createElementNS(svg.namespaceURI,'path');
 line.setAttribute('data-keyboard-wire','');
 line.setAttribute('data-wire-preview','');
 line.setAttribute('d','M'+a.x+' '+a.y+' H'+(a.x+b.x)/2+' V'+b.y+' H'+b.x);
 svg.append(line);
}
