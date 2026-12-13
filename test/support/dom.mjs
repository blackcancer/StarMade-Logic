/** @fileoverview Real DOM fixture matching the delivered workbench HTML. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
export async function workbenchDOM(){
 const html=await readFile(new URL('../../web/index.html',import.meta.url),'utf8');
 const dom=new JSDOM(html,{url:'https://test.invalid/',pretendToBeVisual:true});
 const errors=[];dom.window.addEventListener('error',event=>{errors.push(event.error);event.preventDefault();});
 const old=new Map();for(const key of ['document','window','DOMParser','HTMLElement','Element','SVGElement','Event','MouseEvent','KeyboardEvent','CustomEvent','FileReader']){old.set(key,globalThis[key]);globalThis[key]=dom.window[key];}
 dom.window.HTMLAnchorElement.prototype.click=function(){};
 return {dom,errors,$:id=>dom.window.document.getElementById(id),close(){dom.window.close();for(const [key,value] of old){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}assert.deepEqual(errors,[],'No unhandled DOM event errors');}};
}
export const settle=()=>new Promise(resolve=>setImmediate(resolve));
