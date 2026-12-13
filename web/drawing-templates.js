/** @fileoverview Device-local drawing styles, separate from project and revision data. */
import {translate} from './language.js';

const storage='sml.drawing.templates.v1';
export const layoutDefaults={frame:'standard',weight:'7',column:'auto',brand:'',caption:'', 'caption-value':''};
const reusable=['owner','author','paper','orientation','mono','links','bom','overview','layers','iso','legend','free','screen',...Object.keys(layoutDefaults)];
export function drawingDefaults(options){
 return Object.fromEntries(reusable.map(key=>[key,options[key]]));
}

export function installTemplates($,options,refresh){
 const list=$('template'),name=$('template-name'),status=$('template-status');
 let templates=[];
 function display(index){
  list.replaceChildren();
  const add=(value,label)=>{
   const option=document.createElement('option');
   option.textContent=label;option.value=value;list.append(option);
  };
  add('',translate(document,'Choose a template'));
  templates.forEach((entry,i)=>add(i,entry.name));
  list.value=index;
  $('forget').disabled=index==='';
  status.textContent='';
 }
 function apply(values){
  for(const key of reusable){
   const el=$(key),value=values[key];
   if(el.type==='checkbox'){
    if(typeof value==='boolean')el.checked=value;
   }else if(typeof value==='string'){
    if(el.tagName==='SELECT'){
     if([...el.options].some(option=>option.value===value))el.value=value;
    }else el.value=value.slice(0,el.maxLength);
   }
  }
 }
 function save(next,index){
  try{window.localStorage.setItem(storage,JSON.stringify(next));}
  catch{status.textContent=translate(document,'Storage unavailable');return;}
  templates=next;display(index);
  name.value=templates[index]?.name??'';
  status.textContent=translate(document,index===''?'Template removed':'Template saved');
 }
 list.onchange=()=>{
  const entry=templates[list.value];
  $('forget').disabled=!entry;
  name.value=entry?.name??'';
  status.textContent='';
  if(entry){apply(entry.values);refresh();}
 };
 $('store').onclick=()=>{
  const label=name.value.trim();
  if(!label){name.focus();return;}
  const next=templates.slice(),i=next.findIndex(entry=>entry.name===label);
  const index=i<0?next.length:i;
  next[index]={name:label,values:drawingDefaults(options())};
  save(next,index);
 };
 $('forget').onclick=()=>save(templates.filter((_,i)=>String(i)!==list.value),'');
 $('reset-layout').onclick=()=>{apply(layoutDefaults);display('');name.value='';refresh();};
 return preset=>{
  apply(layoutDefaults);
  apply(preset);
  let entries;
  try{entries=JSON.parse(window.localStorage.getItem(storage));}catch{entries=null;}
  templates=Array.isArray(entries)?entries.filter(e=>typeof e?.name==='string'&&e.values&&typeof e.values==='object'):[];
  display('');name.value='';
 };
}
