import {translate} from './language.js';
/** @fileoverview Dockable workspace panels. Preferences contain presentation only, never circuit data. */
export function createWorkspaceLayout(win) {
  const doc=win.document, key='sml.workspace.v1';
  const panels=[...doc.querySelectorAll('[data-dock-panel]')];
  const widths={library:220,inspector:264};
  const defaults=()=>Object.fromEntries(panels.map((panel,index)=>[panel.dataset.dockPanel,{mode:'docked',dockWidth:widths[panel.dataset.dockPanel],x:48+index*80,y:112+index*24,width:300,height:440}]));
  let state=defaults(),drag=null;
  try {
    const saved=JSON.parse(win.localStorage.getItem(key));
    if(saved&&typeof saved==='object')for(const id of Object.keys(state)){
      const entry=saved[id];
      if(entry&&['docked','floating','hidden'].includes(entry.mode)&&['x','y','width','height'].every(field=>Number.isFinite(entry[field])))state[id]={mode:entry.mode,dockWidth:Number.isFinite(entry.dockWidth)?entry.dockWidth:widths[id],x:entry.x,y:entry.y,width:entry.width,height:entry.height};
    }
  } catch { /* Storage can be unavailable or contain an obsolete value. */ }
  function save(){try{win.localStorage.setItem(key,JSON.stringify(state));}catch{doc.getElementById('layout-status').textContent=translate(doc,'Layout kept for this session; browser storage unavailable.');}}
  function clamp(entry){
    entry.width=Math.max(200,Math.min(entry.width,win.innerWidth-16));
    entry.height=Math.max(120,Math.min(entry.height,win.innerHeight-16));
    entry.x=Math.max(8,Math.min(entry.x,win.innerWidth-entry.width-8));
    entry.y=Math.max(8,Math.min(entry.y,win.innerHeight-entry.height-8));
  }
  function render(){
    for(const panel of panels){
      const id=panel.dataset.dockPanel,entry=state[id];clamp(entry);
      panel.dataset.dockState=entry.mode;
      const splitter=panel.querySelector('[role=separator]');
      splitter.setAttribute('aria-label',translate(doc,'Resize')+' '+translate(doc,panel.dataset.panelName));
      splitter.dataset.tooltip=translate(doc,'Drag or use arrow keys to resize. Double-click to reset.');
      const max=Math.min(480,Math.max(200,Math.floor((win.innerWidth-320)/2)));
      const size=Math.round(Math.max(200,Math.min(max,entry.dockWidth)));
      splitter.setAttribute('aria-valuenow',String(size));splitter.setAttribute('aria-valuemax',String(max));
      doc.body.style.setProperty('--'+id+'-size',size+'px');
      for(const field of ['x','y','width','height'])panel.style.setProperty('--panel-'+field,entry[field]+'px');
      for(const button of doc.querySelectorAll(`[data-panel-show="${id}"]`))button.setAttribute('aria-pressed',String(entry.mode!=='hidden'));
      const floating=entry.mode==='floating',button=panel.querySelector('[data-panel-float]');
      button.dataset.floating=String(floating);button.setAttribute('aria-label',translate(doc,floating?'Dock':'Float')+' '+translate(doc,panel.dataset.panelName));
      button.dataset.tooltip=translate(doc,floating?'Dock panel':'Float panel');
    }
    for(const side of ['library','inspector'])doc.body.classList.toggle(side+'-undocked',state[side].mode!=='docked');
  }
  function changed(){render();save();win.dispatchEvent(new win.Event('resize'));}
  function reveal(id){state[id].mode=state[id].mode==='hidden'?'docked':state[id].mode;doc.body.classList.remove('panels-hidden');changed();}
  function toggle(id){const entry=state[id];entry.mode=entry.mode==='floating'?'docked':'floating';changed();}
  function restore(){state=defaults();doc.body.classList.remove('panels-hidden');doc.getElementById('layout-status').textContent=translate(doc,'Default layout restored.');changed();}
  for(const button of doc.querySelectorAll('[data-panel-show]'))button.addEventListener('click',()=>reveal(button.dataset.panelShow));
  doc.getElementById('restore-layout').addEventListener('click',restore);
  for(const panel of panels){
    const id=panel.dataset.dockPanel,header=panel.querySelector('[data-panel-handle]');
    const splitter=doc.createElement('div'),sign=id==='library'?1:-1;
    splitter.tabIndex=0;splitter.setAttribute('role','separator');splitter.setAttribute('aria-orientation','vertical');
    splitter.setAttribute('aria-valuemin','200');

    panel.append(splitter);
    let resize=null;
    const setWidth=value=>{
      state[id].dockWidth=Math.min(Number(splitter.getAttribute('aria-valuemax')),Math.max(200,value));
      render();
    };
    splitter.onkeydown=event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();event.stopPropagation();
      setWidth(Number(splitter.getAttribute('aria-valuenow'))+sign*(event.key==='ArrowRight'?8:-8));changed();
    };
    splitter.ondblclick=()=>{state[id].dockWidth=widths[id];changed();};
    splitter.addEventListener('pointerdown',event=>{
      resize={x:event.clientX,width:Number(splitter.getAttribute('aria-valuenow'))};
      splitter.setPointerCapture(event.pointerId);
    });
    splitter.addEventListener('pointermove',event=>{if(resize)setWidth(resize.width+sign*(event.clientX-resize.x));});
    const finishResize=()=>{resize=null;changed();};
    splitter.addEventListener('pointerup',finishResize);splitter.addEventListener('pointercancel',finishResize);
    panel.querySelector('[data-panel-hide]').addEventListener('click',event=>{event.preventDefault();state[id].mode='hidden';changed();doc.querySelector(`[data-panel-show="${id}"]`).focus();});
    panel.querySelector('[data-panel-float]').addEventListener('click',event=>{event.preventDefault();toggle(id);});
    header.addEventListener('dblclick',event=>{if(event.target.closest('button'))return;event.preventDefault();toggle(id);});
    header.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('button')||state[id].mode!=='floating')return;
      event.preventDefault();drag={id,x:event.clientX,y:event.clientY,left:state[id].x,top:state[id].y};
      header.setPointerCapture(event.pointerId);
    });
    header.addEventListener('pointermove',event=>{
      if(!drag||drag.id!==id)return;
      const distance=id==='library'?event.clientX:win.innerWidth-event.clientX;
      if(distance>=0&&distance<32)doc.body.dataset.snap=id;else delete doc.body.dataset.snap;
      state[id].x=drag.left+event.clientX-drag.x;state[id].y=drag.top+event.clientY-drag.y;render();
    });
    header.addEventListener('lostpointercapture',()=>{drag=null;delete doc.body.dataset.snap;});
    panel.addEventListener('pointerup',()=>{
      if(state[id].mode!=='floating')return;
      if(doc.body.dataset.snap===id){state[id].mode='docked';delete doc.body.dataset.snap;}
      const rect=panel.getBoundingClientRect();
      if(rect.width>=200&&rect.height>=120){state[id].width=rect.width;state[id].height=rect.height;}
      drag=null;changed();
    });
  }
  const profile=doc.getElementById('profile');
  profile.onchange=()=>{
    const name=profile.value;
    if(!name)return;
    const tab={design:'schematic',simulation:'timeline',construction:'native',debug:'timeline'}[name];
    state=defaults();
    if(name==='simulation')state.library.mode='hidden';
    if(name==='construction')state.inspector.mode='hidden';
    if(name==='debug')state.inspector.dockWidth=340;
    doc.body.classList.remove('panels-hidden');changed();
    doc.querySelector('[data-view="'+tab+'"]').click();profile.value='';
  };
  win.addEventListener('resize',render);render();
  return {reveal,restore,render};
}
