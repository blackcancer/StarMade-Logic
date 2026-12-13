import {translate} from './language.js';
/** @fileoverview Per-workspace logical key bindings shared by commands, help and menus. */
import {commands} from './workbench-commands.js';

const storage='sml.shortcuts.v1';
const defaults=new Map();
for(const [id,c] of Object.entries(commands))if(id!=='sim-pause')defaults.set(id,[c.shortcut,id==='sim-run'?'Play / pause':c.label]);
for(const [id,key,label] of [
 ['find-command','Ctrl+Shift+P','Search commands'],['find-block','Ctrl+F','Find a block'],
 ['group-selection','Ctrl+G','Group schematic selection'],['problems','Ctrl+Shift+M','Open Problems'],
 ['next-problem','F8','Next problem'],['prev-problem','Shift+F8','Previous problem'],
 ['nav-back','Alt+ArrowLeft','Back'],['nav-forward','Alt+ArrowRight','Forward'],
 ['toggle-map','M','Schematic mini-map'],['focus-selection','F','Focus selection'],
 ['rename','F2','Rename reference'],['wire','C','Connect'],['unwire','Shift+C','Disconnect'],
 ['native-expand','Alt+Enter','Expand 3D'],['native-palette-toggle','P','3D palette'],
 ['native-inspector-toggle','I','3D inspector'],['rotate-brush','R','Rotate placement brush'],
 ['rotate-back','Shift+R','Rotate brush backwards'],['prev-project','Ctrl+PageUp','Previous project'],
 ['next-project','Ctrl+PageDown','Next project']
])defaults.set(id,[key,label]);

export function defaultHint(id){return defaults.get(id)?.[0];}
const aliases=new Map([['Ctrl+Y','redo'],['Ctrl+K','find-block']]);
const reserved=new Set(['Ctrl+T','Ctrl+N','Ctrl+W','Ctrl+L','Ctrl+R','Ctrl+P','Ctrl+Shift+T','Ctrl+Shift+W','Alt+F4','Shift+F10','Alt+Enter']);
function permitted(key){
 return /^(Ctrl\+|Alt\+)?(Shift\+)?([A-Z]|F(?:[2-9]|10)|ArrowLeft|ArrowRight|Space|Delete|PageUp|PageDown|Enter)$/.test(key)
  &&!reserved.has(key)&&key!=='Enter'&&key!=='Shift+Enter';
}
function chord(e){
 const key=e.key===' '?'Space':e.key.length===1?e.key.toUpperCase():e.key;
 return (e.ctrlKey||e.metaKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey?'Shift+':'')+key;
}
export function installShortcuts(doc){
 const tr=key=>translate(doc,key);
 const $=id=>doc.getElementById(id);
 const dialog=$('shortcut-dialog'),select=$('shortcut-command'),record=$('shortcut-record'),status=$('shortcut-status');
 const bindings=new Map(),lookup=new Map(),tips=new Map();
 let recording=false;
 for(const [id,[,label]] of defaults)select.add(new doc.defaultView.Option(label,id));
 function conflict(id,key){
  if(key!==defaults.get(id)[0]&&(!permitted(key)||aliases.has(key)&&aliases.get(key)===id))return tr('Reserved key. Choose another combination.');
  const owner=lookup.get(key);
  if(owner&&owner!==id)return tr('Already assigned to')+' '+tr(defaults.get(owner)[1])+'.';
  return '';
 }
 function reset(){
  lookup.clear();bindings.clear();
  for(const [id,[key]] of defaults){bindings.set(id,key);lookup.set(key,id);}
  for(const [key,id] of aliases)lookup.set(key,id);
 }
 function assign(id,key){
  lookup.delete(bindings.get(id));bindings.set(id,key);lookup.set(key,id);
 }
 reset();
 try{
  const saved=JSON.parse(doc.defaultView.localStorage.getItem(storage));
  if(Array.isArray(saved)){
   const seen=new Set();
   for(const [id] of saved){
    if(seen.has(id))throw Error('Duplicate command');
    seen.add(id);lookup.delete(bindings.get(id));
   }
   for(const [id,key] of saved){
    if(!defaults.has(id)||typeof key!=='string'||conflict(id,key))throw Error('Invalid binding');
    bindings.set(id,key);lookup.set(key,id);
   }

  }
 }catch{reset();}
 function hint(id){return bindings.get(id==='sim-pause'?'sim-run':id);}
 function update(){
  for(const id of [...bindings.keys(),'sim-pause']){
   const key=hint(id);
   const extra=id==='focus-selection'?',#native-focus':'';
   for(const node of doc.querySelectorAll('#'+id+',[data-command="'+id+'"]'+extra)){
    node.setAttribute('aria-keyshortcuts',key.replace('Ctrl','Control'));
    const kbd=node.querySelector('kbd');
    if(kbd)kbd.textContent=key;
    if(!tips.has(node))tips.set(node,(node.dataset.tooltip||defaults.get(lookup.get(key))[1]).replace(/(?: · (?:Ctrl|Alt|M).*|\. (?:Ctrl\s*\+.*|Delete|F)| \((?:R \/ Shift\+R|P|I|Alt\+Enter)\))$/,''));
    node.dataset.tooltip=tr(tips.get(node))+' · '+key;
   }
  }
  record.textContent=hint(select.value);
 }
 function stop(){
  recording=false;record.setAttribute('aria-pressed','false');record.textContent=hint(select.value);status.textContent='';
 }
 function persist(){
  stop();update();
  try{
   doc.defaultView.localStorage.setItem(storage,JSON.stringify([...bindings].filter(([id,key])=>key!==defaults.get(id)[0])));
   status.textContent=tr('Saved on this device.');
  }catch{status.textContent=tr('Storage unavailable. Applied for this session.');}
 }
 function change(key){
  const id=select.value,error=conflict(id,key);
  if(error){status.textContent=error;return;}
  assign(id,key);persist();
 }
 $('edit-shortcuts').onclick=()=>{stop();dialog.showModal();select.focus();};
 $('shortcut-close').onclick=()=>{stop();dialog.close();};
 dialog.oncancel=stop;select.onchange=stop;
 $('shortcut-reset').onclick=()=>change(defaults.get(select.value)[0]);
 $('shortcut-all').onclick=()=>{reset();persist();};
 record.onblur=stop;
 record.onclick=()=>{
  if(recording){stop();return;}
  recording=true;record.setAttribute('aria-pressed','true');record.textContent=tr('Press keys…');
  status.textContent=tr('Escape cancels. Use letters, F2–F10 or navigation keys.');
 };
 dialog.addEventListener('keydown',e=>{
  if(!recording)return;
  e.preventDefault();e.stopPropagation();
  if(e.key==='Escape'){stop();return;}
  if(['Control','Alt','Shift','Meta'].includes(e.key)||e.repeat)return;
  change(chord(e));
 });
 update();
 function resolve(e){
  if(e.isComposing)return null;
  return lookup.get(chord(e));
 }
 return {resolve,hint,update};
}
