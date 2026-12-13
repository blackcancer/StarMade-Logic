import {translate} from './language.js';
/** @fileoverview Virtual X/Z plane with cached native faces and cancellable viewport updates. */
import {layerCell,neighbourGroup} from '../src/visual/AnalysisViews.js';
import {escapeXml as esc} from '../src/export/ConstructionPlan.js';


const size=180;
function plane(index,y,adjacent){
 const main=index.floors.get(y);
 const neighbours=adjacent?[...index.floors.get(y-1)??[],...index.floors.get(y+1)??[]]:[];
 const all=main.concat(neighbours);
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const {position:{x,z}} of all){
  x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1);
 }
 if(all.length<=96&&Math.max(x1,3)-Math.min(x0,0)<=1024&&Math.max(z1,1)-Math.min(z0,0)<=1024)return null;
 const width=(x1-x0+1)*size+120,height=(z1-z0+1)*size+120;
 const rows=new Map();
 for(const block of all){
  const z=block.position.z;
  if(!rows.has(z))rows.set(z,[]);
  rows.get(z).push(block);
 }
 for(const row of rows.values())row.sort((a,b)=>a.position.x-b.position.x);
 return {width,height,rows,main,all,x0,z0,y,index,adjacent};
}
function visible(p,left,top,right,bottom){
 const result=[];
 for(let z=Math.max(p.z0,top);z<=bottom;z++){
  const row=p.rows.get(z);
  if(!row)continue;
  let a=0,b=row.length;
  while(a<b){
   const mid=(a+b)>>1;
   if(row[mid].position.x<left)a=mid+1;else b=mid;
  }
  for(let i=a;i<row.length&&row[i].position.x<=right;i++)result.push(row[i]);
 }
 return result;
}
export function layerWindow(panel,decorate){
 const tr=key=>translate(panel.ownerDocument,key);
 let current,active,appearance,frame,scale=1,cache=new Map(),cells=[];
 function cell(block,value){
  const key=panel.ownerDocument.documentElement.lang+'|'+current.y+'|'+block.id+'|'+value;
  if(!cache.has(key)){
   if(cache.size>=512)cache.delete(cache.keys().next().value);
   cache.set(key,layerCell(block,value,appearance,current.y,tr));
  }
  return cache.get(key);
 }
 function stop(){
  window.cancelAnimationFrame(frame);current=null;cells=[];
 }
 function refresh(states){
  active=new Map((states??[]).map(s=>[s.blockId,s.active]));
  for(const node of cells){
   const block=current.index.byId.get(node.dataset.blockId??node.dataset.neighbour);
   const value=active.get(block.id)??block.active;
   if(String(value)===node.dataset.active)continue;
   node.dataset.active=String(value);
   if(node.tagName==='rect')node.setAttribute('fill',value?'#79e4b4':'#3b9eff');
   else{
    const face=cell(block,value);
    const mark=node.querySelector('[data-vision-mark]');
    node.innerHTML=face.markup;if(mark)node.append(mark);node.setAttribute('aria-label',face.caption);
   }
  }

 }
 function paint(){
  window.cancelAnimationFrame(frame);
  const p=current,svg=panel.firstElementChild;
  const left=Math.floor((panel.scrollLeft/scale-60)/size)+p.x0-1;
  const top=Math.floor((panel.scrollTop/scale-60)/size)+p.z0-1;
  const right=left+Math.ceil(panel.clientWidth/scale/size)+3;
  const bottom=top+Math.ceil(panel.clientHeight/scale/size)+3;
  const compact=scale<.18;
  const blocks=compact?p.main:visible(p,left,top,right,bottom);
  function markup(block){
   const x=(block.position.x-p.x0)*size+60,z=(block.position.z-p.z0)*size+60;
   const value=active.get(block.id)??block.active;
   const attrs='data-block-id="'+esc(block.id)+'" data-active="'+value+'"';
   if(compact)return '<rect '+attrs+' x="'+x+'" y="'+z+'" width="165" height="165" fill="'+(value?'#79e4b4':'#3b9eff')+'"/>';
   const face=cell(block,value);
   if(block.position.y!==p.y)return neighbourGroup(block,value,p.y,x,z,face);
   return '<g '+attrs+' transform="translate('+x+' '+z+')" tabindex="0" role="button" aria-label="'+esc(face.caption)+'">'+face.markup+'<text x="10" y="20" font-size="10" fill="#8a9bb5">'+block.position.x+' / '+block.position.z+'</text></g>';
  }
  svg.innerHTML='<g data-floor=""></g><g data-neighbours=""></g>';
  let start=0;
  function batch(){
   const part=blocks.slice(start,start+128);
   svg.firstElementChild.insertAdjacentHTML('beforeend',part.filter(b=>b.position.y===p.y).map(markup).join(''));
   svg.lastElementChild.insertAdjacentHTML('beforeend',part.filter(b=>b.position.y!==p.y).map(markup).join(''));
   cells=svg.querySelectorAll('[data-block-id],[data-neighbour]');decorate();
   start+=128;
   if(start<blocks.length)frame=window.requestAnimationFrame(batch);
  }
  batch();
 }
 panel.addEventListener('scroll',()=>{
  if(current){window.cancelAnimationFrame(frame);frame=window.requestAnimationFrame(paint);}
 });
 function zoom(factor,id){
  const p=current,block=p.index.byId.get(id);
  const pos=block?.position;
  const cx=pos?(pos.x-p.x0+.5)*size+60:(panel.scrollLeft+panel.clientWidth/2)/scale;
  const cz=pos?(pos.z-p.z0+.5)*size+60:(panel.scrollTop+panel.clientHeight/2)/scale;
  scale=factor?factor*.68:Math.max(.000001,Math.min(panel.clientWidth/p.width,panel.clientHeight/p.height));
  const style=panel.firstElementChild.style;
  style.minWidth='0';style.width=p.width*scale+'px';style.height=p.height*scale+'px';
  if(factor)panel.scrollTo(Math.max(0,cx*scale-panel.clientWidth/2),Math.max(0,cz*scale-panel.clientHeight/2));
  else panel.scrollTo(0,0);
  paint();
 }
 let previous;
 function show(index,y,adjacent,faces,states,id,factor){
  if(!index.floors.has(y))return false;
  const key=y+':'+adjacent;
  index.planes??=new Map();
  if(!index.planes.has(key))index.planes.set(key,plane(index,y,adjacent));
  const next=index.planes.get(key);
  if(!next)return false;
  if(previous!==index||faces!==appearance){cache.clear();previous=index;appearance=faces;}
  current=next;
  refresh(states);
  panel.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" data-layer-window="'+y+'" role="group" aria-label="'+esc(tr('Physical layer'))+' '+y+'" viewBox="0 0 '+current.width+' '+current.height+'"></svg>';
  zoom(factor,id??current.main[0].id);
  return true;
 }
 return {show,stop,zoom,refresh,get active(){return !!current;},matches:(index,y,adjacent,faces)=>current?.index===index&&current.y===y&&current.adjacent===adjacent&&faces===appearance};
}
