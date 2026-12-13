/** @fileoverview Lightweight accessible Display editor preserving the host textarea and raw value. */
'use strict';
import {technical,translate} from './language.js';
import {analyzeDisplayText,completeDisplayText} from '../src/terminal/DisplaySyntax.js';
let nextEditor=0;

/**
 * @param {HTMLTextAreaElement} textarea Existing host field (initial text, fixture input, or read-only preview).
 * @param {{getVariables?:()=>string[],label?:string}} [options={}] Read-only context callbacks.
 * @returns {{refresh:()=>void,setEnabled:(value:boolean)=>void,dispose:()=>void}} Host lifecycle.
 */
export function createTerminalEditor(textarea,options={}){
 const doc=textarea.ownerDocument,id=`terminal-completions-${++nextEditor}`,listeners=[];
 const make=(tag,className)=>{const element=doc.createElement(tag);element.className=className;return element;};
 const wrapper=make('div','terminal-editor'),header=make('div','terminal-header'),title=make('span','terminal-title'),button=make('button','terminal-complete');
 const surface=make('div','terminal-surface'),highlight=make('pre','terminal-highlight'),list=make('ul','terminal-completions'),diagnostics=make('ul','terminal-diagnostics');
 let enabled=false,items=[],selected=0,opened=false;
 const tr=key=>translate(doc,key);button.type='button';
 button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-controls',id);button.setAttribute('aria-expanded','false');
 highlight.setAttribute('aria-hidden','true');list.id=id;list.hidden=true;list.setAttribute('role','listbox');
 diagnostics.setAttribute('aria-live','polite');
 const attributes=['aria-autocomplete','aria-controls','aria-activedescendant'];const old=new Map(attributes.map(name=>[name,textarea.getAttribute(name)]));
 textarea.before(wrapper);header.append(title,button);surface.append(highlight,textarea);wrapper.append(header,surface,list,diagnostics);textarea.classList.add('terminal-input');
 const on=(target,type,handler)=>{target.addEventListener(type,handler);listeners.push(()=>target.removeEventListener(type,handler));};
 const variables=()=>options.getVariables?.()??[];
 const editable=()=>enabled&&!textarea.readOnly&&!textarea.disabled;
 function close(){opened=false;items=[];list.hidden=true;list.replaceChildren();textarea.removeAttribute('aria-activedescendant');button.setAttribute('aria-expanded','false');}
 function renderList(){
  list.replaceChildren();list.hidden=items.length===0;opened=items.length>0;button.setAttribute('aria-expanded',String(opened));
  for(const [index,item]of items.entries()){
   const option=make('li','terminal-option');option.id=id+'-'+index;option.dataset.completionIndex=String(index);option.setAttribute('role','option');option.setAttribute('aria-selected',String(index===selected));
   const label=make('strong','terminal-option-label'),detail=make('span','terminal-option-detail');label.textContent=item.label;detail.textContent=tr(item.detail);option.append(label,detail);list.append(option);
  }
  if(opened)textarea.setAttribute('aria-activedescendant',id+'-'+selected);else textarea.removeAttribute('aria-activedescendant');
 }
 function suggest(){if(!editable())return;items=completeDisplayText(textarea.value,textarea.selectionStart,variables());selected=0;renderList();}
 const lines=make('pre','terminal-lines');
 lines.setAttribute('aria-hidden','true');surface.prepend(lines);
 const pairs=new Map();
 let marked=[];
 function match(){
  for(const node of marked)node.classList.remove('terminal-pair');
  marked=[];
  const point=textarea.selectionStart;
  const pair=pairs.get(point)??pairs.get(point-1);
  if(pair&&point===textarea.selectionEnd){
   marked=pair;
   for(const node of marked)node.classList.add('terminal-pair');
  }
 }
 for(const name of ['keyup','click','select','selectionchange'])on(textarea,name,match);
 function paint(result){
  const source=textarea.value,stack=[];
  const starts=[0];
  for(let i=0;i<source.length;i++)if(source[i]==='\n')starts.push(i+1);
  lines.textContent=starts.map((_,i)=>i+1).join('\n');
  surface.style.setProperty('--digits',String(starts.length).length+'ch');
  pairs.clear();
  const issues=[...result.diagnostics].sort((a,b)=>a.from-b.from);
  let pos=0,index=0;
  for(const token of result.tokens){
   const end=pos+token.text.length;
   while(pos<end){
    while(index<issues.length&&issues[index].to<=pos)index++;
    const issue=issues[index];
    const inside=issue&&issue.from<=pos;
    const ch=source[pos],command=token.kind==='command';
    const delimiter=command&&(ch==='['||ch===']')||token.kind==='operator'&&(ch==='('||ch===')');
    let next=end;
    if(delimiter)next=pos+1;
    else if(command)next=end-1;
    if(issue)next=Math.min(next,inside?issue.to:issue.from);
    const span=make('span','terminal-token-'+token.kind);
    span.textContent=source.slice(pos,next);
    if(inside)span.classList.add('terminal-issue','terminal-'+issue.severity);
    if(delimiter){
     if(ch==='['||ch==='(')stack.push({pos,span});
     else if(stack.length){
      const open=stack.pop(),pair=[open.span,span];
      pairs.set(open.pos,pair);pairs.set(pos,pair);
     }else span.classList.add('terminal-unpaired');
    }
    highlight.append(span);pos=next;
   }
  }
  for(const open of stack)open.span.classList.add('terminal-unpaired');
  match();
  highlight.append(doc.createTextNode('\n'));
  let line=0;
  for(const issue of issues){
   while(starts[line+1]<=issue.from)line++;
   const row=line,column=issue.from-starts[row];
   const li=make('li','terminal-diagnostic-'+issue.severity),jump=make('button','terminal-jump');
   li.dataset.scope=issue.scope;jump.type='button';
   const explanation=technical(doc,issue);
   jump.title=explanation;
   jump.textContent=(row+1)+':'+(column+1)+' · '+(issue.scope==='simulation'?tr('Simulation')+': ':'')+explanation;
   jump.onclick=()=>{
    close();textarea.focus();textarea.setSelectionRange(issue.from,issue.to);
    const style=doc.defaultView.getComputedStyle(textarea);
    textarea.scrollTop=Math.max(0,row*parseFloat(style.lineHeight)-textarea.clientHeight/2);
    const range=doc.createRange();
    const node=highlight.childNodes;
    let offset=0,i=0;
    while(offset+node[i].textContent.length<=issue.from)offset+=node[i++].textContent.length;
    range.setStart(node[i].firstChild,issue.from-offset);range.collapse(true);
    const rect=range.getBoundingClientRect?.();
    if(rect)textarea.scrollLeft=Math.max(0,rect.left-highlight.getBoundingClientRect().left+highlight.scrollLeft-textarea.clientWidth/2);
    scroll();match();
   };
   li.append(jump);diagnostics.append(li);
  }
 }
 function scroll(){lines.scrollTop=highlight.scrollTop=textarea.scrollTop;highlight.scrollLeft=textarea.scrollLeft;}
 function refresh(){
  title.textContent=tr(options.label??'Display terminal');
  button.textContent=tr('Complete');button.title=tr('Show completions')+' · Ctrl+Space';
  list.setAttribute('aria-label',tr('Display syntax suggestions'));
  diagnostics.setAttribute('aria-label',tr('Display syntax diagnostics'));
  wrapper.classList.toggle('terminal-enabled',enabled);lines.hidden=header.hidden=!enabled;highlight.hidden=!enabled;diagnostics.hidden=!enabled;button.disabled=!editable();
  if(editable()){textarea.setAttribute('aria-autocomplete','list');textarea.setAttribute('aria-controls',id);}else{textarea.removeAttribute('aria-autocomplete');textarea.removeAttribute('aria-controls');close();}
  if(!enabled)return;
  const result=analyzeDisplayText(textarea.value,variables());highlight.replaceChildren();diagnostics.replaceChildren();
  paint(result);
  scroll();
 }
 function accept(){
  if(!editable()||!opened)return;const item=items[selected];close();
  if(textarea.maxLength>=0&&textarea.value.length-(item.to-item.from)+item.insert.length>textarea.maxLength){const li=make('li','terminal-diagnostic-warning');li.textContent=tr('This completion exceeds the field’s text limit.');diagnostics.replaceChildren(li);return;}
  textarea.focus();textarea.setSelectionRange(item.from,item.to);
  // Native insertion preserves the browser's Undo stack. setRangeText is the safe
  // fallback for environments without the editing command; the host still sees input.
  const inserted=typeof doc.execCommand==='function'&&doc.execCommand('insertText',false,item.insert);
  if(!inserted){textarea.setRangeText(item.insert,item.from,item.to,'end');textarea.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));}
  refresh();
 }
 on(textarea,'input',()=>{refresh();if(editable()&&(opened||/\[[^\[\]\n]*$/.test(textarea.value.slice(0,textarea.selectionStart))||textarea.value.startsWith('[=]')&&/[A-Za-z_][A-Za-z0-9_]*$/.test(textarea.value.slice(0,textarea.selectionStart))))suggest();});
 on(textarea,'scroll',scroll);on(textarea,'blur',close);
 on(textarea,'keydown',event=>{
  if(event.isComposing||!editable())return;
  if((event.ctrlKey||event.metaKey)&&event.code==='Space'){event.preventDefault();event.stopPropagation();suggest();return;}
  if(!opened)return;
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();event.stopPropagation();selected=(selected+(event.key==='ArrowDown'?1:items.length-1))%items.length;renderList();}
  else if(event.key==='Enter'){event.preventDefault();event.stopPropagation();accept();}
  else if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
  else if(event.key==='Tab')close();
 });
 on(button,'click',()=>{textarea.focus();suggest();});
 on(list,'mousedown',event=>event.preventDefault());
 on(list,'click',event=>{const option=event.target.closest('[data-completion-index]');if(option){selected=Number(option.dataset.completionIndex);accept();}});
 refresh();
 return {refresh(){close();refresh();},setEnabled(value){enabled=value;close();refresh();},dispose(){close();for(const off of listeners)off();textarea.classList.remove('terminal-input');for(const [name,value]of old)if(value===null)textarea.removeAttribute(name);else textarea.setAttribute(name,value);wrapper.replaceWith(textarea);}};
}
