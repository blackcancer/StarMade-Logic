/** @fileoverview One command definition shared by menu proxies, tooltips and keyboard shortcuts. */
export const commands={
  'save-project':{label:'Save project',shortcut:'Ctrl+S',key:'s'},
  undo:{label:'Undo',shortcut:'Ctrl+Z',key:'z'},
  redo:{label:'Redo',shortcut:'Ctrl+Shift+Z',key:'y'},
  'select-all':{label:'Select all blocks',shortcut:'Ctrl+A',key:'a'},
  'copy-selection':{label:'Copy selection',shortcut:'Ctrl+C',key:'c'},
  'paste-selection':{label:'Paste subcircuit…',shortcut:'Ctrl+V',key:'v'},
  'duplicate-selection':{label:'Duplicate selection…',shortcut:'Ctrl+D',key:'d'},
  remove:{label:'Delete selection',shortcut:'Delete'},
  'sim-prev':{label:'Previous step',shortcut:'ArrowLeft'},
  'sim-step':{label:'Next step',shortcut:'ArrowRight'},
  'sim-run':{label:'Play',shortcut:'Space'},
  'sim-pause':{label:'Pause',shortcut:'Space'}
};
export function keyboardCommand(event){
  if(event.ctrlKey||event.metaKey){
    const key=event.key.toLowerCase();
    if(key==='z'&&event.shiftKey)return 'redo';
    return Object.keys(commands).find(id=>commands[id].key===key)??null;
  }
  return event.key==='Delete'?'remove':null;
}
export function installWorkbenchCommands(doc){
  const bindings=[];
  for(const [id,command] of Object.entries(commands)){
    const source=doc.getElementById(id);
    source.setAttribute('aria-keyshortcuts',command.shortcut.replace('Ctrl','Control'));
    for(const proxy of doc.querySelectorAll(`[data-command="${id}"]`)){
      proxy.textContent=command.label;
      const hint=doc.createElement('kbd');hint.textContent=command.shortcut;proxy.append(hint);
      proxy.addEventListener('click',()=>source.click());bindings.push({source,proxy});
    }
  }
  function sync(){for(const {source,proxy} of bindings)if(proxy.disabled!==source.disabled)proxy.disabled=source.disabled;}
  const observer=new doc.defaultView.MutationObserver(sync);
  for(const {source} of bindings)observer.observe(source,{attributes:true,attributeFilter:['disabled']});
  sync();
  return {execute:id=>doc.getElementById(id).click()};
}
