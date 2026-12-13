/** @fileoverview Palette preferences never author a block. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('component search, filters, favourite, details and shortcuts',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event,key}=t;
  const set=(id,value)=>{$(id).value=value;event(id,id==='palette-search'?'input':'change');};
  const item=id=>document.querySelector('[data-component-type="'+id+'"]');
  const before=await t.project();
  document.querySelector('[data-library=palette]').click();
  set('palette-search','Délai');assert(item(407));assert(item(407).querySelector('svg'));
  set('palette-search','AND');assert.equal(item(408).querySelector('mark').textContent,'AND');
  set('palette-search','#408');assert(item(408));assert(!item(407));
  set('palette-search','');set('palette-layout','grid');assert.equal($('component-palette').dataset.layout,'grid');
  click('fav-407');set('palette-filter','stars');assert(item(407));assert(!item(405));
  click('fav-407');assert(!item(407));set('palette-filter','used');assert(item(407));
  click('select-all');click('remove');assert(!item(407));click('undo');assert(item(407));
  set('palette-filter','available');assert(item(405));set('palette-filter','any');
  event(item(407),'contextmenu');assert($('component-dialog').open);
  click('component-close');click('info-407');assert.match($('component-details').textContent,/delay/i);
  click('slot-3');assert(!$('component-dialog').open);
  key('3');assert(!document.body.classList.contains('native-active'));
  await t.view('native');
  key('3',{},$('palette-search'));assert.equal(document.querySelector('.construction-tools').dataset.mode,'select');
  key('3');assert.match($('held-block').textContent,/#407/);
  key('4',{shiftKey:true,code:'Digit4'});key('4',{code:'Numpad4'});
  assert.match($('held-block').textContent,/#407/);
  click('info-407');click('slot-4');key('4');assert.match($('message').textContent,/empty/);
  item(405).click();set('palette-filter','recent');assert.equal($('component-palette').querySelector('[data-component-type]').dataset.componentType,'405');
  assert.equal($('component-palette').querySelectorAll('[data-component-type]').length,2);
  item(407).click();assert.equal($('component-palette').querySelector('[data-component-type]').dataset.componentType,'407');key('x');
  assert.deepEqual(await t.project(),before);
 }finally{t.close();}
});

test('stored preferences are validated and unavailable storage keeps a working session',async()=>{
 const t=await appFixture();
 try{
  const {createPalette}=await import('../web/palette.js');
  const storage=window.localStorage;
  storage.setItem('sml.palette.v1',JSON.stringify({stars:[405,'x'],recent:[407],slots:[410],layout:'compact'}));
  let chosen,message;
  const host={refresh(){},status:s=>message=s,choose:n=>chosen=n};
  const palette=createPalette(window,host);
  assert.equal(t.$('palette-layout').value,'compact');
  palette.shortcut({key:'1',preventDefault(){}},405);assert.equal(chosen,410);
  t.$('palette-filter').value='stars';assert(palette.prepare('',[])({id:405}));
  t.$('palette-filter').value='available';assert(!palette.prepare('',[])({id:123,placable:false}));
  t.$('palette-filter').value='any';assert(palette.prepare('custom',[])({id:123,name:'Custom'}));
  storage.setItem('sml.palette.v1','{');
  const local=createPalette(window,host);
  Object.defineProperty(window,'localStorage',{get(){throw Error('disabled');}});
  local.pick(407);assert.match(message,/session/);
 }finally{t.close();}
});

test('unavailable types explain their restrictions and never arm a brush',async()=>{
 const t=await appFixture({offline:false});
 try{
  await t.view('native');
  t.native.onCatalogue({entries:[{id:405,name:'Locked',placable:false,logicBlock:true}],sheets:[]});
  t.click('info-405');assert(t.$('slot-1').disabled);assert.match(t.$('component-details').textContent,/not placeable/);
  t.click('component-close');t.$('palette-filter').value='available';t.event('palette-filter','change');
  assert.equal(t.$('palette-count').textContent,'0');
 }finally{t.close();}
});

test('palette searches placed references, aliases and categories with independent removable criteria',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const search=value=>{$('palette-search').value=value;event('palette-search','input');};
  const item=id=>document.querySelector('[data-component-type="'+id+'"]');
  const category=id=>document.querySelector('[data-category='+id+']').click();
  document.querySelector('[data-library=palette]').click();
  search('clk2 délai #407');
  assert.equal($('palette-count').textContent,'1');assert.match(item(407).textContent,/CLK2/);
  assert.match(item(407).dataset.tooltip,/14 ticks/);assert.match(item(407).dataset.tooltip,/Example: .*→/);
  assert.equal(item(407).querySelector('small mark').textContent,'#407');
  assert.equal($('palette-criteria').children.length,4);
  $('palette-criteria').querySelector('[data-remove-word="1"]').click();
  assert.equal($('palette-search').value,'clk2 #407');
  $('palette-filter').value='used';event('palette-filter','change');
  $('palette-criteria').querySelector('[data-remove-filter]').click();assert.equal($('palette-filter').value,'any');
  $('palette-criteria').querySelector('[data-remove-category]').click();
  assert(document.querySelector('[data-category=all]').classList.contains('selected'));
  search('sorties écran');assert(item(479));assert(!item(407));
  search('logic and signal');assert(item(408));assert.equal(item(408).querySelectorAll('mark').length,2);
  search('[');assert.equal($('palette-count').textContent,'0');
  search('OR18');assert(item(409));event($('diagram').querySelector('[data-block-id=n18]'),'pointerdown',{button:0});
  $('inspector-reference').value='Sortie Étang';event('inspector-reference','change');
  assert(!item(409));search('etang');assert.match(item(409).textContent,/Étang/);
  click('undo');assert(!item(409));search('');assert.equal($('palette-criteria').children.length,0);
  category('logic');search('FF');assert(item(667));
  search('logic');assert(item(405));assert(!item(479));
  search('');assert.equal($('palette-criteria').children.length,0);
  for(const node of document.querySelectorAll('[data-component-type]'))assert.match(node.dataset.tooltip,/Example: /,node.textContent);
 }finally{t.close();}
});

test('native families give specific guidance without assuming links for unknown components',async()=>{
 const t=await appFixture({offline:false}),{$,event}=t;
 try{
  await t.view('native');
  const entries=[{door:true},{lightSource:true},{logicBlock:true},{canActivate:true},{category:'Metal'}].map((e,i)=>({name:'Test',id:i+1,blockStyle:0,...e}));
  t.native.onCatalogue({entries,sheets:[]});
  document.querySelector('[data-category=all]').click();
  const tips=[...document.querySelectorAll('[data-component-type]')].map(e=>e.dataset.tooltip);
  assert.match(tips[0],/switch → door/);assert.match(tips[1],/switch → light/);
  assert.match(tips[2],/Logic component/);assert.match(tips[3],/Output component/);assert.match(tips[4],/No logic connection/);
  $('palette-search').value='métal';event('palette-search','input');
  assert.equal($('palette-count').textContent,'1');
  $('palette-search').value='\u0301';event('palette-search','input');
  assert.equal($('palette-criteria').children.length,0);
 }finally{t.close();}
});

test('palette restores keyboard focus after catalogue replacement or removal of the opener',async()=>{
 const t=await appFixture({offline:false}),{$,click,event}=t;
 try{
  document.querySelector('[data-library=palette]').click();
  await t.view('native');
  const reload=id=>t.native.onCatalogue({entries:[{id,name:'Native',logicBlock:true,blockStyle:0}],sheets:[]});
  const first=$('info-405');first.focus();click('info-405');reload(405);
  assert.notEqual(first,$('info-405'));click('component-close');event('component-dialog','close');
  assert.equal(document.activeElement,$('info-405'));
  click('info-405');reload(407);click('component-close');event('component-dialog','close');
  assert.equal(document.activeElement,$('palette-search'));
  $('info-407').focus();click('info-407');click('slot-1');event('component-dialog','close');assert.equal(document.activeElement,$('info-407'));
  click('info-407');click('component-close');$('palette-search').focus();event('component-dialog','close');
  assert.equal(document.activeElement,$('palette-search'));
 }finally{t.close();}
});

test('localized palette matches electronic names and keeps native names and references intact',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  document.querySelector('[data-library=palette]').click();
  for(const [lang,query,label] of [['fr','temporisation','Emplacement'],['de','Verzögerung','Platz'],['es','retardo','Ranura'],['ru','задержка','Ячейка'],['ja','遅延','スロット']]){
   $('ui-language').value=lang;event('ui-language','change');
   $('palette-search').value=query;event('palette-search','input');
   assert($('info-407'),lang);click('info-407');
   assert.match($('component-heading').textContent,/#407/);
   assert.match($('component-details').textContent,/14/);
   assert(!$('component-details').textContent.includes('Forwards'));
   assert($('slot-1').dataset.tooltip.includes(label));
   click('component-close');$('palette-search').value='';event('palette-search','input');
  }
  assert.equal($('undo').disabled,true);
 }finally{t.close();}
});

test('localized palette covers native restrictions, special buttons and output criteria',async()=>{
 const t=await appFixture({offline:false}),{$,event}=t;
 try{
  await t.view('native');
  $('ui-language').value='fr';event('ui-language','change');
  t.native.onCatalogue({entries:[399,662,671,8].map(id=>({id,blockStyle:0,name:'Part',placable:false,canActivate:true,logicBlock:id===399})),sheets:[]});
  document.querySelector('[data-category=all]').click();
  const tip=id=>document.querySelector('[data-component-type="'+id+'"]').dataset.tooltip;
  assert.match(tip(399),/impulsion courte/);assert.match(tip(662),/interdit de placer/);assert.match(tip(671),/charge/);assert.match(tip(8),/Sortie/);
  document.querySelector('[data-category=outputs]').click();$('palette-search').value='part';event('palette-search','input');
  assert.match($('palette-criteria').textContent,/Sorties/);
  t.click('info-662');$('component-close').focus();t.click('component-close');event('component-dialog','close');
  assert.equal(document.activeElement,$('info-662'));
 }finally{t.close();}
});
