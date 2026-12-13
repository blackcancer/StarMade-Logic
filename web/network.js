import {translate} from './language.js';
/** @fileoverview Continuous large-project wiring. Display coordinates never modify saved layouts. */
import {editTracks,cableCells} from './adaptive-cables.js';
import {schematicGroups,modulePin,annotationGraphic,escapeXml as esc} from '../src/export/ConstructionPlan.js';
import {blockReference} from '../src/visual/BlockReference.js';
import {schematicSymbol,schematicContacts,schematicBodyContacts} from '../src/visual/SchematicSymbols.js';
import {schematicWireColour} from '../src/visual/SchematicAppearance.js';

// Intervals sharing a lane must have a free cell between them. The lanes
// on opposite sides of a column are independent, including for self-links.
function reserve(bank,a,b,route,key){
 bank.push({start:Math.min(a,b),end:Math.max(a,b),route,key});
}
// Sweep in coordinate order. The heap root is the first lane to become
// available. No pairwise scan is needed even for a very high fan-out.
function allocate(bank){
 const heap=[];
 bank.sort((a,b)=>a.start-b.start||a.end-b.end);
 for(const entry of bank){
  const reuse=heap.length&&heap[0].end<entry.start;
  const lane=entry.route[entry.key]=reuse?heap[0].lane:heap.length;
  const value={lane,end:entry.end};
  let i=reuse?0:heap.length;
  if(reuse){
   while(2*i+1<heap.length){
    let j=2*i+1;
    if(j+1<heap.length&&heap[j+1].end<heap[j].end)j++;
    if(heap[j].end>=value.end)break;
    heap[i]=heap[j];i=j;
   }
  }else{
   while(i>0){
    const j=(i-1)>>1;
    if(heap[j].end<=value.end)break;
    heap[i]=heap[j];i=j;
   }
  }
  heap[i]=value;
 }
 return heap.length;
}
// Keep the authored order on both axes. Multiple symbols at exactly the
// same location get consecutive subrows before the next authored row.
function placeSymbols(nodes,external){
 const columns=new Map([...new Set(nodes.map(n=>n.block.layout.x))].sort((a,b)=>a-b).map((x,i)=>[x,i]));
 let height=0;
 for(const row of Map.groupBy(nodes,n=>n.block.layout.y).values()){
  const counts=new Map();
  let depth=0;
  for(const node of row){
   node.col=columns.get(node.block.layout.x);
   const level=counts.get(node.col)??0;
   node.row=height+level;
   counts.set(node.col,level+1);
   depth=Math.max(depth,level+1);
  }
  height+=depth;
 }
 const width=Math.max(1,columns.size);
 external.forEach((node,i)=>{node.col=i%width;node.row=height+Math.floor(i/width);});
 return {width,height:height+Math.ceil(external.length/width)};
}
// A module occupies one grid cell. Native interface nodes share its column
// but have independent vertical slots sized for their own cable fans.
function geometry({edges,byId,document},detail){
 const nodes=new Map(),owners=new Map(),modules=new Map();
 let blocks=[...byId.values()];
 if(detail&&document?.readOnly().groups){
  const projected=schematicGroups(document,edges);
  edges=projected.edges;blocks=projected.visible;
  for(const [index,group] of projected.groups.entries()){
   if(!group.collapsed||projected.hidden.has(index))continue;
   const module={index,group,pins:[],block:byId.get(group.members[0])};
   modules.set(index,module);
   for(const id of group.members)owners.set(id,module);
  }
 }
 blocks.sort((a,b)=>a.layout.y-b.layout.y||a.layout.x-b.layout.x);
 const cells=[];
 for(const block of blocks){
  const module=owners.get(block.id),node={id:block.id,block,module};
  nodes.set(block.id,node);
  if(module)module.pins.push(node);
  else cells.push(node);
 }
 const empty=[];
 for(const module of modules.values()){
  cells.push(module);
  if(!module.pins.length){
   const placeholder={module,blank:true};
   empty.push(placeholder);module.pins.push(placeholder);
  }
 }
 cells.sort((a,b)=>a.block.layout.y-b.block.layout.y);
 const external=new Map();
 function endpoint(id,p){
  if(id)return nodes.get(id);
  const key=[p.x,p.y,p.z].join(', ');
  if(!external.has(key))external.set(key,{name:'EXT '+key});
  return external.get(key);
 }
 const routes=edges.map(edge=>({edge,from:endpoint(edge.controllerId,edge.controller),to:endpoint(edge.targetId,edge.target)}));
 const all=[...nodes.values(),...empty,...external.values()];
 let width=Math.ceil(Math.sqrt(all.length*.7)),height=Math.ceil(all.length/width);
 if(detail)({width,height}=placeSymbols(cells,[...external.values()]));
 else all.forEach((node,i)=>{node.col=i%width;node.row=Math.floor(i/width);});
 for(const module of modules.values())for(const pin of module.pins){
  pin.col=module.col;pin.row=module.row;
 }
 const cols=Array.from({length:width},()=>({left:[],right:[]}));
 const rows=Array.from({length:height},()=>({above:[],padding:0}));
 for(const node of all){node.ins=[];node.outs=[];node.detail=detail;}
 for(const r of routes){
  const {from,to}=r;
  from.outs.push(r);to.ins.push(r);
  const row=Math.ceil((from.row+to.row)/2);
  reserve(rows[row].above,from.col,to.col,r,'lane');
  r.row=row;
  reserve(cols[to.col].left,to.row,row,r,'left');
  reserve(cols[from.col].right,from.row,row,r,'right');
 }
 // Separate individual incoming and outgoing tracks even on high fan-out
 // gates. Each fan converges only at the actual port.
 if(detail)for(const n of all){
  const row=rows[n.row];
  row.padding=Math.max(row.padding,5*Math.max(n.ins.length,n.outs.length)-20);
 }
 // Retain intentional whitespace. Wiring can enlarge an authored interval.
 for(const module of modules.values()){
  let height=0;
  for(const pin of module.pins){
   const pad=Math.max(0,5*Math.max(pin.ins.length,pin.outs.length)-20);
   pin.offset=height+pad; height+=72+2*pad;
  }
  const row=rows[module.row];
  row.extra=Math.max(row.extra??0,height-72);
 }
 if(detail)for(const n of cells){
  cols[n.col].saved=n.block.layout.x;
  rows[n.row].saved=n.block.layout.y;
 }
 let w=24,h=24,previous;
 for(const col of cols){
  col.x=w+52+allocate(col.left)*8;
  if(detail&&previous)col.x=Math.max(col.x,previous.x+col.saved-previous.saved);
  previous=col;
  w=col.x+172+allocate(col.right)*8;
 }
 previous=null;
 for(const row of rows){
  row.y=h+32+row.padding+allocate(row.above)*8;
  if(detail&&previous&&row.saved!==undefined)row.y=Math.max(row.y,previous.y+row.saved-previous.saved);
  previous=row;
  h=row.y+96+row.padding+(row.extra??0);
 }
 for(const node of all){
  const x=node.x=cols[node.col].x,y=node.y=rows[node.row].y+(node.offset??0);
  const c=node.module?{input:14,output:106,y:41}:node.block?schematicContacts(node.block.type):{input:0,output:120,y:41};
  node.output=[x+c.output,y+c.y];node.input=[x+c.input,y+c.y];
  for(const list of [node.ins,node.outs])list.forEach((r,i)=>{
   const delta=(detail?10*list.length:50)*((i+.5)/list.length-.5);
   if(list===node.ins)r.dyIn=delta;else r.dyOut=delta;
  });
 }
 for(const r of routes){
  const {from,to}=r,x=from.x+160+r.right*8,u=to.x-40-r.left*8;
  const y=from.output[1]+r.dyOut,v=to.input[1]+r.dyIn,mid=rows[r.row].y-rows[r.row].padding-24-r.lane*8;
  r.points=[from.output,[from.x+136,y],[x,y],[x,mid],[u,mid],[u,v],[to.x-16,v],to.input];
  if(detail){
   // Keep the fan outside the symbol envelope and away from its caption.
   r.points.splice(7,0,[to.x,to.input[1]]);
   r.points.splice(1,0,[from.x+120,from.output[1]]);
  }
 }
 for(const module of modules.values()){
  module.x=cols[module.col].x;module.y=module.pins[0].y;
  module.height=module.pins.at(-1).y-module.y+72;
 }
 if(detail)editTracks(routes,all);
 return {nodes,owners,all,routes,w:w+24,h:h+24,cols,rows};
}

// Invert unequal track spacing by interpolation. Beyond the sheet use a
// 1:1 offset so a move can also create a new outer column or row.
function shift(axis,tracks,node,delta){
 if(!delta)return 0;
 const target=node[axis]+delta;
 let lo=0,hi=tracks.length;
 while(lo<hi){
  const mid=(lo+hi)>>1;
  if(tracks[mid][axis]<target)lo=mid+1;
  else hi=mid;
 }
 const a=tracks[lo-1],b=tracks[lo],origin=node.block.layout[axis];
 if(!a)return Math.round(b.saved-origin+target-b[axis]);
 if(!b)return Math.round(a.saved-origin+target-a[axis]);
 const ratio=(target-a[axis])/(b[axis]-a[axis]);
 return Math.round(a.saved-origin+ratio*(b.saved-a.saved));
}
function moduleSvg(module){
 const {index,group,x,y,height}=module;
 const title=esc(group.name+' · '+group.members.length),caption=esc(Array.from(group.name).slice(0,14).join(''));
 return `<g data-module="${index}" data-group-frame="${index}" data-group-folded="true" transform="translate(${x} ${y})" fill="${group.colour}">
 <title>${title} · ${esc(group.note)}</title>
 <rect x="14" y="0" width="92" height="${height}" fill="#141921" stroke="${group.colour}" rx="4"/>
 <g data-group-title="${index}" role="button" tabindex="0" aria-label="${title}">
 <rect width="120" height="22" rx="4" fill="#141921" stroke="${group.colour}"/>
 <path d="M5 11h8M9 7v8" stroke="${group.colour}"/><text x="17" y="15" font-size="11">${caption}</text></g>
 <text x="60" y="${height-7}" font-size="10" text-anchor="middle">${group.members.length} ×</text></g>`;
}
function symbols(blocks){
 const modules=new Set(blocks.map(n=>n.module).filter(Boolean));
 return [...modules].map(moduleSvg).join('')+blocks.map(nodeSvg).join('');
}
function nodeSvg(n){
 const {x,y,block}=n;
 if(n.blank)return '';
 if(n.module)return modulePin({...block,layout:{x,y}},n.ins.length,n.outs.length,n.module.group.colour);
 if(!block)return '<text x="'+x+'" y="'+(y+44)+'" fill="#efc66f" textLength="120" lengthAdjust="spacingAndGlyphs">'+n.name+'</text>';
 const label=esc(blockReference(block)),symbol=schematicSymbol(block.type);
 const contact=schematicContacts(block.type),body=schematicBodyContacts(block.type);
 const pin=(x,end,side)=>{
  const lead='<path d="M'+x+' '+contact.y+'H'+end+'" stroke="#3b9eff" stroke-width="2"/>';
  if(!n.detail)return lead+'<circle cx="'+x+'" cy="'+contact.y+'" r="3" stroke="#3b9eff" fill="#0e1117"/>';
  return lead+'<g data-port="'+side+'" transform="translate('+x+' '+contact.y+')" tabindex="0" role="button" aria-label="'+side+' '+label+'">'+
   '<circle data-port-hit="" r="10" fill="transparent"/><circle data-contact="" r="3.5" stroke="#3b9eff" stroke-width="2" fill="#0e1117"/>'+
   '<title>'+label+' · '+side+'</title></g>';
 };
 return '<g data-block-id="'+esc(n.id)+'"'+(block.locked?' data-locked=""':'')+' tabindex="0" role="button" aria-label="'+label+'" transform="translate('+x+' '+y+')" class="'+(block.active?'sim-on':'sim-off')+'">'+
  '<title>'+label+' · #'+block.type+'</title><rect data-node-frame="" width="120" height="72" fill="transparent"/>'+
  '<text x="60" y="12" text-anchor="middle" fill="#e2e8f0">'+esc(blockReference(block).slice(0,13))+'</text>'+
  '<g data-schematic-symbol="" transform="translate(20 20)" stroke="#3b9eff" color="#3b9eff" fill="none" stroke-width="2.4">'+symbol.markup+'</g>'+
  pin(contact.input,body[0],'input')+pin(contact.output,body[1],'output')+'</g>';
}
function routeSvg({edge,points,failed,from}){
 const id=esc(edge.id),colour=edge.colour??schematicWireColour(edge.controllerId??edge.id);
 if(failed){
  const [x,y]=points[2];
  return `<g data-routing-error="${id}" transform="translate(${x} ${y})"><title>${id} · Route blocked</title><circle r="8" fill="#b73344"/><text y="4" text-anchor="middle" fill="white">!</text></g>`;
 }
 const cells=from.detail?' data-cells="'+esc(JSON.stringify(cableCells(points)))+'"':'';
 const lock=edge.route?' data-route-locked="true"':'';
 const pins=(from.detail&&edge.waypoints||[]).map(p=>`<circle data-waypoint="${id}" cx="${p.x}" cy="${p.y}" r="5" stroke="${colour}" fill="#141921" pointer-events="none"/>`).join('');
 const [x,y]=points[points.length-(from.detail?3:2)],path='M'+points.map(p=>p.join(' ')).join('L');
 return '<path d="'+path+'" stroke="#0e1117" stroke-width="5" fill="none" pointer-events="none"/>'+
  '<path data-wire="true" data-edge-id="'+id+'" data-controller-id="'+esc(edge.controllerId??'')+'" data-target-id="'+esc(edge.targetId??'')+'"'+cells+lock+' d="'+path+'" stroke="'+colour+'" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><title>'+id+'</title></path>'+
  '<path data-wire-arrow="" data-edge-id="'+id+'" d="M'+(x-12)+' '+(y-5)+'l8 5-8 5" stroke="'+colour+'" stroke-width="2" fill="none" pointer-events="none"/>'+pins;
}
export function network(index,detail=false){
 const {nodes,owners,all,routes,w:width,h:height,cols,rows}=geometry(index,detail);
 let minX=0,minY=0,maxX=width,maxY=height;
 if(detail)for(const route of routes){
  if(route.failed||(!route.edge.route&&!route.edge.waypoints))continue;
  for(const [x,y] of route.points){
   minX=Math.min(minX,x-24);minY=Math.min(minY,y-24);
   maxX=Math.max(maxX,x+24);maxY=Math.max(maxY,y+24);
  }
 }
 const notes=[];
 if(detail)for(const [i,note] of (index.document?.readOnly().annotations??[]).entries()){
  if(owners.has(note.block))continue;
  const node=nodes.get(note.block);
  const x=note.point.x+(node?.x??0),y=note.point.y+(node?.y??0);
  const graphic=annotationGraphic(i,note.text,x,y,node?.block);
  minX=Math.min(minX,x-28);minY=Math.min(minY,y-28);
  maxX=Math.max(maxX,x+graphic.width+28);maxY=Math.max(maxY,y+graphic.height+28);
  notes.push({...graphic,node});
 }
 const w=maxX-minX,h=maxY-minY;
 function comments(blocks,left=minX,top=minY,right=maxX,bottom=maxY){
  const shown=new Set(blocks);
  return notes.filter(n=>(!n.node||shown.has(n.node))&&n.x<=right&&n.y<=bottom&&n.x+n.width>=left&&n.y+n.height>=top).map(n=>n.markup).join('');
 }
 const authoredRows=rows.filter(row=>row.saved!==undefined);
 function displacement(node,delta){
  return {x:shift('x',cols,node,delta.x),y:shift('y',authoredRows,node,delta.y)};
 }
 const shell='<svg xmlns="http://www.w3.org/2000/svg" data-schematic="true" data-routing-detail="'+(detail?'adaptive':'overview')+'" data-network="" viewBox="'+minX+' '+minY+' '+w+' '+h+'" font-family="monospace" font-size="13"><rect x="'+minX+'" y="'+minY+'" width="'+w+'" height="'+h+'" fill="#0e1117"/>';
 const locate=id=>nodes.get(id)??owners.get(id)?.pins[0];
 function visible(mode,id){
  if(mode==='all')return {links:routes,blocks:all};
  const source=nodes.get(id);
  if(!source)return {links:[],blocks:[{...locate(id),blank:true,id,block:null}]};
  const links=mode==='out'?source.outs:source.ins;
  const blocks=new Set([source]);
  for(const r of links){blocks.add(r.from);blocks.add(r.to);}
  return {links,blocks:[...blocks]};
 }
 function svg(mode,id){
  const {links,blocks}=visible(mode,id);
  return shell+links.map(routeSvg).join('')+symbols(blocks)+comments(blocks)+'</svg>';
 }
 return {nodes,locate,routes,visible,svg,shell,w,h,minX,minY,comments,displacement};
}

// Keep the SVG coordinate system continuous. At a distance draw a locator
// map; zooming in only instantiates the paths and symbols near the viewport.
export function networkView(panel,refresh,visit){
 const peers=document.getElementById('network-peer');
 peers.onchange=()=>{
  if(peers.value)visit(peers.value,mode==='out'?'in':'out');
 };
 let plan,mode,id,scale=1,frame;
 function stop(){
  window.cancelAnimationFrame(frame);
  plan=null;peers.hidden=true;
 }
 function paint(){
  window.cancelAnimationFrame(frame);
  const svg=panel.firstElementChild;
  const {links,blocks}=plan.visible(mode,id);
  const left=plan.minX+panel.scrollLeft/scale-140,top=plan.minY+panel.scrollTop/scale-140;
  const right=left+panel.clientWidth/scale+280,bottom=top+panel.clientHeight/scale+280;
  const nearby=blocks.filter(n=>n.x>=left&&n.x<=right&&n.y>=top&&n.y<=bottom);
  if(scale<.22){
   const folded=new Set(nearby.map(n=>n.module).filter(Boolean));
   svg.innerHTML=[...folded].map(moduleSvg).join('')+nearby.filter(n=>n.block&&!n.module).map(n=>'<rect data-block-id="'+esc(n.id)+'" x="'+n.x+'" y="'+n.y+'" width="120" height="72" fill="'+(n.id===id?'#efc66f':'#3b9eff')+'"/>').join('');
   refresh();return;
  }
  const paths=links.filter(r=>r.points.some(([x,y],i)=>{
   const [u,v]=r.points[Math.max(0,i-1)];
   return Math.max(x,u)>=left&&Math.min(x,u)<=right&&Math.max(y,v)>=top&&Math.min(y,v)<=bottom;
  }));
  svg.innerHTML='<g data-tracks=""></g>'+symbols(nearby)+plan.comments(blocks,left,top,right,bottom);
  const tracks=svg.firstElementChild;
  let start=0;
  function batch(){
   tracks.insertAdjacentHTML('beforeend',paths.slice(start,start+160).map(routeSvg).join(''));
   start+=160;
   if(start<paths.length)frame=window.requestAnimationFrame(batch);
  }
  batch();refresh();
 }
 panel.addEventListener('scroll',()=>{
  if(plan){window.cancelAnimationFrame(frame);frame=window.requestAnimationFrame(paint);}
 });
 function show(index,direction,selected,detail){
  plan=index[detail?'detailed':'network']??=network(index,detail);mode=direction;id=selected;
  panel.innerHTML=plan.shell+'</svg>';
  if(mode==='all')return;
  const {blocks}=plan.visible(mode,id);
  const options=[];
  for(const node of blocks){
   if(node.id===id)continue;
   const option=document.createElement('option');
   option.textContent=node.block?blockReference(node.block):node.name;
   option.value=node.id??'';option.disabled=!node.id;options.push(option);
  }
  const header=document.createElement('option');
  header.value='';header.textContent=translate(panel.ownerDocument,mode==='out'?'Targets':'Sources')+' · '+options.length;
  peers.replaceChildren(header,...options);peers.hidden=false;
 
 }
 function zoom(factor,focus){
  const node=plan.locate(focus);
  const centre=node?[node.x-plan.minX+60,node.y-plan.minY+36]:[(panel.scrollLeft+panel.clientWidth/2)/scale,(panel.scrollTop+panel.clientHeight/2)/scale];
  scale=factor||Math.min(panel.clientWidth/plan.w,panel.clientHeight/plan.h);
  const svg=panel.firstElementChild;
  svg.style.minWidth='0';svg.style.width=plan.w*scale+'px';svg.style.height=plan.h*scale+'px';
  if(factor)panel.scrollTo(Math.max(0,centre[0]*scale-panel.clientWidth/2),Math.max(0,centre[1]*scale-panel.clientHeight/2));
  else panel.scrollTo(0,0);
  paint();
 }
 function followMove(anchor,shift){
  const before=scale;
  const left=(anchor.x-plan.minX+shift.x)*before-panel.scrollLeft;
  const top=(anchor.y-plan.minY+shift.y)*before-panel.scrollTop;
  return ()=>{
   const moved=plan.nodes.get(anchor.id);
   if(scale!==before)zoom(before);
   panel.scrollTo(Math.max(0,(moved.x-plan.minX)*scale-left),Math.max(0,(moved.y-plan.minY)*scale-top));
   paint();
  };
 }
 function keepViewport(operation){
  const left=panel.scrollLeft/scale+plan.minX,top=panel.scrollTop/scale+plan.minY,before=scale;
  operation();
  zoom(before);
  panel.scrollTo(Math.max(0,(left-plan.minX)*scale),Math.max(0,(top-plan.minY)*scale));
  paint();
 }
 return {show,stop,zoom,followMove,keepViewport,get plan(){return plan;},get active(){return !!plan;},exportSvg:()=>plan.svg(mode,id)};
}
