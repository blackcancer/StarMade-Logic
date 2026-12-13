/** @fileoverview Contextual help, shortcut search and non-destructive guided practice. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('help finds eleven bilingual guides and shortcuts by action, key and topic',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  click('show-help');
  assert.equal($('help-dialog').lang,'en');
  assert.equal($('help-results').children.length,11);
  assert.equal($('help-results').firstChild.dataset.guide,'schematic');
  $('help-language').value='fr';event('help-language','change');
  assert.equal($('help-dialog').lang,'fr');
  assert.match($('help-results').textContent,/Schéma/);
  const search=value=>{$('help-search').value=value;event('help-search','input');};
  search('reutiliser');assert.equal($('help-results').children.length,1);
  search('###');assert.match($('help-count').textContent,/Aucun/);
  search('');click('help-keys');search('ctrl + shift + m');
  assert.match($('help-results').textContent,/problèmes/i);
  search('supprimer');assert.match($('help-results').textContent,/Delete/);
  search('');assert($('help-results').children.length>=30);
  click('help-topics');click('close-help');
  for(const view of ['timeline','layer','native','schematic']){
   await t.view(view);
   assert(key('F1').defaultPrevented);
   assert.equal($('help-results').firstChild.dataset.guide,view);
   click('close-help');
  }
  assert.equal(window.localStorage.getItem('sml.help.language'),'fr');
  assert($('undo').disabled);
 }finally{t.close();}
});

test('each guide supports previous, next, highlighting and dismissal without editing',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  click('show-help');
  const topics=[...$('help-results').children].map(b=>b.dataset.guide);
  for(const id of topics){
   $('help-results').querySelector('[data-guide='+id+']').click();
   assert($('help-reader').querySelector('figure svg path').getAttribute('d').startsWith('M'));
   assert.equal($('help-reader').querySelectorAll('figcaption code').length,2);
   click('help-start');
   assert(!$('help-dialog').open);assert(!$('coach').hidden);
   assert($('coach-back').disabled);assert.match($('coach-count').textContent,/1 \/ 3/);
   assert(document.querySelector('.guide-target'));
   click('coach-next');click('coach-back');click('coach-next');click('coach-next');
   assert.match($('coach-count').textContent,/3 \/ 3/);click('coach-next');
   assert($('coach').hidden);assert(!document.querySelector('.guide-target'));click('show-help');
  }
  $('help-results').firstChild.click();click('help-start');click('coach-next');click('coach-index');
  assert($('help-dialog').open);click('close-help');assert(!$('coach').hidden);
  assert(key('Escape').defaultPrevented);assert($('coach').hidden);
  click('show-help');$('help-results').firstChild.click();click('help-start');click('coach-close');
  assert($('coach').hidden);assert($('undo').disabled);
  assert.equal($('block-count').textContent,'22');
 }finally{t.close();}
});

test('F1 works inside fields and dialogs and language changes survive unavailable storage for the session',async()=>{
 const t=await appFixture(),{$,event,key,click}=t;
 try{
  Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('disabled');}});
  click('drawing');
  key('F1',{},$('drawing-number'));assert.equal($('help-results').firstChild.dataset.guide,'drawing');
  assert($('drawing-dialog').open);assert(key('F1',{},$('help-search')).defaultPrevented);
  $('help-language').value='fr';event('help-language','change');
  $('help-results').firstChild.click();click('help-start');
  assert($('drawing-dialog').contains($('coach')));assert.match($('coach-next').textContent,/Suivant/);
  click('drawing-close');event('drawing-dialog','close');
  assert($('coach').hidden);
  click('problems');key('F1',{},$('problem-query'));assert.equal($('help-results').firstChild.dataset.guide,'problems');
  click('close-help');click('problem-close');
  key('F1',{},$('sim-cursor'));assert.equal($('help-results').firstChild.dataset.guide,'playback');
  click('close-help');key('F1',{},$('sim-text-input'));assert.equal($('help-results').firstChild.dataset.guide,'display');
  $('help-results').firstChild.click();click('help-start');click('coach-index');
  $('help-language').value='en';event('help-language','change');
  assert.equal($('coach-next').textContent,'Next');
 }finally{t.close();}
});

test('illustrated sections expose the actual schematic geometry, searchable legends and remedies',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('show-help');
  assert.equal($('help-reader').querySelectorAll('ol li').length,3);
  assert.match($('help-reader').textContent,/controller/i);
  click('help-symbols');
  const {vectors}=await import('../src/visual/SchematicVectors.js');
  assert.equal($('help-results').children.length,vectors.length);
  for(const [ids,, ,path] of vectors){
   const el=$('help-results').querySelector('[data-type="'+ids[0]+'"]');el.click();
   assert.equal($('help-reader').querySelector('path').getAttribute('d'),path);
   assert($('help-reader').textContent.includes('#'+ids[0]));
  }
  click('help-legend');
  assert($('help-results').children.length>=6);
  for(const el of [...$('help-results').children]){
   el.click();assert($('help-reader').querySelector('figure svg'));assert($('help-reader').querySelector('figcaption').textContent);
  }
  click('help-fixes');$('help-search').value='external_signal';event('help-search','input');
  assert.match($('help-reader').textContent,/endpoint/);
  $('help-language').value='fr';event('help-language','change');
  assert.match($('help-reader').textContent,/externe/);
  click('help-topics');assert(!$('help-search').value);
  assert.equal($('help-dialog').lang,'fr');
  assert.equal($('block-count').textContent,'22');
 }finally{t.close();}
});

test('favicon shares the application cube and has no external resources',async()=>{
 const {readFile}=await import('node:fs/promises');
 const html=await readFile('web/index.html','utf8'),svg=await readFile('web/favicon.svg','utf8');
 assert.match(html,/rel="icon"[^>]+href="\/web\/favicon.svg"/);
 assert(svg.includes(html.match(/<g data-logic-mark=""[\s\S]*?<\/g>/)[0]));
 assert.doesNotMatch(svg,/href=|script|image /);
});

test('fresh guide with blocked storage opens, switches languages and shows translated diagrams',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  $('help-language').value='en';event('help-language','change');
  assert.equal(window.localStorage.getItem('sml.help.language'),'en');
  Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('disabled');}});
  const {installGuides}=await import('../web/guides.js');
  const open=installGuides(()=>'layer');open(document.body);
  click('help-keys');assert.match($('help-results').textContent,/Ctrl\+Z/);assert.match($('help-results').textContent,/Ctrl\+Y/);
  $('help-language').value='fr';event('help-language','change');click('help-legend');
  assert.match($('help-reader').textContent,/contrôleur/);
 }finally{t.close();}
});
test('manual follows workspace language until overridden and indexes localized instructions',async()=>{
 const {loadDecoder}=await import('../scripts/load-decoder.mjs');
 const t=await appFixture({decoder:await loadDecoder()});try{
  const {click,$,event}=t;
  $('ui-language').value='de';event('ui-language','change');click('show-help');
  assert.equal($('help-dialog').lang,'de');
  $('help-language').value='fr';event('help-language','change');click('help-symbols');
  $('help-results').querySelector('[data-type="410"]').click();
  assert.equal($('help-reader').querySelector('h3').textContent,'Inverseur');
  assert.match($('help-reader').textContent,/Inverse le signal/);
  for(const [lang,word,caption,check] of [['de','Schaltplan','Steuerung','Prüfen'],['es','esquema','Controlador','Comprobar'],['ru','схема','Контроллер','Проверить'],['ja','回路図','制御元','確認']]){
   $('help-language').value=lang;event('help-language','change');click('help-topics');
   $('help-search').value=word;event('help-search','input');
   $('help-results').querySelector('[data-guide=schematic]').click();
   assert($('help-reader').textContent.includes(caption));
   assert.equal($('help-reader').querySelectorAll('li').length,3);
   click('help-lessons');assert.equal($('help-results').children.length,10);
   click('help-start');await t.flush();assert.equal($('coach-next').textContent,check);click('coach-close');click('show-help');
   for(const [section,count] of [['legend',7],['keys',43],['symbols',31],['fixes',7]]){
    click('help-'+section);assert.equal($('help-results').children.length,count);
    for(const entry of $('help-results').children){entry.click();assert(!/undefined/.test($('help-reader').textContent));}
   }
  }
  click('close-help');$('ui-language').value='es';event('ui-language','change');click('show-help');assert.equal($('help-dialog').lang,'ja');
  $('help-language').value='auto';event('help-language','change');assert.equal($('help-dialog').lang,'es');
 }finally{t.close();}
});
test('manual translations retain native instructions and cover every guide, lesson, shortcut, remedy and symbol',async()=>{
 const {manualLanguages,manualText}=await import('../web/manual-languages.js');
 const {topics,keys,fixes}=await import('../web/manual-content.js');
 const {lessons}=await import('../web/lessons.js');
 const {functions}=await import('../web/manual-context.js');
 assert.deepEqual(manualLanguages,['de','es','ru','ja']);
 const required=[...topics,...lessons].flatMap(t=>[t[1],...t.slice(3).map(step=>step[1])]);
 required.push(...keys.map(k=>k[1]),...fixes.flatMap(f=>[f[1],f[3]]),...Object.entries(functions).flatMap(([kind,text])=>['symbol.'+kind,text[0]]));
 for(const key of required)assert(Object.hasOwn(manualText,key),key);
 for(const [key,row] of Object.entries(manualText)){
  assert.equal(row.length,manualLanguages.length,key);
  for(const text of row){
   assert(text.trim(),key);
   for(const token of key.match(/\[ADD\] GO|\[=\]x \* gain|Status: GO|W_MISSING_INPUT|gain=4/g)??[])assert(text.includes(token),text);
  }
 }
});
