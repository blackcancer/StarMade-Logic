/** @fileoverview Keyboard focus traversal across the workbench, independent of selection. */
function move(event,items,origin,previous){
 if(!items.length)return;
 const at=items.indexOf(origin);
 const delta=previous?-1:1;
 const index=event.key==='Home'?0:event.key==='End'?items.length-1:
  at<0?(previous?items.length-1:0):(at+delta+items.length)%items.length;
 event.preventDefault();
 return items[index];
}

function regions(doc){
 const items=[];
 const body=doc.body.classList;
 const expanded=body.contains('native-expanded');
 const zone=(selector,target)=>{
  const area=doc.querySelector(selector);
  const control=area.querySelector(target);
  if(control)items.push({area,control});
 };
 if(!expanded)zone('.application-menu','.command-menu summary');
 const panel=(name,openClass)=>{
  if(body.contains('panels-hidden')||expanded&&!body.contains(openClass))return;
  const selector='[data-dock-panel="'+name+'"]';
  if(doc.querySelector(selector).dataset.dockState!=='hidden')zone(selector,':is([data-library],[data-inspector]).selected:not([hidden]):not(:disabled)');
 };
 panel('library','native-palette-open');
 zone('.viewbar','[data-view].selected');
 const diagram=doc.getElementById('diagram');
 if(diagram.classList.contains('hidden'))zone('#native-panel','#native-viewport:not(.hidden) canvas,#native-face');
 else items.push({area:diagram,control:diagram});
 panel('inspector','native-inspector-open');
 zone('.simulation-toolbar','button:not(:disabled)');
 return items;
}

export function workspaceKey(doc,event,shortcut){
 if(!event.target.closest||event.ctrlKey||event.metaKey||event.altKey)return;
 const key=event.key;
 if(!shortcut&&key==='F6'){
  const items=regions(doc);
  const current=items.find(item=>item.area.contains(event.target));
  move(event,items,current,event.shiftKey).control.focus();
  return;
 }
 if(event.shiftKey)return;
 if(!shortcut&&key==='F10'){
  event.preventDefault();doc.querySelector(doc.body.classList.contains('native-expanded')?'#native-options summary':'#file-menu summary').focus();return;
 }
 if(!['Home','End','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(key))return;
 const target=event.target;
 const horizontal=key==='ArrowLeft'||key==='ArrowRight';
 const diagram=target.closest('#diagram');
 if(diagram&&!horizontal&&(target===diagram||target.closest('[data-block-id]'))){
  const blocks=[...diagram.querySelectorAll('[data-block-id][tabindex]')];
  move(event,blocks,target.closest('[data-block-id]'),key==='ArrowUp')?.focus();
  return;
 }
 if(!horizontal&&key!=='Home'&&key!=='End')return;
 const menu=target.closest('.application-menu .command-menu');
 if(menu&&horizontal){
  const next=move(event,[...doc.querySelectorAll('.application-menu .command-menu')],menu,key==='ArrowLeft');
  const open=menu.open;
  menu.open=false;
  next.querySelector('summary').focus();
  if(open){
   next.open=true;
   next.querySelector('button:not(:disabled):not([hidden])')?.focus();
  }
  return;
 }
 const tab=target.closest('[data-view],[data-library],[data-inspector],[data-category]');
 if(!tab)return;
 const buttons=[...tab.parentElement.querySelectorAll(':is([data-view],[data-library],[data-inspector],[data-category]):not([hidden]):not(:disabled)')];
 const next=move(event,buttons,tab,key==='ArrowLeft');
 next.focus();next.click();
}
