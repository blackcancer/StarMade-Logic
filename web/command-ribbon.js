import {translate} from './language.js';
import {icon,commandIcon} from './interface-icons.js';
/** @fileoverview Searchable commands and quick access bound to live workbench actions. */
import {commands} from './workbench-commands.js';

const bands={
  Circuit:['add','select-circuit','select-all','clear-selection','auto-layout','arrange-selection','lock-symbols','group-selection','align-row','align-column','space-x','space-y','duplicate-selection','remove'],
  Navigate:['problems','nav-back','nav-forward','bookmarks','toggle-map','wire-mode','find-block','focus-selection','zoom-out','zoom-in','fit','toggle-panels'],
  Output:['drawing','scenarios','save-template','svg','blocks-csv','links-csv','build-dossier','sim-export']
};
const physical=['add','select-circuit','select-all','clear-selection','move-selection','duplicate-selection','remove'];
const contextual={
  layer:[...physical,'layer-adjacent'],
  native:[...physical,'native-expand'],
  timeline:['probe-pin','edge-prev','edge-next','signal-cause','signal-freeze','trace-review','scenarios']
};
const labels={
  'layer-adjacent':'Adjacent layers','native-expand':'Expand 3D','probe-pin':'Toggle probe',
  'edge-prev':'Previous transition','edge-next':'Next transition','signal-cause':'Cause',
  'signal-freeze':'Compare','trace-review':'Trace…','group-selection':'Group…','move-selection':'Move, rotate, mirror…',
  drawing:'Drawing sheets · PDF',problems:'Problems',scenarios:'Test scenarios','lock-symbols':'Lock / unlock',
  'nav-back':'Back','nav-forward':'Forward',bookmarks:'Bookmarks','toggle-map':'Mini-map','wire-mode':'Cable visibility',
  'find-block':'Find block','focus-selection':'Focus selection',add:'Add block', 'select-circuit':'Select circuit',
  'clear-selection':'Clear selection','zoom-in':'Zoom in','zoom-out':'Zoom out',fit:'Fit view',
  'toggle-panels':'Toggle panels', 'workspace-settings':'Workspace settings','show-help':'Workbench help'
};
const fold=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const storage='sml.appearance.v1';

export function installRibbon(win,host){
  const doc=win.document,$=id=>doc.getElementById(id);
  const tr=key=>translate(doc,key);
  const items=new Map();
  for(const id of new Set([...Object.values(bands).flat(),...Object.values(contextual).flat(),...Object.keys(commands),
    ...[...doc.querySelectorAll('#file-menu button')].map(b=>b.id),'workspace-settings','show-help'])){
    const source=$(id);
    items.set(id,{source,label:labels[id]||commands[id]?.label||source.textContent.trim()});
  }
  let prefs={};
  try{prefs=JSON.parse(win.localStorage.getItem(storage))||{};}catch{/* session defaults */}
  const pinned=new Set(Array.isArray(prefs.pins)?prefs.pins.filter(id=>items.has(id)):[]);
  let band=Object.hasOwn(bands,prefs.band)?prefs.band:'Circuit';
  const sizes=[['density','density','normal'],['type-size','size',14],['icon-size','icon',18],['snap-step','grid',10]];
  for(const [id,key,fallback] of sizes){
    const select=$(id);
    select.value=String(prefs[key]);
    if(!select.value)select.value=String(fallback);
    select.onchange=apply;
  }
  function apply(){
    const size=Number($('type-size').value),icon=Number($('icon-size').value),density=$('density').value;
    doc.body.dataset.density=density;
    doc.body.style.setProperty('--ui-size',size+'px');
    doc.body.style.setProperty('--icon-size',icon+'px');
    const data={density,size,icon,grid:Number($('snap-step').value),pins:[...pinned],band,open:!$('ribbon').hidden};
    try{win.localStorage.setItem(storage,JSON.stringify(data));}catch{host.status(tr('Appearance kept for this session only.'));}
    win.dispatchEvent(new win.Event('resize'));
  }
  function button(text,run){
    const b=doc.createElement('button');b.textContent=text;b.onclick=run;return b;
  }
  let view='schematic',count=1,large=false;
  function applicable(id){
    if(contextual.timeline.includes(id)&&id!=='scenarios')return view==='timeline';
    if(id==='move-selection')return view==='native'||view==='layer';
    if(id==='layer-adjacent')return view==='layer';
    if(id==='native-expand')return view==='native';
    if(['toggle-map','wire-mode'].includes(id))return view==='schematic'&&!large;
    if(['group-selection','auto-layout','lock-symbols','arrange-selection','align-row','align-column','space-x','space-y'].includes(id))return view==='schematic'&&large!==true;
    return true;
  }
  function visible(id){
    if(!applicable(id))return false;
    if(['space-x','space-y'].includes(id))return count>=3;
    if(['align-row','align-column','arrange-selection'].includes(id))return count>=2;
    if(['focus-selection','select-circuit','clear-selection','duplicate-selection','remove','group-selection','lock-symbols','move-selection','wire-mode','probe-pin','edge-prev','edge-next'].includes(id))return count>0;
    if(id==='sim-export')return view==='timeline';
    return true;
  }
  function sync(b,source){
    b.disabled=source.disabled||!applicable(source.id);
    if(source.id==='layer-adjacent')b.setAttribute('aria-pressed',String(source.checked));
    else if(source.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',source.getAttribute('aria-pressed'));
  }
  function proxy(id){
    const {source,label:original}=items.get(id),label=tr(original);
    const b=button(label,()=>{ $('finder').close();source.click(); });
    b.prepend(commandIcon(doc,id));b.dataset.run=id;sync(b,source);b.dataset.tooltip=label;
    return b;
  }
  const quick=()=>$('quick-access').replaceChildren(...Array.from(pinned,proxy));
  const observer=new win.MutationObserver(records=>{
    for(const {target} of records)for(const button of doc.querySelectorAll(`[data-run="${target.id}"]`))sync(button,target);
  });
  for(const {source} of items.values())observer.observe(source,{attributes:true,attributeFilter:['disabled','aria-pressed']});
  function populate(){
    const ids=band==='Circuit'&&view!=='schematic'?contextual[view]:bands[band];
    $('band-actions').replaceChildren(...ids.filter(visible).map(proxy));
  }
  function context(next,size,oversized){
    size=Math.min(3,size);
    if(view===next&&count===size&&large===oversized)return;
    view=next;count=size;large=oversized;
    const active=doc.activeElement;
    populate();
    for(const b of $('quick-access').children)sync(b,$(b.dataset.run));
    if(active.dataset.run&&!active.isConnected){
      const replacement=$('band-actions').querySelector('[data-run="'+active.dataset.run+'"]');
      (replacement||$('toggle-ribbon')).focus();
    }
  }
  $('layer-adjacent').addEventListener('change',()=>{
    for(const b of doc.querySelectorAll('[data-run="layer-adjacent"]'))sync(b,$('layer-adjacent'));
  });
  function showBand(name,open){
    band=name;$('ribbon').hidden=!open;
    $('toggle-ribbon').setAttribute('aria-expanded',String(open));
    for(const b of $('ribbon-tabs').children)b.setAttribute('aria-pressed',String(open&&b.dataset.band===band));
    populate();apply();
  }
  for(const name of Object.keys(bands)){
    const tab=button(name,()=>showBand(name,band!==name||$('ribbon').hidden));
    tab.dataset.band=name;$('ribbon-tabs').append(tab);
    tab.onkeydown=event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
      const tabs=[...$('ribbon-tabs').children],i=tabs.indexOf(tab),count=tabs.length;
      const indices={ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1};
      if(!Object.hasOwn(indices,event.key))return;
      event.preventDefault();event.stopPropagation();
      const next=tabs[indices[event.key]];
      showBand(next.dataset.band,true);next.focus();
    };
  }
  $('toggle-ribbon').onclick=()=>showBand(band,$('ribbon').hidden);
  $('workspace-settings').onclick=()=>$('appearance').showModal();
  $('settings-close').onclick=()=>$('appearance').close();
  let blocks=false,index=0;
  const results=$('finder-results'),field=$('finder-search');
  function search(){
    const terms=fold(field.value).split(/\s+/),rows=[];
    const matches=text=>terms.every(term=>fold(text).includes(term));
    index=0;
    if(blocks){
      for(const {id,label} of host.blocks()){
        if(!matches(label))continue;
        const result=button(label,()=>{$('finder').close();host.locate(id);});
        result.dataset.blockId=id;rows.push(result);
        if(rows.length===100)break;
      }
    }else for(const [id,{label}] of items){
      if(!matches(label+' '+tr(label)))continue;
      const row=doc.createElement('div'),action=proxy(id);
      const pin=button('',()=>{
        if(pinned.has(id))pinned.delete(id);else pinned.add(id);
        quick();apply();search();field.focus();
      });
      pin.append(icon(doc,'pin'));pin.dataset.pin=id;pin.setAttribute('aria-label',tr('Pin')+' '+tr(label));pin.setAttribute('aria-pressed',String(pinned.has(id)));
      const hint=doc.createElement('kbd');hint.textContent=host.hint(id)||'';
      action.append(hint);row.append(action,pin);rows.push(row);
    }
    results.replaceChildren(...rows);
    if(!rows.length)results.textContent=tr('No matches');
    mark();
  }
  const options=()=>[...results.querySelectorAll('button:not([data-pin]):enabled')];
  function mark(){
    options().forEach((button,i)=>button.classList.toggle('highlighted',i===index));
  }
  field.oninput=search;
  field.onkeydown=event=>{
    if(event.key==='Escape'){event.preventDefault();$('finder').close();return;}
    const list=options();
    if(!list.length)return;
    if(event.key==='Enter'){event.preventDefault();list[index].click();}
    if(['ArrowDown','ArrowUp'].includes(event.key)){
      event.preventDefault();index=(index+list.length+(event.key==='ArrowDown'?1:-1))%list.length;mark();
      list[index].scrollIntoView({block:'nearest'});
    }
  };
  function open(findBlocks){
    blocks=findBlocks;field.value='';$('finder-title').textContent=tr(blocks?'Find block':'Commands');
    $('finder').showModal();search();field.focus();
  }
  $('finder-close').onclick=()=>$('finder').close();
  $('find-command').onclick=()=>open(false);
  $('find-block').onclick=()=>open(true);
  quick();showBand(band,prefs.open===true);
  return Object.assign(()=>{quick();showBand(band,!$('ribbon').hidden);},{context});
}
