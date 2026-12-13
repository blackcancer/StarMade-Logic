/** @fileoverview Workspace translations. Project data and game resources are never translation keys. */
import {catalogue} from './messages.js';
export {catalogue};
const locales=['en','fr','de','es','ru','ja'];
const storage='sml.locale';

export function translate(doc,key){
 const index=locales.indexOf(doc.documentElement.lang);
 if(index<1)return key;
 const base=key.replace(/…$/,'');
 const row=catalogue[base];
 return Object.hasOwn(catalogue,base)?row[index-1]+key.slice(base.length):key;
}

// Repaint only the localized fields of generated controls. This preserves
// the input, focus, page and expanded state of the enclosing panel.
const live=new WeakMap();
export function liveLabel(node,paint){
 node.dataset.liveLabel='';
 live.set(node,paint);
 paint();
}
export function localize(node,key,suffix=''){
 liveLabel(node,()=>{node.textContent=translate(node.ownerDocument,key)+suffix;});
}

// Bind the original static controls once, before the project, lists and game
// catalogue are populated. Dynamic controls use translate at creation time.
export function installLanguage(win,changed){
 const doc=win.document,select=doc.getElementById('ui-language');
 const bind=[];
 for(const node of doc.querySelectorAll('[aria-label],[data-tooltip],[title],.brush-shortcuts,.axis-buttons>span,#view-scope,#sim-status,#sim-time,#tool-hint,#native-message,#sim-warning,#signal-measure,#map-surface,#overview,dialog,dialog select,.splice-change small,#placement-map,#placement-map p,#placement-map span,#placement-map strong,.comparison-key span,#message,button,summary,h2,h3,label,legend,option,.panel-heading>span,.menu-section-label,.map-title,.muted,#vision-key span,#field-review small,.runtime-panel>p,.palette-instruction,#palette-assets-note p,input,textarea')){
   if(node.closest('#help-dialog,#coach,#ui-language'))continue;
   for(const text of node.childNodes){
     if(text.nodeType!==3)continue;
     const key=text.data.trim();
     if(!Object.hasOwn(catalogue,key.replace(/…$/,'')))continue;
     const original=text.data;
     if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.value;
     bind.push(()=>{text.data=original.replace(key,translate(doc,key));});
   }
   for(const attr of ['aria-label','placeholder','data-tooltip','title']){
     const key=node.getAttribute(attr);
     if(!key)continue;
     const base=Object.hasOwn(catalogue,key)?key:key.split(' · ')[0];
     if(Object.hasOwn(catalogue,base.replace(/…$/,'')))bind.push(()=>node.setAttribute(attr,translate(doc,base)+key.slice(base.length)));
   }
 }
 function apply(lang){
   select.value=locales.includes(lang)?lang:'en';
   doc.documentElement.lang=select.value;
   for(const fn of bind)fn();
   for(const node of doc.querySelectorAll('[data-live-label]'))live.get(node)();
 }
 let saved;
 try{saved=win.localStorage.getItem(storage);}catch{/* Session only. */}
 apply(saved);
 select.onchange=()=>{
   apply(select.value);
   try{win.localStorage.setItem(storage,select.value);}catch{/* Session only. */}
   changed();
 };
}

// Only match messages at the presentation boundary. Never rewrite saved data.
export function formatted(doc,key,...values){
 let i=0;
 return translate(doc,key).replaceAll('%',()=>values[i++]);
}
const prefixes=['Duplicate native block type','Invalid native numeric field','Invalid native textures for','Invalid event at step','Missing local game asset:','Native file exceeds 64 MiB:',
 'Expected one image per texture archive:','Native BlockConfig has no type','Missing texture',
 'Missing native texture sheet for block','Native resource HTTP'];
const patterns=[
 [/^Cell (.+) is occupied by (.+)\.$/,'Cell % is occupied by %.'],
 [/^Cell (.+) is referenced by existing metadata or a connection\.$/,'Cell % is referenced by existing metadata or a connection.'],
 [/^This block style accepts orientation indices 0–(\d+)\. Nothing was placed\.$/,'This block style accepts orientation indices 0–%. Nothing was placed.'],
 [/^(\d+) native blocks · (\d+) native-style connections · (\d+) Display panels$/,'% native blocks · % native-style connections · % Display panels']
];
export function technical(doc,issue,fallback='E_UI'){
 const lang=locales.indexOf(doc.documentElement.lang);
 const message=issue.message;
 if(lang<1||!message)return message;
 if(Object.hasOwn(catalogue,message))return translate(doc,message);
 for(const key of prefixes)if(message.startsWith(key+' '))return translate(doc,key)+message.slice(key.length);
 for(const [regex,key] of patterns){
   const match=message.match(regex);
   if(match)return formatted(doc,key,...match.slice(1));
 }
 const place=message.match(/^Place #(\d+) at \((.+)\) — (Enter|click) to commit$/);
 if(place)return formatted(doc,'Place #% at (%) — % to commit',place[1],place[2],translate(doc,place[3]));
 const move=message.match(/^((?:Y|X\/Z) \(.+\) — )(release to move · Esc to cancel|position unavailable)$/);
 if(move)return move[1]+translate(doc,move[2]);
 const model=message.match(/^Block (\d+) requires a detailed native model /);
 if(model)return translate(doc,'Unsupported 3D model')+' #'+model[1];
 // Some controls validate directly in the current locale.
 if(localized[lang].has(message)||message.startsWith(translate(doc,'Unavailable reference')+' · '))return message;
 if(issue.code==='E_LIMIT'&&!message.includes('5000 blocks'))return translate(doc,'Resource limit exceeded.');
 if(Object.hasOwn(catalogue,issue.code))return translate(doc,issue.code);
 console.warn(message);
 if(message.startsWith('Native shader compilation failed: '))return translate(doc,'Native shader compilation failed:')+' GPU';
 return translate(doc,fallback);
}
const localized=locales.map((_,i)=>new Set(Object.values(catalogue).map(row=>row[i-1])));
