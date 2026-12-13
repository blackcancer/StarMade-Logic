import {translate} from './language.js';
import {icon} from './interface-icons.js';
/** @fileoverview Session navigation, selection and overview. No authoring writes. */
export function createNavigation(doc,host){
  const $=id=>doc.getElementById(id),panel=$('diagram'),map=$('overview'),surface=$('map-surface');
  const tr=key=>translate(doc,key);
  const capture=()=>({...host.capture(),mode});
  const past=[],future=[],marks=new Map();
  let replay=false,enabled=false,mode='all',source=null,viewport=null,panId=null,box=null;
  function availability(){
    $('nav-back').disabled=!past.length;
    $('nav-forward').disabled=!future.length;
  }
  function remember(){
    if(replay)return;
    past.push(capture());
    if(past.length>100)past.shift();
    future.length=0;availability();
  }
  function jump(location){
    mode=location.mode;replay=true;
    try{host.restore(location);}finally{replay=false;availability();}
  }
  function travel(from,to){
    to.push(capture());jump(from.pop());
  }
  $('nav-back').onclick=()=>travel(past,future);
  $('nav-forward').onclick=()=>travel(future,past);
  availability();
  const dialog=$('bookmark-dialog'),name=$('bookmark-name'),list=$('bookmark-list');
  function renderMarks(){
    list.replaceChildren();
    for(const [label,location] of marks){
      const row=doc.createElement('div'),go=doc.createElement('button'),remove=doc.createElement('button');
      go.textContent=label+' · '+tr(({schematic:'Schematic',layer:'Layer plan',timeline:'Signals',native:'Native 3D'})[location.view]);go.onclick=()=>{dialog.close();remember();jump(location);};
      remove.append(icon(doc,'close'));remove.setAttribute('aria-label',tr('Remove bookmark')+' · '+label);
      remove.onclick=()=>{marks.delete(label);renderMarks();name.focus();};
      row.append(go,remove);list.append(row);
    }
  }
  $('bookmarks').onclick=()=>{renderMarks();dialog.showModal();name.focus();};
  $('bookmark-close').onclick=()=>dialog.close();
  $('bookmark-save').onclick=()=>{
    if(!name.value.trim())return;
    marks.set(name.value.trim(),capture());renderMarks();name.value='';
  };
  name.onkeydown=e=>{if(e.key==='Enter')$('bookmark-save').click();};

  function updateViewport(){
    if(map.hidden||!viewport)return;
    const rect=source.getBoundingClientRect();
    const width=Math.max(1,rect.width),height=Math.max(1,rect.height);
    viewport.setAttribute('x',String(panel.scrollLeft/width*100)+'%');
    viewport.setAttribute('y',String(panel.scrollTop/height*100)+'%');
    viewport.setAttribute('width',String(Math.min(1,panel.clientWidth/width)*100)+'%');
    viewport.setAttribute('height',String(Math.min(1,panel.clientHeight/height)*100)+'%');
  }
  function drawMap(svg){
    source=svg;
    const create=(tag,attrs)=>{
      const el=doc.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
      return el;
    };
    const bounds=svg.viewBox.baseVal;
    const miniature=create('svg',{viewBox:'0 0 '+bounds.width+' '+bounds.height});
    const body=create('g',{transform:'translate('+(-bounds.x)+' '+(-bounds.y)+')'});
    for(const wire of svg.querySelectorAll('[data-wire]'))body.append(create('path',{'data-map-net':'',d:wire.getAttribute('d'),stroke:wire.getAttribute('stroke')}));
    for(const node of svg.querySelectorAll('[data-block-id]')){
      const rect=create('rect',{'data-map-block':node.dataset.blockId,transform:node.getAttribute('transform'),x:18,y:15,width:84,height:46,rx:6});
      const title=create('title',{});title.textContent=node.getAttribute('aria-label');rect.append(title);body.append(rect);
    }
    viewport=create('rect',{class:'map-window'});
    miniature.append(body,viewport);surface.replaceChildren(miniature);
    surface.style.aspectRatio=bounds.width+' / '+bounds.height;
  }
  function refresh(){
    const active=host.view()==='schematic',ids=host.selected(),svg=panel.querySelector('svg[data-routing-detail="full"]');
    $('wire-mode').hidden=$('toggle-map').hidden=!active||!!panel.querySelector('[data-routing-detail="overview"]');
    $('wire-mode').disabled=!active||!ids.size;
    $('toggle-map').disabled=!active||!svg;
    if(!ids.size)mode='all';
    map.hidden=!enabled||!active||!svg;
    panel.dataset.visibility=active?mode:'all';
    const visibility=tr(({all:'All cables',selection:'Selection cables',isolate:'Isolated cables'})[mode]);
    $('wire-mode').setAttribute('aria-label',visibility);
    $('wire-mode').dataset.tooltip=visibility+' · '+tr('Cycle all, selection and isolation');
    $('wire-mode').setAttribute('aria-pressed',String(mode!=='all'));
    $('toggle-map').setAttribute('aria-pressed',String(!map.hidden));
    if(!active||!svg)return;
    if(!map.hidden){
      if(source!==svg)drawMap(svg);
      for(const rect of surface.querySelectorAll('[data-map-block]'))rect.classList.toggle('picked',ids.has(rect.dataset.mapBlock));
      updateViewport();
    }
    const related=new Set(ids),roles=new Map();
    for(const wire of svg.querySelectorAll('[data-wire],[data-cross-reference]')){
      const {controllerId,targetId,edgeId}=wire.dataset;
      if(ids.has(controllerId)){roles.set(edgeId,'out');related.add(targetId);}
      else if(ids.has(targetId)){roles.set(edgeId,'in');related.add(controllerId);}
    }
    for(const path of svg.querySelectorAll('[data-edge-id]'))path.dataset.relation=roles.get(path.dataset.edgeId)||'other';
    for(const node of svg.querySelectorAll('[data-block-id]'))node.classList.toggle('outside',!related.has(node.dataset.blockId));
  }
  $('wire-mode').onclick=()=>{mode=({all:'selection',selection:'isolate',isolate:'all'})[mode];refresh();};
  $('toggle-map').onclick=()=>{enabled=!enabled;refresh();};
  $('map-close').onclick=()=>{enabled=false;refresh();$('toggle-map').focus();};
  $('map-expand').onclick=()=>map.classList.toggle('large');
  panel.addEventListener('scroll',updateViewport);
  // SVG preserves its aspect ratio when the overview hits its height limit.
  // Subtract the margins before converting clicks to drawing coordinates.
  let grab=null;
  function seek(event){
    const area=surface.getBoundingClientRect(),size=source.getBoundingClientRect();
    const scale=Math.min(area.width/size.width,area.height/size.height);
    if(!Number.isFinite(scale)||scale<=0)return;
    const origin=grab?{x:grab.x-grab.left*scale,y:grab.y-grab.top*scale}:{
      x:area.left+(area.width-size.width*scale)/2+panel.clientWidth*scale/2,
      y:area.top+(area.height-size.height*scale)/2+panel.clientHeight*scale/2
    };
    panel.scrollTo((event.clientX-origin.x)/scale,(event.clientY-origin.y)/scale);
    updateViewport();
  }
  surface.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    remember();
    const id=event.target.closest('[data-map-block]')?.dataset.mapBlock;
    if(id){host.locate(id);return;}
    const r=viewport.getBoundingClientRect();
    const inside=event.clientX>=r.left&&event.clientX<r.right&&event.clientY>=r.top&&event.clientY<r.bottom;
    grab=inside?{x:event.clientX,y:event.clientY,left:panel.scrollLeft,top:panel.scrollTop}:null;
    panId=event.pointerId;surface.setPointerCapture(panId);
    surface.classList.toggle('dragging',inside);
    if(!inside)seek(event);
  });
  surface.addEventListener('pointermove',event=>{if(panId===event.pointerId)seek(event);});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,()=>{panId=null;grab=null;surface.classList.remove('dragging');});
  surface.addEventListener('wheel',event=>{
    event.preventDefault();$(event.deltaY<0?'zoom-in':'zoom-out').click();seek(event);
  },{passive:false});
  surface.onkeydown=event=>{
    event.stopPropagation();
    if(event.key==='Escape')$('map-close').click();
    const delta=({ArrowLeft:[-64,0],ArrowRight:[64,0],ArrowUp:[0,-64],ArrowDown:[0,64]})[event.key];
    if(delta){event.preventDefault();panel.scrollTo(panel.scrollLeft+delta[0],panel.scrollTop+delta[1]);}
  };

  const outline=$('selection-window');
  function cancel(){box=null;outline.hidden=true;}
  function start(event){
    box={x:event.clientX,y:event.clientY,id:event.pointerId,add:event.ctrlKey||event.metaKey,remove:event.altKey};
    panel.setPointerCapture(event.pointerId);event.preventDefault();
  }
  panel.addEventListener('pointermove',event=>{
    if(!box||box.id!==event.pointerId)return;
    box.left=Math.min(box.x,event.clientX);box.right=Math.max(box.x,event.clientX);
    box.top=Math.min(box.y,event.clientY);box.bottom=Math.max(box.y,event.clientY);
    box.cross=event.clientX<box.x;
    outline.classList.toggle('cross',box.cross);outline.hidden=false;
    Object.assign(outline.style,{left:box.left+'px',top:box.top+'px',width:box.right-box.left+'px',height:box.bottom-box.top+'px'});
  });
  panel.addEventListener('pointerup',event=>{
    if(!box||box.id!==event.pointerId)return;
    const bounds=box;cancel();
    if(bounds.left===undefined)return;
    const picked=new Set(bounds.add||bounds.remove?host.selected():[]);
    for(const node of panel.querySelectorAll('[data-block-id]')){
      const r=node.getBoundingClientRect();
      if(r.right<=r.left)continue;
      const hit=bounds.cross?r.left<=bounds.right&&r.right>=bounds.left&&r.top<=bounds.bottom&&r.bottom>=bounds.top:
        r.left>=bounds.left&&r.right<=bounds.right&&r.top>=bounds.top&&r.bottom<=bounds.bottom;
      if(hit){
        if(bounds.remove)picked.delete(node.dataset.blockId);else picked.add(node.dataset.blockId);
      }
    }
    host.select([...picked]);
  });
  for(const kind of ['pointercancel','lostpointercapture'])panel.addEventListener(kind,cancel);
  function reset(){
    cancel();past.length=0;future.length=0;marks.clear();renderMarks();availability();
    mode='all';source=null;viewport=null;surface.replaceChildren();
  }
  function saveLocation(){
    return {past:[...past],future:[...future],marks:[...marks],mode};
  }
  function resume(location){
    reset();
    past.push(...location.past);future.push(...location.future);
    for(const [key,value] of location.marks)marks.set(key,value);
    mode=location.mode;renderMarks();availability();
  }
  return {refresh,remember,reset,updateViewport,start,cancel,saveLocation,resume};
}
