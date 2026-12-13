/** @fileoverview Terminal controller behavior with the actual native textarea and host form. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {workbenchDOM} from './support/dom.mjs';
import {createTerminalEditor} from '../web/terminal-editor.js';

async function setup(options){
 const env=await workbenchDOM(),form=document.createElement('form'),textarea=document.createElement('textarea');textarea.name='terminal';textarea.id='test-terminal';textarea.maxLength=65535;textarea.setAttribute('aria-controls','original-control');form.append(textarea);document.body.append(form);
 let inputCount=0;textarea.addEventListener('input',()=>inputCount++);const editor=createTerminalEditor(textarea,options),root=textarea.closest('.terminal-editor');
 const key=(key,props={})=>{const event=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...props});textarea.dispatchEvent(event);return event;};
 const type=value=>{textarea.value=value;textarea.setSelectionRange(value.length,value.length);textarea.dispatchEvent(new Event('input',{bubbles:true}));};
 return {...env,form,textarea,editor,root,key,type,get inputCount(){return inputCount;},close(){editor.dispose();env.close();}};
}

test('textarea identity, form, exact raw content and safe highlighting survive enable/disable and disposal',async()=>{
 const t=await setup({label:'Circuit terminal',getVariables:()=>['speed']});try{
  assert.equal(t.form.elements.namedItem('terminal'),t.textarea);assert.equal(t.root.querySelector('.terminal-header').hidden,true);
  t.editor.setEnabled(true);t.type('[ADD]<script>unsafe()</script>\n');assert.equal(t.textarea.value,'[ADD]<script>unsafe()</script>\n');assert.equal(t.root.querySelector('script'),null);assert.equal(t.root.querySelector('.terminal-highlight').textContent,t.textarea.value+'\n');
  assert.equal(t.root.querySelector('.terminal-title').textContent,'Circuit terminal');
  t.textarea.scrollTop=12;t.textarea.scrollLeft=4;t.textarea.dispatchEvent(new Event('scroll'));assert.equal(t.root.querySelector('.terminal-highlight').scrollTop,12);assert.equal(t.root.querySelector('.terminal-highlight').scrollLeft,4);
  t.type('[=]speed + 1');assert.equal(t.root.querySelector('.terminal-diagnostics').children.length,0);
  t.type('[REPLACEALL]a.*[WITH]x');assert.match(t.root.querySelector('.terminal-diagnostics').textContent,/Simulation:/);assert.equal(t.root.querySelector('.terminal-diagnostics li').dataset.scope,'simulation');
  t.type('[DEL]bad');assert.equal(t.root.querySelector('.terminal-diagnostics li').className,'terminal-diagnostic-error');
  t.editor.setEnabled(false);assert.equal(t.root.querySelector('.terminal-highlight').hidden,true);assert.equal(t.textarea.hasAttribute('aria-autocomplete'),false);
  t.editor.dispose();assert.equal(t.form.elements.namedItem('terminal'),t.textarea);assert.equal(t.textarea.parentNode,t.form);assert.equal(t.textarea.getAttribute('aria-controls'),'original-control');assert.equal(t.textarea.hasAttribute('aria-activedescendant'),false);
 }finally{t.close();}
});

test('keyboard completion supports Ctrl/Meta Space, arrows, Enter, Escape and ordinary Tab',async()=>{
 const t=await setup();try{
  t.editor.setEnabled(true);t.textarea.focus();t.type('[');assert.equal(t.root.querySelector('.terminal-completions').hidden,false);
  const down=t.key('ArrowDown');assert.equal(down.defaultPrevented,true);assert.match(t.textarea.getAttribute('aria-activedescendant'),/-1$/);t.key('ArrowUp');assert.match(t.textarea.getAttribute('aria-activedescendant'),/-0$/);
  t.key('Enter');assert.equal(t.textarea.value,'[ADD]text');assert.equal(t.textarea.selectionStart,t.textarea.value.length);assert.equal(t.root.querySelector('.terminal-completions').hidden,true);assert.equal(t.inputCount,2);
  t.type('[=]si');assert.equal(t.root.querySelector('[role=option]').textContent.startsWith('sin'),true);t.key('Escape');assert.equal(t.root.querySelector('.terminal-completions').hidden,true);
  assert.equal(t.key(' ',{code:'Space',ctrlKey:true}).defaultPrevented,true);assert.equal(t.root.querySelector('.terminal-completions').hidden,false);assert.equal(t.key('Tab').defaultPrevented,false);assert.equal(t.root.querySelector('.terminal-completions').hidden,true);
  t.key(' ',{code:'Space',metaKey:true});assert.equal(t.root.querySelector('.terminal-completions').hidden,false);assert.equal(t.key('a').defaultPrevented,false);
  t.key('Escape');assert.equal(t.key('a').defaultPrevented,false);t.type('plain');t.key(' ',{code:'Space',ctrlKey:true});assert.equal(t.root.querySelector('.terminal-completions').hidden,true);
  t.type('[');assert.equal(t.key('Enter',{isComposing:true}).defaultPrevented,false);assert.equal(t.textarea.value,'[');t.textarea.dispatchEvent(new Event('blur'));assert.equal(t.root.querySelector('.terminal-completions').hidden,true);
 }finally{t.close();}
});

test('native insertion is preferred for browser undo and host input events remain intact',async()=>{
 const t=await setup();try{
  t.editor.setEnabled(true);let nativeCalls=0;document.execCommand=(command,ui,value)=>{assert.equal(command,'insertText');assert.equal(ui,false);nativeCalls++;t.textarea.setRangeText(value,t.textarea.selectionStart,t.textarea.selectionEnd,'end');t.textarea.dispatchEvent(new Event('input',{bubbles:true}));return true;};
  t.type('[DE');t.key('Enter');assert.equal(t.textarea.value,'[DEL]1');assert.equal(nativeCalls,1);assert.equal(t.inputCount,2);
  document.execCommand=()=>false;t.type('[a');t.key('Enter');assert.equal(t.textarea.value,'[ADD]text');assert.equal(t.inputCount,4);
 }finally{delete document.execCommand;t.close();}
});

test('mouse selection retains textarea focus, rejects overlong snippets, and refresh closes stale suggestions',async()=>{
 const t=await setup();try{
  t.editor.setEnabled(true);t.textarea.focus();t.type('[a');const option=t.root.querySelector('[role=option]');const down=new MouseEvent('mousedown',{bubbles:true,cancelable:true});option.dispatchEvent(down);assert.equal(down.defaultPrevented,true);option.querySelector('strong').click();assert.equal(t.textarea.value,'[ADD]text');assert.equal(document.activeElement,t.textarea);
  t.root.querySelector('.terminal-completions').dispatchEvent(new MouseEvent('click',{bubbles:true}));
  t.textarea.maxLength=4;t.type('[a');t.key('Enter');assert.equal(t.textarea.value,'[a');assert.match(t.root.querySelector('.terminal-diagnostics').textContent,/exceeds/);
  t.textarea.maxLength=100;t.type('[a');t.textarea.value='new host value';t.editor.refresh();assert.equal(t.root.querySelector('.terminal-completions').hidden,true);assert.equal(t.root.querySelector('.terminal-highlight').textContent,'new host value\n');
  t.type('');t.root.querySelector('.terminal-complete').click();assert.equal(t.root.querySelector('.terminal-completions').hidden,false);
 }finally{t.close();}
});

test('read-only preview and disabled fields never accept completions or steal keyboard shortcuts',async()=>{
 const t=await setup();try{
  t.editor.setEnabled(true);t.textarea.readOnly=true;t.type('[ADD]preview');assert.equal(t.root.querySelector('.terminal-complete').disabled,true);assert.equal(t.key(' ',{code:'Space',ctrlKey:true}).defaultPrevented,false);assert.equal(t.root.querySelector('.terminal-highlight').textContent,'[ADD]preview\n');
  t.root.querySelector('.terminal-complete').dispatchEvent(new MouseEvent('click',{bubbles:true}));assert.equal(t.root.querySelector('.terminal-completions').hidden,true);
  const fake=document.createElement('li');fake.dataset.completionIndex='0';t.root.querySelector('.terminal-completions').append(fake);fake.click();assert.equal(t.textarea.value,'[ADD]preview');
  t.textarea.readOnly=false;t.textarea.disabled=true;t.editor.refresh();assert.equal(t.root.querySelector('.terminal-complete').disabled,true);
  t.textarea.disabled=false;t.editor.setEnabled(false);assert.equal(t.key(' ',{code:'Space',ctrlKey:true}).defaultPrevented,false);
 }finally{t.close();}
});

test('line gutter, expression pairs and clickable diagnostics track the original source',async()=>{
 const t=await setup();
 try{
  t.editor.setEnabled(true);
  const el=selector=>t.root.querySelector(selector);
  const move=i=>{t.textarea.setSelectionRange(i,i);t.textarea.dispatchEvent(new Event('keyup'));};
  t.type('[=]max(1,\n  sqrt(2))\n');
  assert.equal(el('.terminal-lines').textContent,'1\n2\n3');
  move(6);assert.deepEqual([...t.root.querySelectorAll('.terminal-pair')].map(n=>n.textContent),['(',')']);
  move(3);assert.equal(el('.terminal-pair').textContent,'[');
  move(5);assert(!el('.terminal-pair'));
  t.textarea.scrollTop=25;t.textarea.dispatchEvent(new Event('scroll'));
  assert.equal(el('.terminal-lines').scrollTop,25);
  t.type('[=]max(x,\n 1.2.3)');
  assert.equal(el('.terminal-issue').textContent,'1.2.3');
  const action=el('.terminal-diagnostics button');
  assert.match(action.textContent,/2:2/);action.click();
  assert.equal(document.activeElement,t.textarea);
  assert.equal(t.textarea.value.slice(t.textarea.selectionStart,t.textarea.selectionEnd),'1.2.3');
  assert.equal(t.inputCount,2);
  t.dom.window.Range.prototype.getBoundingClientRect=()=>({left:320});action.click();assert.equal(t.textarea.scrollLeft,320);
  t.type('[=](x');move(3);assert(el('.terminal-unpaired'));
  t.type('[=]x)');assert(el('.terminal-unpaired'));
  t.type('[ADD]plain (text)');move(11);assert(!el('.terminal-pair'));
  t.type('[DEL]  1.2');assert.equal(el('.terminal-issue').textContent,'1.2');
  t.type('[=]x + a + a');assert.equal(t.root.querySelectorAll('.terminal-issue').length,2);
  t.editor.setEnabled(false);assert(el('.terminal-lines').hidden);
 }finally{t.close();}
});
test('translated completions and diagnostics keep original tokens and cursor positions',async()=>{
 const t=await setup();try{
  document.documentElement.lang='fr';t.editor.setEnabled(true);t.textarea.focus();
  t.type('[ad');assert.match(t.root.querySelector('[role=option]').textContent,/Ajouter du texte/);
  t.key('Enter');assert.equal(t.textarea.value,'[ADD]text');
  t.type('[DEL]x');const jump=t.root.querySelector('.terminal-jump');
  assert.match(jump.textContent,/entier signé/);assert.match(jump.title,/entier signé/);assert.doesNotMatch(jump.title,/signed 32-bit/);jump.click();
  assert.equal(t.textarea.selectionStart,5);
  document.documentElement.lang='ja';t.editor.refresh();assert.match(t.root.querySelector('.terminal-complete').textContent,/補完/);
  assert.equal(t.textarea.value,'[DEL]x');
 }finally{t.close();}
});
