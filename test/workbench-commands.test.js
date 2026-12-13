/** @fileoverview Shared command availability and keyboard conventions. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {commands,keyboardCommand,installWorkbenchCommands} from '../web/workbench-commands.js';
import {workbenchDOM,settle} from './support/dom.mjs';
test('command keys follow desktop conventions and unsupported modifiers remain available to browser',()=>{
 for(const [id,command] of Object.entries(commands))if(command.key)assert.equal(keyboardCommand({key:command.key,ctrlKey:true}),id);
 assert.equal(keyboardCommand({key:'Z',metaKey:true,shiftKey:true}),'redo');
 assert.equal(keyboardCommand({key:'Delete'}),'remove');assert.equal(keyboardCommand({key:'x',ctrlKey:true}),null);assert.equal(keyboardCommand({key:'q'}),null);
});
test('menu commands mirror availability and invoke the same action as toolbar buttons',async()=>{
 const t=await workbenchDOM();try{
  const dispatcher=installWorkbenchCommands(document);let count=0;t.$('undo').addEventListener('click',()=>count++);
  const proxy=document.querySelector('[data-command="undo"]');proxy.click();assert.equal(count,1);
  t.$('undo').disabled=true;await settle();assert.equal(proxy.disabled,true);proxy.click();assert.equal(count,1);
  t.$('undo').disabled=false;await settle();dispatcher.execute('undo');assert.equal(count,2);assert.equal(proxy.disabled,false);
  assert.equal(t.$('undo').getAttribute('aria-keyshortcuts'),'Control+Z');assert.match(proxy.textContent,/Ctrl\+Z/);
 }finally{t.close();}
});
