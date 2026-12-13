/** @fileoverview Contextual, atomic edits on a selection or one of its block types. */
import {technical,translate} from './language.js';
import {LogicDocument,moveBlocks} from '/src/index.js';
import {blockReference} from '/src/visual/BlockReference.js';
import {nativeStyle,orientationCount} from '/src/commands/NativeTransform.js';
import {manualActivation} from '/src/simulation/BehaviorRegistry.js';

const tr=key=>translate(document,String(key));
const $=key=>document.getElementById('batch-'+key);
const toggle=b=>manualActivation(b.type)==='toggle';
function common(values){
 return new Set(values).size>1?'Mixed':values[0];
}
function options(key,current,choices){
 const field=$(key);
 field.replaceChildren();
 for(const [value,title] of [['',tr('Keep')+' · '+tr(current)],...choices]){
   const option=document.createElement('option');
   option.value=value;option.textContent=tr(title);field.append(option);
 }
}

export function selectionInspector(host){
 let doc,view,blocks,subset;
 function collect(){
   const prefix=$('prefix').value.trim(),start=$('start').valueAsNumber;
   if(prefix&&(!Number.isSafeInteger(start)||start<0||start>99999999))throw Error(tr('Use a first number from 0 to 99999999.'));
   const ids=subset.map(b=>b.id),wanted=new Set(ids);
   const names=new Set();
   if(prefix)for(const b of doc.readOnly().blocks)if(!wanted.has(b.id))names.add(blockReference(b));
   const offset=axis=>$(axis).disabled?0:$(axis).valueAsNumber;
   const next=moveBlocks(doc,ids,{x:offset('x'),y:offset('y'),z:offset('z')});
   const data=next.snapshot(),preview=[];
   const lock=$('lock').value,active=$('active').value;
   const orientation=$('orientation').disabled?'':$('orientation').value;
   let index=0,changed=next!==doc;
   for(const block of data.blocks){
     if(!wanted.has(block.id))continue;
     const {label,locked,active:initial,orientation:rotation}=block;
     if(prefix){
       const old=blockReference(block);
       block.label=prefix+(start+index++);
       const reference=blockReference(block);
       if(names.has(reference)||reference!==block.label)throw Error(tr('Unavailable reference')+' · '+block.label);
       names.add(reference);
       if(preview.length<3)preview.push(old+' → '+reference);
     }
     if(view==='schematic'&&lock){
       if(lock==='lock')block.locked=true;
       else delete block.locked;
     }
     if(active&&toggle(block))block.active=active==='on';
     if(orientation)block.orientation=Number(orientation);
     if(label!==block.label||locked!==block.locked||initial!==block.active||rotation!==block.orientation)changed=true;
   }
   if(next!==doc)preview.push(tr('Move')+' ('+['x','y','z'].map(offset).join(', ')+')');
   if(orientation)preview.push(tr('Orientation')+' '+orientation);
   if(active)preview.push(tr('Activation')+' '+tr(active.toUpperCase())+' × '+subset.filter(toggle).length);
   if(view==='schematic'&&lock)preview.push(tr(lock==='lock'?'Lock positions':'Unlock positions'));
   $('preview').textContent=preview.join(' · ');
   return changed?new LogicDocument(data):null;
 }
 function preview(){
   $('apply').disabled=true;
   try{
     const result=collect();
     $('apply').disabled=!result;
     return result;
   }catch(error){$('preview').textContent=technical(document,error);}
 }
 function scope(){
   subset=blocks.filter(b=>!$('type').value||b.type===Number($('type').value));
   const inputs=subset.filter(toggle);
   $('count').textContent=inputs.length+' '+tr('of')+' '+subset.length+' '+tr('blocks eligible');
   $('activation').hidden=!inputs.length;
   options('active',common(inputs.map(b=>b.active?'ON':'OFF')),[['on','ON'],['off','OFF']]);
   $('lock-field').hidden=view!=='schematic';
   options('lock',common(subset.map(b=>b.locked?'Locked':'Unlocked')),[['lock','Lock'],['unlock','Unlock']]);
   const physical=view==='layer'||view==='native';
   $('physical').hidden=!physical;
   for(const axis of ['x','y','z']){
     $(axis).value='0';$(axis).disabled=!physical||axis==='y'&&view==='layer';
   }
   const count=subset.reduce((n,b)=>Math.min(n,orientationCount(nativeStyle(b.type,host.catalogue()))),24);
   $('orientation').disabled=!physical||!count;
   options('orientation',common(subset.map(b=>b.orientation)),Array.from({length:count},(_,i)=>[i,i]));
   $('prefix').value='';$('start').value='1';$('preview').textContent='';
   $('apply').disabled=true;$('apply').textContent=tr('Apply to')+' '+subset.length;
 }
 $('type').onchange=scope;
 $('panel').oninput=e=>{if(e.target!==$('type'))preview();};
 $('panel').onsubmit=e=>{
   e.preventDefault();
   if($('tab').hidden)return;
   const result=preview();
   if(result)host.edit('Edit '+subset.length+' selected blocks',()=>result);
 };
 function relabel(){
   if($('tab').hidden)return;
   const fields=['type','prefix','start','x','y','z','lock','active','orientation'];
   const draft=fields.map(key=>$(key).value);
   $('summary').textContent=blocks.length+' '+tr('blocks')+' · '+($('type').options.length-1)+' '+tr('types');
   $('type').options[0].textContent=tr('All selected blocks');
   scope();
   fields.forEach((key,i)=>{$(key).value=draft[i];});
   preview();
 }
 function update(document,ids,mode){
   doc=document;view=mode;
   const multiple=ids.size>1;
   const entering=multiple&&$('tab').hidden;
   $('tab').hidden=!multiple;
   if(!multiple)return false;
   blocks=doc.readOnly().blocks.filter(b=>ids.has(b.id));
   const types=new Map();
   for(const block of blocks)types.set(block.type,(types.get(block.type)??0)+1);
   $('summary').textContent=blocks.length+' '+tr('blocks')+' · '+types.size+' '+tr('types');
   options('type','All types',[...types].map(([type,n])=>[type,host.name(type)+' #'+type+' × '+n]));
   $('type').options[0].textContent=tr('All selected blocks');
   $('type').hidden=types.size===1;
   scope();return entering;
 }
 return Object.assign(update,{relabel});
}
