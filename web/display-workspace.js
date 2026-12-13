import {technical,translate} from './language.js';
/** @fileoverview Expanded Display source, local test operands and a single explicit commit. */
import {analyzeCircuit,applyDisplayOperation} from '/src/index.js';
import {blockReference} from '/src/visual/BlockReference.js';
import {DISPLAY_COMMANDS} from '/src/terminal/DisplaySyntax.js';
import {createTerminalEditor} from './terminal-editor.js';

const tr=key=>translate(document,key);
const $=key=>document.getElementById('display-'+key);
function variables(){
 const result=Object.create(null);
 for(const line of $('variables').value.split('\n')){
   if(!line.trim())continue;
   const at=line.indexOf('='),name=line.slice(0,at).trim();
   if(at<1||!name)throw Error(tr('Use name=value on each line.'));
   result[name]=line.slice(at+1);
 }
 return result;
}
const entries=values=>Object.entries(values).map(([name,value])=>name+'='+value).join('\n');
export function installDisplayWorkspace(host){
 const dialog=$('dialog'),source=$('source'),store=$('store'),target=$('target');
 const initial=document.getElementById('properties').elements;
 let doc,id,original,stored,snapshot;
 const editor=createTerminalEditor(source,{label:'Source',getVariables:()=>{
   try{return Object.keys(variables());}catch{return [];}
 }});
 for(const command of DISPLAY_COMMANDS){
   const option=document.createElement('option');
   option.value=command.label;
   $('snippet').append(option);
 }
 // Compile the semantic Display triples only once for a given immutable document.
 let indexed,links;
 function relations(current,selected){
   const list=$('relations');
   list.replaceChildren();list.hidden=true;
   if(!selected)return;
   if(indexed!==current){
     indexed=current;
     links=current.readOnly().blocks.some(b=>b.type===479)?analyzeCircuit(current).displayLinks:[];
   }
   const groups=new Map();
   for(const link of links){
     if(![link.sourceId,link.triggerId,link.targetId].includes(selected))continue;
     let group=groups.get(link.triggerId);
     if(!group){
       group={seen:new Set(),rows:document.createElement('div')};
       groups.set(link.triggerId,group);list.append(group.rows);
     }
     const {seen,rows}=group;
     for(const [role,key] of [['Source',link.sourceId],['Trigger',link.triggerId],['Target',link.targetId]]){
       if(key===selected||seen.has(role+key))continue;
       seen.add(role+key);
       const label=document.createElement('span'),button=document.createElement('button');
       label.textContent=translate(document,role);button.textContent=blockReference(current.block(key));
       button.type='button';button.onclick=()=>host.locate(key,role==='Source');
       rows.append(label,button);list.hidden=false;
     }
   }
 }
 let generation=0;
 function clearProof(){
   generation++;
   $('image').hidden=true;$('image').removeAttribute('src');
   $('note').textContent='';$('render').disabled=true;
 }
 dialog.addEventListener('close',clearProof);
 $('render').onclick=async()=>{
   clearProof();
   const request=generation;
   $('note').textContent=tr('Loading native panel…');
   try{
     const orientation=doc.block(target.value||id).orientation;
     const image=await host.render($('result').textContent,orientation);
     if(request!==generation)return;
     $('image').src=image;$('image').hidden=false;
     $('note').textContent=tr('Native Display · front view');
   }catch(error){
     if(request===generation)$('note').textContent=technical(document,error);
   }finally{
     if(request===generation)$('render').disabled=false;
   }
 };
 function position(){
   const lines=source.value.slice(0,source.selectionEnd).split('\n');
   $('position').textContent=tr('Ln')+' '+lines.length+' · '+tr('Col')+' '+(lines.at(-1).length+1)+' · '+source.value.length+' / 65535';
 }
 function preview(){
   clearProof();
   position();
   $('result').textContent=$('state').textContent='';
   try{
     const result=applyDisplayOperation(store.checked?source.value:null,$('before').value,{},variables());
     $('feedback').textContent=result.diagnostic?technical(document,result.diagnostic):tr(result.operation);
     $('result').textContent=result.text;
     $('state').textContent=entries(result.variables);$('render').disabled=false;
   }catch(error){$('feedback').textContent=technical(document,error);}
 }
 function sample(){
   const live=$('live').checked;
   const state=snapshot?.states.find(s=>s.blockId===target.value);
   const saved=target.value?doc.initialText(target.value):'';
   $('before').value=(live?state?.text:saved)??'';
   $('variables').value=live?entries(snapshot.displayVariables):'';
   editor.refresh();preview();
 }
 $('expand').onclick=()=>{
   DISPLAY_COMMANDS.forEach((command,i)=>{$('snippet').options[i].textContent=command.label+' · '+tr(command.detail);});
   document.getElementById('sim-pause').click();
   doc=host.document();id=host.selected();snapshot=host.snapshot();
   $('title').textContent=tr('Display')+' · '+blockReference(doc.block(id));
   stored=store.checked=initial.namedItem('hasText').checked;
   source.value=initial.namedItem('initial').value;original=source.value;
   target.replaceChildren();
   for(const link of links){
     if(link.sourceId!==id)continue;
     const option=document.createElement('option');option.value=link.targetId;
     option.textContent=blockReference(doc.block(link.triggerId))+' → '+blockReference(doc.block(link.targetId));
     target.append(option);
   }
   const custom=document.createElement('option');custom.value='';custom.textContent=tr('Custom test value');target.append(custom);
   $('live').checked=false;$('live').disabled=!snapshot;
   $('query').value=$('replacement').value='';
   editor.setEnabled(true);sample();matches();
   dialog.showModal();source.focus();
 };
 target.onchange=$('live').onchange=sample;
 $('variables').oninput=()=>{editor.refresh();preview();};
 $('before').oninput=store.onchange=preview;
 source.oninput=()=>{store.checked=true;matches();preview();};
 source.onselect=source.onkeyup=source.onclick=position;
 function matches(){
   const query=$('query').value;
   const count=query?source.value.split(query).length-1:0;
   $('matches').textContent=query?count?count===1?tr('1 match'):count+' '+tr('matches'):tr('No match'):'';
   for(const action of ['previous','next','replace','all'])$(action).disabled=!count;
   return count;
 }
 function find(backward){
   const q=$('query').value,text=source.value;
   let index;
   if(backward){
     index=text.slice(0,source.selectionStart).lastIndexOf(q);
     if(index<0)index=text.lastIndexOf(q);
   }else{
     index=text.indexOf(q,source.selectionEnd);
     if(index<0)index=text.indexOf(q);
   }
   source.focus();source.setSelectionRange(index,index+q.length);position();
 }
 function insert(value,from=source.selectionStart,to=source.selectionEnd){
   if(source.value.length+value.length-(to-from)>source.maxLength){$('matches').textContent=tr('Text limit exceeded.');return;}
   source.focus();source.setSelectionRange(from,to);
   if(!document.execCommand?.('insertText',false,value)){
     source.setRangeText(value,from,to,'end');source.dispatchEvent(new Event('input',{bubbles:true}));
   }
 }
 $('query').oninput=matches;
 $('next').onclick=()=>find(false);
 $('previous').onclick=()=>find(true);
 $('replace').onclick=()=>{
   if(source.value.slice(source.selectionStart,source.selectionEnd)!==$('query').value)find(false);
   insert($('replacement').value);
 };
 $('all').onclick=()=>{
   const q=$('query').value,r=$('replacement').value;
   if(source.value.length+(r.length-q.length)*matches()>source.maxLength){$('matches').textContent=tr('Text limit exceeded.');return;}
   insert(source.value.split(q).join(r),0,source.value.length);
 };
 $('insert').onclick=()=>insert(DISPLAY_COMMANDS.find(c=>c.label===$('snippet').value).insert);
 $('apply').onclick=()=>{
   if(doc!==host.document()||id!==host.selected()){$('feedback').textContent=tr('Project or selection changed. Reopen this editor.');return;}
   const value=store.checked?source.value:null;
   const saved=doc.initialText(id);
   // Native textareas normalise CR and CRLF even when no keystroke occurred.
   const unchanged=saved!==null&&saved.replace(/\r\n?/g,'\n')===value;
   if(!unchanged&&value!==saved)host.edit('Edit Display text',d=>d.setInitialText(id,value));
   else host.refresh();
   dialog.close();
 };
 $('cancel').onclick=()=>{
   if((source.value!==original||store.checked!==stored)&&!confirm('Discard changes to this Display?'))return;
   dialog.close();
 };
 dialog.oncancel=e=>{e.preventDefault();$('cancel').click();};
 dialog.addEventListener('keydown',e=>{
   if(!(e.ctrlKey||e.metaKey))return;
   if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('apply').click();}
   if(e.key.toLowerCase()==='f'){e.preventDefault();$('search').open=true;$('query').focus();$('query').select();}
 },true);
 return relations;
}
