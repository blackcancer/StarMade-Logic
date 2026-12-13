import {translate} from './language.js';
/** @fileoverview Compare editable fields of the focused block against the tab's confirmed savepoint. */
import {blockReference} from '/src/visual/BlockReference.js';
import {manualActivation} from '/src/simulation/BehaviorRegistry.js';
import {LogicDocument} from '/src/index.js';
import {icon} from './interface-icons.js';

const pair=p=>p.x+', '+p.y;
const display=value=>value===null?'No text':value===''?'Empty text':String(value);
const state=value=>value?'ON':'OFF';

export function fieldReview(doc,commit){
 const tr=key=>translate(doc,key);
 const $=key=>doc.getElementById('field-'+key);
 const panel=$('review'),query=$('query'),list=$('list'),summary=$('summary');
 let baseline,index,focus;
 function filter(){
   const term=query.value.trim().toLowerCase();
   for(const row of list.children)row.hidden=!row.textContent.toLowerCase().includes(term);
   $('empty').hidden=!!list.querySelector(':scope > :not([hidden])');
 }
 query.oninput=filter;
 return function update(history,id,view){
   panel.hidden=!id;
   if(!id)return;
   if(baseline!==history.savepoint||focus!==id){
     query.value='';panel.open=false;focus=id;
   }
   if(baseline!==history.savepoint){
     baseline=history.savepoint;
     index=new Map(baseline.readOnly().blocks.map(b=>[b.id,b]));
   }
   const current=history.document,b=current.block(id),saved=index.get(id);
   list.replaceChildren();
   const fresh=saved?.type!==b.type;
   let changes=0;
   function field(key,title,value,prior,apply,disabled=false){
     const row=doc.createElement('div'),label=doc.createElement('strong'),text=doc.createElement('span');
     const changed=!fresh&&prior!==value;
     label.textContent=tr(title);
     text.textContent=changed?display(prior)+' → '+display(value):display(value);
     row.append(label,text);
     if(changed){
       changes++;
       const button=doc.createElement('button');
       button.type='button';button.dataset.restore=key;
       button.disabled=disabled;
       button.dataset.tooltip=disabled?tr('Unlock this symbol first'):tr('Restore %').replace('%',tr(title));
       button.setAttribute('aria-label',button.dataset.tooltip);
       button.append(icon(doc,'undo'));
       button.onclick=()=>commit('Restore '+title,apply);
       row.append(button);
     }
     list.append(row);
   }
   field('label','Reference',blockReference(b),saved&&blockReference(saved),d=>{
     if(d.readOnly().blocks.some(other=>other.id!==id&&blockReference(other)===blockReference(saved)))throw Error('This reference is already used by another block.');
     return d.updateBlock(id,{label:saved.label});
   });
   if(view==='schematic'){
     field('locked','Position lock',state(b.locked),state(saved?.locked),d=>{
       const data=d.snapshot(),target=data.blocks.find(item=>item.id===id);
       if('locked' in saved)target.locked=saved.locked;
       else delete target.locked;
       return new LogicDocument(data);
     });
     field('layout','Diagram position',pair(b.layout),saved&&pair(saved.layout),d=>d.updateBlock(id,{layout:saved.layout}),b.locked);
   }
   if(view==='layer'||view==='native'){
     for(const axis of view==='layer'?['x','z']:['x','y','z']){
       field(axis,'Position '+axis.toUpperCase(),b.position[axis],saved?.position[axis],
         d=>d.moveBlock(id,{...d.block(id).position,[axis]:saved.position[axis]}));
     }
     field('orientation','Orientation',b.orientation,saved?.orientation,d=>d.updateBlock(id,{orientation:saved.orientation}));
   }
   if(manualActivation(b.type)==='toggle')field('active','Initial activation',state(b.active),state(saved?.active),d=>d.updateBlock(id,{active:saved.active}));
   if(b.type===479){
     const prior=fresh?null:baseline.initialText(id);
     field('text','Display text',current.initialText(id),prior,d=>d.setInitialText(id,prior));
   }
   summary.textContent=fresh?tr('New block · Fields'):tr('Fields · % changed').replace('%',changes);
   filter();
 };
}
