/** @fileoverview Workspace language, command identity and user content isolation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {workbenchDOM} from './support/dom.mjs';
import {LogicDocument} from '../src/index.js';

test('workspace switches six languages without touching names, diagrams, shortcuts or options',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const d=LogicDocument.create('Save project').addBlock({x:0,y:0,z:0},479).updateBlock('n1',{label:'File'}).setInitialText('n1','Edit');
  await t.open(d);
  const change=lang=>{$('ui-language').value=lang;event('ui-language','change');};
  for(const [lang,file] of Object.entries({fr:'Fichier',de:'Datei',ru:'Файл',ja:'ファイル',es:'Archivo',en:'File'})){
   change(lang);
   assert.equal(document.documentElement.lang,lang);
   assert.equal($('file-menu').querySelector('summary').textContent,file);
   assert.equal($('project-name').textContent,'Save project');
   assert.equal($('inspector-reference').value,'File');
   assert.equal($('properties').elements.namedItem('initial').value,'Edit');
   assert.equal($('problem-source').options[1].value,'Structure');
   assert.equal(document.querySelector('[data-command=undo] kbd').textContent,'Ctrl+Z');
  }
  change('fr');assert.equal(window.localStorage.getItem('sml.locale'),'fr');
  assert.equal($('sim-run').getAttribute('aria-label'),'Lecture');
  assert.equal($('selection-count').textContent,'1 en sélection');
  assert.match($('workspace-status').textContent,/Schéma/);
  assert.match($('workspace-settings').dataset.tooltip,/espace de travail/);
  click('find-command');$('finder-search').value='enregistrer projet';event('finder-search','input');
  $('finder-results').querySelector('[data-pin=save-project]').click();click('finder-close');
  assert.match($('quick-access').textContent,/Enregistrer le projet/);
  change('ja');assert.match($('quick-access').textContent,/プロジェクトを保存/);
  click('find-command');$('finder-search').value='save project';event('finder-search','input');
  assert($('finder-results').querySelector('[data-run=save-project]'));click('finder-close');
  change('fr');await t.view('layer');assert.match($('svg').textContent,/couche/);
  event($('block-list').children[0],'contextmenu');assert.match($('native-context-menu').textContent,/Renommer/);
  assert.deepEqual(await t.project(),d.snapshot());
  await t.open(LogicDocument.create('Empty'));change('fr');assert.equal($('view-scope').textContent,'État initial');
  await t.open(d);$('inspector-reference').value='Clock';event('inspector-reference','change');change('fr');
  assert.equal($('dirty').textContent,'Modifié depuis l’ouverture');
 }finally{t.close();}
});

test('locale catalogues are complete per key and tolerate unavailable or invalid preferences',async()=>{
 const {installLanguage,translate,catalogue}=await import('../web/language.js');
 for(const [name,values] of Object.entries(catalogue)){
  assert.equal(values.length,5,name);assert(values.every(v=>v.trim().length),name);
 }
 const t=await workbenchDOM();
 try{
  const field=t.$('ui-language');
  window.localStorage.setItem('sml.locale','de');installLanguage(window,()=>{});
  assert.equal(field.value,'de');assert.equal(translate(document,'missing'),'missing');
  window.localStorage.setItem('sml.locale','bad');installLanguage(window,()=>{});assert.equal(field.value,'en');
  Object.defineProperty(window,'localStorage',{get(){throw Error('disabled');}});
  installLanguage(window,()=>{});field.value='es';field.dispatchEvent(new Event('change'));
  assert.equal(document.documentElement.lang,'es');
 }finally{t.close();}
});

test('localized drawing, inspector and scenario controls retain their underlying values',async()=>{
 const {installLanguage,catalogue}=await import('../web/language.js');
 const t=await workbenchDOM(),{$}=t;
 try{
  installLanguage(window,()=>{});
  $('drawing-title').value='Draft';$('drawing-status').value='Released';
  $('scenario-value').value='off';
  const select=$('ui-language');
  for(const [i,lang] of ['fr','de','es','ru','ja','en'].entries()){
   select.value=lang;select.dispatchEvent(new Event('change'));
   const expected=key=>i===5?key:catalogue[key][i];
   assert.equal($('drawing-heading').textContent,expected('Drawing sheets'));
   assert.equal($('drawing-status').selectedOptions[0].textContent,expected('Released'));
   assert.equal($('drawing-status').value,'Released');
   assert.equal($('drawing-title').value,'Draft');
   assert.equal($('drawing-prev').getAttribute('aria-label'),expected('Previous sheet'));
   assert.equal($('drawing-change').placeholder,expected('What changed?'));
   assert.equal($('scenario-mode').options[1].textContent,expected('Assert'));
   assert.equal($('scenario-value').value,'off');
   assert.equal($('scenario-value').selectedOptions[0].textContent,expected('OFF'));
   assert.equal($('scenario-save').textContent,expected('Save')+'…');
   assert.equal($('scenario-run').textContent,expected('Run checks'));
  }
 }finally{t.close();}
});

test('all workspace dialogs have stable accessible names and localized form help',async()=>{
 const {installLanguage,catalogue}=await import('../web/language.js');
 const t=await workbenchDOM(),{$}=t;
 try{
  const dialogs=[...document.querySelectorAll('dialog')];
  const labels=dialogs.map(d=>d.getAttribute('aria-label'));
  installLanguage(window,()=>{});
  for(const [i,lang] of ['fr','de','es','ru','ja','en'].entries()){
   $('ui-language').value=lang;$('ui-language').dispatchEvent(new Event('change'));
   const expected=key=>i===5?key:catalogue[key][i];
   dialogs.forEach((d,j)=>{
    if(labels[j])assert.equal(d.getAttribute('aria-label'),expected(labels[j]),d.id);
    else assert(d.contains($(d.getAttribute('aria-labelledby'))),d.id);
   });
   assert.equal($('project-kind').getAttribute('aria-label'),expected('Local copies'));
   assert.equal($('placement-map').querySelector('strong').textContent,expected('Collision'));
   assert.equal($('problem-severity').getAttribute('aria-label'),expected('Severity'));
   assert.equal($('home-clock').textContent,expected('Rail Clock'));
  }
 }finally{t.close();}
});

test('language changes refresh live cable labels, splitter names and playback hints without clearing the search',async()=>{
 const t=await appFixture(),{$,event}=t;
 try{
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},407).connect('n1','n2');
  await t.open(d);$('target-query').value='CLK';event('target-query','input');
  const change=lang=>{$('ui-language').value=lang;event('ui-language','change');};
  const splitter=document.querySelector('[data-dock-panel=library] [role=separator]');
  const row=$('edge-list').querySelector('.connection-row');
  for(const lang of ['fr','de','es','ru','ja']){
   change(lang);
   assert.equal($('target-query').value,'CLK');assert(row.isConnected);
   assert.doesNotMatch($('edge-list').textContent,/Controls/);
   assert.doesNotMatch(row.querySelector('button').title,/Disconnect/);
   assert.doesNotMatch(splitter.getAttribute('aria-label'),/Resize/);
   assert.doesNotMatch($('sim-cursor').title,/Move through/);
   assert.doesNotMatch($('sim-warning').textContent,/Signal calculated/);
   assert.doesNotMatch($('sdk-status').textContent,/choose your/);
  }
  change('fr');assert.match($('edge-list').textContent,/Commande · 1/);
  row.querySelector('[data-peer]').click();assert.match($('edge-list').textContent,/Commandé par · 1/);
  assert.match($('edge-list').textContent,/Aucune connexion sortante/);
  change('en');assert.match($('edge-list').textContent,/Controlled by · 1/);
  assert.match($('edge-list').textContent,/No outgoing connections/);
 }finally{t.close();}
});

test('workspace landmarks and signal, layer and group controls follow the language without translating references',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const change=lang=>{$('ui-language').value=lang;event('ui-language','change');};
  const d=LogicDocument.create('SIGNALS').addBlock({x:0,y:0,z:0},405).updateBlock('n1',{label:'Loop'}).addBlock({x:1,y:0,z:0},407).connect('n1','n2');
  await t.open(d);change('fr');
  assert.equal($('diagram').getAttribute('aria-label'),'Schéma de connexion');
  assert.match($('signal-count').dataset.tooltip,/24 par page/);
  assert.match($('list-info').textContent,/blocs trouvés/);
  click('select-all');click('group-selection');assert.match($('group-summary').textContent,/2 blocs/);click('group-close');
  await t.view('timeline');assert.match($('diagram').textContent,/Cliquer sur la règle/);
  assert.match($('diagram').querySelector('[data-signal-lane]').textContent,/Loop/);
  change('de');assert.match($('diagram').textContent,/Lineal/);
  click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/Lineal/);
  await t.view('layer');assert.match($('diagram').textContent,/Blöcke/);
  change('fr');assert.match($('diagram').textContent,/2 blocs/);assert.match($('diagram').textContent,/SIGNALS/);
  assert.equal($('position-y-caption').textContent,'Y · couche');
  click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/État initial/);
  assert.deepEqual(await t.project(),d.snapshot());
 }finally{t.close();}
});

test('scenario validation and expanded rail diagnostics use the selected language',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  for(const [lang,expected] of Object.entries({fr:'Choisis un tick supérieur ou égal à zéro.',de:'Wähle einen Tick ab null.',es:'Elige un tick mayor o igual que cero.',ru:'Выберите неотрицательный тик.',ja:'0 以上のティックを選択してください。',en:'Choose a non-negative tick.'})){
   $('ui-language').value=lang;event('ui-language','change');
   click('scenarios');$('scenario-tick').value='-1';click('scenario-add');await t.flush();
   assert.equal($('scenario-result').textContent,expected);
   click('scenario-close');click('problems');
   assert.match($('problem-list').firstElementChild.textContent,/SPD1/);
   $('problem-query').value='rl12';event('problem-query','input');assert.equal($('problem-list').children.length,1);
   const row=$('problem-list').querySelector('[data-code=W_RAIL_PREVIEW]');
   if(lang!=='en'){
    assert.doesNotMatch(row.textContent,/manual rail-contact/);
    assert.match(row.querySelector('details').textContent,/RL12/);
    $('problem-query').value='';event('problem-query','input');
   }
   click('problem-close');
  }
 }finally{t.close();}
});

test('dynamic technical messages keep parameters, codes and localized validation without leaking raw exceptions',async()=>{
 const {technical,translate}=await import('../web/language.js');
 const doc={documentElement:{lang:'fr'}};
 const explain=(message,code)=>technical(doc,{message,code});
 assert.equal(explain('Cell -1,2,3 is occupied by RL12.'),'La case -1,2,3 est occupée par RL12.');
 assert.match(explain('Cell 2,0,0 is referenced by existing metadata or a connection.'),/case 2,0,0 est réservée/);
 assert.equal(explain('Missing texture x%/file.png'),'Texture manquante x%/file.png');
 assert.match(explain('This block style accepts orientation indices 0–5. Nothing was placed.'),/0 à 5/);
 assert.equal(explain('Place #407 at (0, 1, 2) — click to commit'),'Placer #407 en (0, 1, 2) — clic pour valider');
 assert.equal(explain('Y (1, 2, 3) — position unavailable'),'Y (1, 2, 3) — position indisponible');
 assert.equal(explain('22 native blocks · 25 native-style connections · 0 Display panels'),'22 blocs natifs · 25 connexions · 0 afficheurs');
 assert.equal(explain('Block 12 requires a detailed native model not supported by this circuit view; no placeholder was drawn.'),'Modèle 3D non pris en charge #12');
 assert.match(explain('Native shader compilation failed: driver text'),/Échec de compilation/);
 assert.match(explain('Too many connection endpoints.','E_LIMIT'),/Réduis/);
 assert.match(explain('This simulator supports at most 5000 blocks and 25000 edges per session; authoring data is preserved.','E_LIMIT'),/5 000/);
 const local=translate(doc,'Unavailable reference')+' · CLK2';
 assert.equal(explain(local),local);
 assert.equal(explain('Position verrouillée.','E_CONFLICT'),translate(doc,'E_CONFLICT'));
 assert.equal(explain('La position est verrouillée.'),'La position est verrouillée.');
 assert.equal(explain(''),'');
 for(const lang of ['fr','de','es','ru','ja','en']){
  doc.documentElement.lang=lang;
  const raw='Unmapped external decoder failure';
  for(const key of ['E_FORMAT','E_UI','E_WORKER','W_DISPLAY_EXPRESSION']){
   assert.equal(explain(raw,key),lang==='en'?raw:translate(doc,key));
  }
  assert.equal(technical(doc,{message:raw}),lang==='en'?raw:translate(doc,'E_UI'));
  assert.equal(technical(doc,{message:raw},'E_DEPENDENCY'),lang==='en'?raw:translate(doc,'E_DEPENDENCY'));
 }
});

test('each literal browser exception and each diagnostic code has a catalogue entry',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {applicationFiles,root}=await import('./support/coverage-scope.mjs');
 const {catalogue}=await import('../web/language.js');
 for(const name of await applicationFiles()){
  const source=await readFile(new URL(name,root),'utf8');
  if(name.startsWith('web/'))for(const [,key] of source.matchAll(/\bError\(['"]([^'"]+)['"]/g)){
   assert(Object.hasOwn(catalogue,key.trim()),name+' '+key);
  }
  for(const [code] of source.matchAll(/\b[EIW]_[A-Z0-9_]+\b/g))assert(Object.hasOwn(catalogue,code),name+' '+code);
 }
});
