import {technical,translate} from './language.js';
import {installFrames} from './frame-edit.js';
import {icon} from './interface-icons.js';
/** @fileoverview Group editing and reusable circuits in the Placed tree. */
import {parallelPlan} from '/src/commands/ParallelBranches.js';
import {LogicDocument} from '/src/model/LogicDocument.js';
import {groupTree} from '/src/model/GroupTree.js';
import {nestSelection,reparentGroup,defineGroup,ungroup,extractGroup} from '/src/commands/CircuitEdits.js';
import {blockReference} from '/src/visual/BlockReference.js';
import {writeProject} from '/src/adapters/ProjectFile.js';

export function installGroups(host){
 const $=id=>document.getElementById(id);
 const tree=$('group-tree'),dialog=$('group-dialog'),panel=$('diagram');
 const groups=()=>host.document().readOnly().groups??[];
 function fold(index){
  const group=groups()[index];
  host.edit(group.collapsed?'Expand group':'Collapse group',doc=>defineGroup(doc,group.members,{...group,collapsed:!group.collapsed},index));
 }
 function show(index=null,ids=host.selected()){
  const group=groups()[index],existing=index!==null;
  const members=group?.members??ids;
  const parent=$('group-parent');
  parent.parentElement.hidden=!existing||groups().length<2;
  parent.replaceChildren();
  const option=(value,label)=>{
   const item=document.createElement('option');
   item.value=value;item.textContent=label;parent.append(item);
  };
  option('',translate(document,'Project root'));
  const excluded=new Set([index]);
  for(const i of groupTree(groups()).order){
   const candidate=groups()[i];
   if(excluded.has(candidate.parent))excluded.add(i);
   if(!excluded.has(i))option(String(i),candidate.name);
  }
  parent.value=String(group?.parent??'');
  const selected=new Set(members);
  const boundary=host.document().getEdges().filter(e=>selected.has(e.controllerId)!==selected.has(e.targetId)).length;
  $('group-title').textContent=translate(document,existing?'Edit group':'Create group');
  $('group-name').value=group?.name??'Group '+(groups().length+1);
  $('group-colour').value=group?.colour??'#3b9eff';
  $('group-note').value=group?.note??'';
  $('group-collapsed').checked=group?.collapsed??false;
  $('group-summary').textContent=members.length+' '+translate(document,'blocks')+' · '+boundary+' '+translate(document,'boundary links stay in this project on export.');
  $('group-remove').hidden=$('group-export').hidden=$('group-replace').hidden=!existing;
  $('group-replace').disabled=!ids.length;
  $('group-error').textContent='';
  const apply=next=>{
   try{
    const settings={...group,name:$('group-name').value.trim(),note:$('group-note').value,colour:$('group-colour').value,collapsed:$('group-collapsed').checked};
    host.edit($('group-title').textContent,doc=>{
     if(!existing)return nestSelection(doc,next,settings);
     const updated=defineGroup(doc,next,settings,index);
     const target=parent.value===''?undefined:Number(parent.value);
     return target===group.parent?updated:reparentGroup(updated,index,target);
    });
    dialog.close();host.placed();
   }catch(error){$('group-error').textContent=technical(document,error);}
  };
  $('group-apply').onclick=()=>apply(members);
  $('group-replace').onclick=()=>apply(ids);
  $('group-remove').onclick=()=>{host.edit('Ungroup',doc=>ungroup(doc,index));dialog.close();};
  $('group-export').onclick=()=>host.save(writeProject(extractGroup(host.document(),index).document));
  dialog.showModal();$('group-name').select();
 }
 $('group-close').onclick=()=>dialog.close();
 $('group-selection').onclick=()=>show();
 $('insert-circuit').onclick=()=>$('circuit-file').click();
 panel.addEventListener('click',event=>{
  const title=event.target.closest('[data-group-title]');
  if(title)fold(Number(title.dataset.groupTitle));
 });
 panel.addEventListener('keydown',event=>{
  const title=event.target.closest('[data-group-title]');
  if(title&&['Enter',' '].includes(event.key)){event.preventDefault();event.stopPropagation();fold(Number(title.dataset.groupTitle));}
 });
 function button(parent,key,label,title,action){
  const node=document.createElement('button');node.dataset[key]='';
  if(label)node.textContent=label;else node.append(icon(document,key==='saveStage'?'download':'more'));
  node.setAttribute('aria-label',title);node.dataset.tooltip=title;node.onclick=action;parent.append(node);
 }
 function patterns(){
  const doc=host.document(),list=$('pattern-list');
  const grouped=new Set(groups().flatMap(g=>g.members));
  const rows=(parallelPlan(doc)?.groups??[]).filter(ids=>!ids.some(id=>grouped.has(id)));
  $('patterns').hidden=!rows.length;
  $('pattern-title').textContent=translate(document,'Repeated circuits')+' · '+rows.length;
  list.replaceChildren();
  for(const ids of rows){
   const item=document.createElement('div'),name=blockReference(doc.block(ids[0]));
   button(item,'pickStage',name+' · '+ids.length,translate(document,'Select')+' '+ids.map(id=>blockReference(doc.block(id))).join(', '),()=>host.focus(ids));
   button(item,'saveStage','',translate(document,'Export % as a subcircuit').replace('%',name),()=>{
    const framed=defineGroup(doc,ids,{name:name.slice(0,80),colour:'#3b9eff',note:'',collapsed:false});
    host.save(writeProject(extractGroup(framed,groups().length).document));
   });
   list.append(item);
  }
 }
 function render(){
  patterns();
  const open=new Set([...tree.querySelectorAll('details[open]')].map(item=>item.dataset.index));
  tree.replaceChildren();
  const frames=groups(),{order,owner}=groupTree(frames),items=new Map();
  function reveal(index,ids){
   const expand=[];
   for(let i=index;i!==undefined;i=frames[i].parent){
    if(frames[i].collapsed)expand.push(i);
   }
   if(expand.length)host.edit('Expand group',doc=>{
    const data=doc.snapshot();
    for(const i of expand)data.groups[i].collapsed=false;
    return new LogicDocument(data);
   });
   host.focus(ids);
  }
  for(const index of order){
   const group=frames[index];
   const item=document.createElement('details'),head=document.createElement('summary'),actions=document.createElement('div');
   item.dataset.index=String(index);item.open=open.has(String(index));
   item.style.setProperty('--group-colour',group.colour);
   head.textContent=group.name+' · '+group.members.length;
   item.append(head,actions);
   button(actions,'pick',translate(document,'Select'),translate(document,'Select this group'),()=>reveal(index,group.members));
   button(actions,'fold',translate(document,group.collapsed?'Expand':'Fold'),translate(document,'Toggle internal connections'),()=>fold(index));
   button(actions,'settings','',translate(document,'Edit or export group'),()=>show(index));
   if(group.note){const note=document.createElement('p');note.textContent=group.note;item.append(note);}
   for(const id of group.members){
    if(owner.get(id)!==index)continue;
    const node=document.createElement('button');node.dataset.member=id;
    node.textContent=blockReference(host.document().block(id));
    node.onclick=()=>reveal(index,[id]);
    item.append(node);
   }
   items.set(index,item);
   (items.get(group.parent)??tree).append(item);
  }
 }
 return {decorate:installFrames(host,panel),show,render,menu(id,ids,add){
  const index=groupTree(groups()).owner.get(id)??-1;
  if(index<0)add('Create group…',()=>show(null,ids));
  else add('Edit group…',()=>show(index,ids));
 }};
}
