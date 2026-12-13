/** @fileoverview Lightweight drag overlay. The underlying routed graph stays immutable. */
export function previewMove(drag){
 const {svg,plan,ids,delta}=drag;
 const ghost=document.createElementNS(svg.namespaceURI,'g');
 ghost.dataset.movePreview='';
 const moving=new Set(ids);
 const path=document.createElementNS(svg.namespaceURI,'path');
 const lines=[];
 for(const id of ids){
  const node=plan.nodes.get(id);
  if(!node||node.module)continue;
  const rect=document.createElementNS(svg.namespaceURI,'rect');
  rect.setAttribute('x',node.x+delta.x);rect.setAttribute('y',node.y+delta.y);
  rect.setAttribute('width',120);rect.setAttribute('height',72);
  ghost.append(rect);
  for(const r of node.outs)lines.push(r);
  for(const r of node.ins)if(!moving.has(r.from.id))lines.push(r);
 }
 const point=(node,port)=>moving.has(node.id)?[port[0]+delta.x,port[1]+delta.y]:port;
 path.setAttribute('d',lines.slice(0,160).map(({from,to})=>'M'+point(from,from.output)+'L'+point(to,to.input)).join(''));
 ghost.append(path);
 svg.querySelector('[data-move-preview]')?.remove();
 svg.append(ghost);
}
