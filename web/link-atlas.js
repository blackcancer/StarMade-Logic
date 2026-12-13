import {translate} from './language.js';
/** @fileoverview Bounded schematic sheets for large circuits. Each row represents one stored pair. */
import {escapeXml as esc} from '../src/export/ConstructionPlan.js';
import {blockReference} from '../src/visual/BlockReference.js';
import {schematicSymbol,schematicContacts,schematicBodyContacts} from '../src/visual/SchematicSymbols.js';
import {schematicWireColour} from '../src/visual/SchematicAppearance.js';

const count=8;
function endpoint(block,position,output){
 const x=output?144:344;
 if(!block){
  const label=[position.x,position.y,position.z].join(', ');
  return {pin:x+60,markup:'<circle cx="'+(x+60)+'" cy="41" r="4" fill="#efc66f"/><text x="'+(x+60)+'" y="23" text-anchor="middle" fill="#efc66f">EXT '+label+'</text>'};
 }
 const symbol=schematicSymbol(block.type),contact=schematicContacts(block.type),body=schematicBodyContacts(block.type);
 const pin=output?contact.output:contact.input,ref=esc(blockReference(block));
 const label=output?0:120,anchor=output?'end':'start';
 const markup='<g data-block-id="'+esc(block.id)+'" tabindex="0" role="button" aria-label="'+ref+'" transform="translate('+x+' '+(41-contact.y)+')" class="'+(block.active?'sim-on':'sim-off')+'">'+
  '<title>'+ref+' · #'+block.type+'</title><rect data-node-frame="" width="120" height="72" fill="transparent"/>'+
  '<text x="'+label+'" y="46" text-anchor="'+anchor+'" fill="#e2e8f0">'+esc(blockReference(block).slice(0,12))+'</text>'+
  '<g data-schematic-symbol="" transform="translate(20 20)" stroke="#3b9eff" color="#3b9eff" fill="none" stroke-width="2.4">'+symbol.markup+'</g>'+
  '<path d="M'+pin+' '+contact.y+'H'+body[output?1:0]+'" stroke="#3b9eff" stroke-width="2"/><circle cx="'+pin+'" cy="'+contact.y+'" r="3" stroke="#3b9eff" fill="#0e1117"/></g>';
 return {pin:x+pin,markup};
}
function row(edge,i,byId){
 const from=endpoint(byId.get(edge.controllerId),edge.controller,true),to=endpoint(byId.get(edge.targetId),edge.target,false);
 const colour=edge.colour??schematicWireColour(edge.controllerId??edge.id),id=esc(edge.id);
 return '<g transform="translate('+(Math.floor(i/4)*610)+' '+(54+(i%4)*112)+')"><path d="M16 98H594" stroke="#2a3d55"/>'+
  '<path data-wire="true" data-edge-id="'+id+'" data-controller-id="'+esc(edge.controllerId??'')+'" data-target-id="'+esc(edge.targetId??'')+'" d="M'+from.pin+' 41H'+to.pin+'" stroke="'+colour+'" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><title>'+id+'</title></path>'+
  '<path data-wire-arrow="" data-edge-id="'+id+'" d="M299 35L309 41L299 47" stroke="'+colour+'" stroke-width="2" fill="none"/>'+
  from.markup+to.markup+'</g>';
}
export function linkAtlas(edges,byId){
 const out=new Map(),incoming=new Map(),first=new Map(),cache=new Map();
 function add(index,id,edge,i){
  if(!id)return;
  if(!index.has(id))index.set(id,[]);
  index.get(id).push(edge);
  if(!first.has(id))first.set(id,i);
 }
 edges.forEach((edge,i)=>{add(out,edge.controllerId,edge,i);add(incoming,edge.targetId,edge,i);});
 function page(offset,mode,id,doc){
  const tr=key=>doc?esc(translate(doc,key)):key;
  const links=mode==='all'?edges:(mode==='out'?out:incoming).get(id)??[];
  const start=Math.max(0,Math.floor(Math.min(offset,links.length-1)/count)*count);
  const end=Math.min(start+count,links.length),total=links.length;
  const key=JSON.stringify([doc?.documentElement.lang,start,mode,mode==='all'?null:id]);
  if(cache.has(key))return cache.get(key);
  const title=total?(start+1)+'–'+end+' / '+total:tr('No matching links');
  const rows=links.slice(start,end).map((edge,i)=>row(edge,i,byId));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" data-schematic="true" data-routing-detail="overview" viewBox="0 0 1220 524" font-family="monospace" font-size="17" role="group" aria-label="'+tr('Connections')+' '+title+'">'+
    '<rect width="1220" height="524" fill="#0e1117"/><path d="M610 54V488" stroke="#2a3d55"/><g fill="#8a9bb5">'+
    '<text x="30" y="30">' + tr('Controller → Target') + '</text><text x="1190" y="30" text-anchor="end">'+title+'</text></g>'+rows.join('')+'</svg>';
  const result={start,end,total,svg};
  if(cache.size>=12)cache.delete(cache.keys().next().value);
  cache.set(key,result);return result;
 }
 return {page,first};
}

export function linkSheets(redraw){
 const $=id=>document.getElementById(id),bar=$('link-sheets'),mode=$('link-direction');
 let atlas,index,offset=0,last;
 function jump(value){offset=value;redraw();}
 $('links-prev').onclick=()=>jump(offset-count);
 $('links-next').onclick=()=>jump(offset+count);
 $('links-page').onchange=()=>jump((Number($('links-page').value)-1)*count);
 mode.onchange=()=>jump(0);
 function show(current,selected){
  bar.hidden=!current;
  if(!current)return null;
  if(index!==current){
   index=current;atlas=linkAtlas(index.edges,index.byId);mode.value='all';offset=0;
  }
  mode.disabled=!selected;
  if(!selected)mode.value='all';
  last=selected;
  const result=atlas.page(offset,mode.value,selected,document);
  offset=result.start;
  $('links-prev').disabled=!offset;
  $('links-next').disabled=result.end===result.total;
  $('links-page').value=String(1+offset/count);
  $('links-page').max=String(Math.max(1,Math.ceil(result.total/count)));
  $('links-total').textContent='/ '+$('links-page').max;
  return result.svg;
 }
 function follow(id){
  if(bar.hidden)return;
  const position=atlas.first.get(id);
  if(mode.value!=='all'){if(last!==id)jump(0);}
  else if(position!==undefined&&!Array.from($('diagram').querySelectorAll('[data-block-id]')).some(el=>el.dataset.blockId===id))jump(position);
  else{last=id;mode.disabled=!id;}
 }
 return {show,follow};
}
