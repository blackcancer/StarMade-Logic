import {technical} from './language.js';
/** @fileoverview Searchable workbench manual and optional, non-modal guided practice. */
import {commandHelp,manualText,manualLanguages} from './manual-languages.js';
import {names,context,aliases,capture,functions} from './manual-context.js';
import {lessons,bytes} from './lessons.js';
import {defaultHint} from './shortcuts.js';
import {topics,keys,fixes} from './manual-content.js';
import {vectors} from '../src/visual/SchematicVectors.js';
import {blockBehavior} from '../src/simulation/BehaviorRegistry.js';

const legends=[
 ['direction','Direction','Sens du signal','Controller output → target input. The arrow shows the stored direction.','Sortie du contrôleur → entrée de la cible. La flèche indique le sens enregistré.','<path d="M22 40H218M123 32L135 40L123 48"/><circle cx="18" cy="40" r="4"/><circle cx="222" cy="40" r="4"/>'],
 ['bridge','Bridge','Pont','Two lines cross without a connection. Trace each colour separately.','Deux lignes se croisent sans liaison. Suis chaque couleur séparément.','<path stroke="#efc66f" d="M120 8V72"/><path d="M22 40H108Q120 9 132 40H218"/>'],
 ['branch','Multiple targets','Plusieurs cibles','One output drives two targets. The two targets have no implied link to each other.','Une sortie commande deux cibles. Cela ne crée aucune liaison entre ces cibles.','<path d="M32 40L58 17H206M32 40L58 63H206M137 10L148 17L137 24M137 56L148 63L137 70"/><circle cx="28" cy="40" r="4"/><circle cx="210" cy="17" r="4"/><circle cx="210" cy="63" r="4"/>'],
 ['states','OFF / ON','Inactif / actif','Green indicates ON by default. Accessible palettes use a filled diamond for ON and a hollow one for OFF. Wire colour identifies a signal path.','Par défaut, le vert indique une activation. En palette accessible, un losange plein indique ON et un losange vide indique OFF. La couleur du câble distingue un trajet.','<path d="M43 16L84 40L43 64Z"/><circle cx="90" cy="40" r="6"/><g stroke="#79e4b4"><path d="M145 16L186 40L145 64Z"/><circle cx="192" cy="40" r="6"/></g>'],
 ['selection','Selection and outputs','Sélection et sorties','Orange marks the selection. Purple marks its direct targets. Accessible palettes use a solid frame for the selection and dashed frames for its outputs. Check Connections for incoming links.','L’orange marque la sélection, le violet ses cibles directes. Les palettes accessibles encadrent la sélection en trait plein et les sorties en pointillés. Consulte Connections pour les entrées.','<rect x="31" y="16" width="48" height="48" stroke="#e69933"/><path d="M79 40H161M117 34L126 40L117 46"/><rect x="161" y="16" width="48" height="48" stroke="#9163ec"/>'],
 ['wave','Signal history','Chronogramme','The upper level is ON. The vertical line marks the cursor. Equal step spacing can represent different tick intervals.','Le niveau haut vaut ON. La verticale marque le curseur. Deux pas de même largeur peuvent couvrir des durées différentes.','<path stroke="#81dec7" d="M18 60H66V20H150V60H222"/><path d="M110 6V74"/>'],
 ['pair','Cross-references','Renvois','Matching X numbers represent the same connection. Follow the arrow to its peer.','Deux numéros X identiques représentent la même liaison. Suis la flèche vers le repère associé.','<text x="40" y="48" font-size="21" stroke="none" fill="#3b9eff">X1 →</text><text x="145" y="48" font-size="21" stroke="none" fill="#3b9eff">→ X1</text>']
];
const $=id=>document.getElementById(id);
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s*\+\s*/g,'+');
const node=(tag,value='')=>{const el=document.createElement(tag);el.textContent=value;return el;};
const sections={topics:['Guides','Parcours'],lessons:['Exercises','Exercices'],legend:['Legend','Légende'],symbols:['Symbols','Symboles'],keys:['Shortcuts','Raccourcis'],fixes:['Troubleshooting','Dépannage']};
const storage='sml.help.language';
function figure(markup,caption,box){
 const fig=node('figure');
 // Only static examples and the local symbol registry provide markup.
 fig.innerHTML='<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="#3b9eff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+markup+'</svg>';
 fig.append(node('figcaption',caption));
 return fig;
}

const examples={
 schematic:['SPD1 → RL7','RL7 → OR18'],
 project:['File → New project tab','Ctrl+S · JSON'],
 wire:['SW1 → NOT2','Connections'],
 groups:['RL7 · 5','File → Insert subcircuit'],
 layer:['X →    Z ↓','Y ±1'],
 native:['Shift · Y','Section → Rail arrows'],
 playback:['−1   /   +1','0 — 14'],
 timeline:['Probes','Probes → Cause'],
 display:['[=]x * gain','6 × 4 → 24'],
 problems:['Ctrl+Shift+M','RL12 → F8'],
 drawing:['A4–A1','PDF · 300 dpi']
};
const sketches={
 schematic:'M30 50A21 21 0 1 1 72 50L60 43M51 50L61 30M72 50H130M100 44L108 50L100 56M130 36H175V64H130ZM141 50H164L158 44M164 50L158 56M175 50H244M210 44L218 50L210 56M244 30Q260 50 244 70Q279 70 293 50Q279 30 244 30Z',
 project:'M42 25H90L105 40V76H42ZM90 25V40H105M61 52H87M74 39V65M131 50H186L176 40M186 50L176 60M218 24H264L277 37V76H218ZM230 24V44H260V24M231 76V56H264V76',
 wire:'M39 54H60L89 34M94 54H188M124 47L136 54L124 61M188 29V79L244 54ZM244 54a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M256 54H283',
 groups:'M29 26H129V75H29ZM43 50H64V40L84 50L64 60V50M84 50H116M144 50H177L168 41M177 50L168 59M191 26H291V75H191ZM205 50H226V40L246 50L226 60V50M246 50H278',
 layer:'M37 18H103V84H37ZM59 18V84M81 18V84M37 40H103M37 62H103M122 50H167L158 41M167 50L158 59M209 33L246 18L283 33L246 48ZM209 49L246 64L283 49M209 65L246 80L283 65',
 native:'M40 34L75 18L110 34V66L75 82L40 66ZM40 34L75 50L110 34M75 50V82M139 19V81L132 73M139 81L146 73M132 27L139 19L146 27M199 33H285V67H199ZM214 50H268L257 41M268 50L257 59',
 playback:'M30 40V60M30 50L44 40V60ZM60 50A20 20 0 1 0 100 50A20 20 0 1 0 60 50M75 42V58L88 50ZM116 40L130 50L116 60ZM130 40V60M157 50H286M221 50a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
 timeline:'M38 31L44 43L58 45L48 55L50 69L38 62L26 69L28 55L18 45L32 43ZM78 40H119V20H205V40H290M78 80H162V60H247V80H290M162 12V88',
 display:'M35 21H129V79H35ZM64 38L78 50L64 62M87 62H107M147 50H179L170 41M179 50L170 59M197 21H285V79H197ZM219 37H235V49H219V63H235M247 37V49H263M259 37V63',
 problems:'M72 20L105 77H39ZM72 41V55M72 65V66M130 50H184L174 40M184 50L174 60M219 50A26 26 0 1 0 271 50A26 26 0 1 0 219 50M245 14V38M245 62V86M209 50H233M257 50H281',
 drawing:'M47 13H102V87H47ZM53 19H96V81H53ZM63 81V68H96M120 50H168L159 41M168 50L159 59M190 16H289V84H190ZM197 23H282V77H197ZM213 77V53H282M237 53V77M237 65H282M219 59H230V70H219Z'
};
function example(id,substitute){
 const drawing='<path d="'+sketches[id]+'"/><g stroke="none" fill="#8ad6b8" font-size="12" text-anchor="middle"><text x="12" y="16">①</text><text x="307" y="16">②</text></g>';
 const box=figure(drawing,'','0 0 320 96');
 box.className='manual-example';
 examples[id].forEach((item,i)=>box.lastChild.append(node('code',['① ','② '][i]+substitute(item))));
 return box;
}
export function installGuides(view,hint=defaultHint,host){
 const dialog=$('help-dialog'),search=$('help-search'),list=$('help-results'),reader=$('help-reader'),coach=$('coach');
 let inspect,finished,component,command;
 let language,preference,section='topics',active,highlight,topic,step=0,preferred,owner;
 const locales=['en','fr',...manualLanguages];
 try{preference=window.localStorage.getItem(storage);}catch{/* session language */}
 const localize=(key,fallback)=>manualText[key]?.[manualLanguages.indexOf(language)]??fallback;
 const tr=(en,french)=>language==='fr'?french:localize(en,en);
 const label=item=>section==='symbols'&&item[0]!=='other'
   ?localize('symbol.'+item[0],language==='fr'?item[2]:item[1])
   :tr(item[1],item[2]);
 function instruction(item){return substitute(label(item));}
 function substitute(value){
  const shortcuts={'Ctrl+S':'save-project','Ctrl+V':'paste-selection','Ctrl+C':'copy-selection','Ctrl+Z':'undo','Ctrl+G':'group-selection','Ctrl+Shift+M':'problems','Shift+F8':'prev-problem',F8:'next-problem','Shift+C':'unwire',C:'wire',R:'rotate-brush'};
  return value.replace(/\b(?:Ctrl\+(?:(?:Shift|Maj)\+M|[SCVGZ])|(?:Shift|Maj)\+(?:C|F8)|F8|C|R)\b/g,key=>hint(shortcuts[key.replace('Maj','Shift')]));
 }
 function end(){
  highlight?.classList.remove('guide-target');
  coach.hidden=true;
  document.body.append(coach);
 }
 function feedback(result,text){
  $('coach-feedback').dataset.result=result;
  $('coach-feedback').textContent=text;
 }
 function practice(){
  const item=topic[3+step];
  finished=false;
  coach.classList.toggle('exercise',!!inspect);
  feedback('','');
  highlight?.classList.remove('guide-target');
  highlight=document.querySelector(item[0]);
  highlight.classList.add('guide-target');
  coach.lang=dialog.lang;
  $('coach-title').textContent=label(topic);
  $('coach-step').textContent=instruction(item);
  $('coach-index').textContent=tr('Guide','Sommaire');
  $('coach-count').textContent=(step+1)+' / 3';
  $('coach-back').disabled=!step;
  $('coach-close').setAttribute('aria-label',tr('End guide','Quitter le parcours'));
  $('coach-back').setAttribute('aria-label',tr('Previous','Précédent'));
  $('coach-next').textContent=inspect?tr('Check','Vérifier'):step===2?tr('Finish','Terminer'):tr('Next','Suivant');
 }
 function select(item,button){
  active=item[0];
  for(const entry of list.children)entry.setAttribute('aria-current',String(entry===button));
  reader.replaceChildren(node('h3',label(item)));
  if(section==='topics'||section==='lessons'){
   const ol=node('ol');
   for(const action of item.slice(3))ol.append(node('li',instruction(action)));
   const start=node('button',tr('Start guided practice','Démarrer le parcours'));
   start.id='help-start';start.className='primary';
   function begin(read){
    inspect=read;
    dialog.close();topic=item;step=0;
    (read?document.querySelector('.workspace'):owner??document.body).append(coach);coach.hidden=false;practice();$('coach-next').focus();
   }
   if(section==='lessons'){
    const file=node('button',tr('Download SMTPL','Télécharger le SMTPL')),note=node('p');
    file.id='lesson-file';note.setAttribute('role','status');
    file.onclick=()=>host.download(bytes(item[0]),item[0]+'.smtpl','application/octet-stream');
    start.textContent=tr('Open in a new tab','Ouvrir dans un nouvel onglet');
    start.disabled=!!owner;
    note.textContent=owner?tr('Close the underlying dialog first.','Ferme d’abord la boîte de dialogue sous le guide.'):tr('Your current project stays open. Check each step in the editor.','Ton projet reste ouvert. Vérifie chaque étape dans l’éditeur.');
    start.onclick=async()=>{
      start.disabled=true;
      try{
       const doc=await host.readNative(bytes(item[0]),label(item));
       if(dialog.open&&reader.contains(start))begin(host.startLesson(doc));
      }catch(error){note.textContent=technical(document,error);start.disabled=false;}
    };
    reader.append(ol,note,start,' ',file);
   }else{
    start.onclick=()=>begin(null);
    reader.append(capture(item[0],tr),ol,start,example(item[0],text=>substitute(localize(text,text))));
   }
  }else if(section==='symbols'){
   const [ids,kind,,path]=item[3];
   const focused=component&&ids.includes(component.type);
   if(focused)reader.append(node('p',component.label+' · #'+component.type));
   const behavior=blockBehavior(focused?component.type:ids[0]);
   if(path)reader.append(figure('<path d="'+path+'"/>',label(item),'-4 -5 84 54'));
   reader.append(
     node('p',tr('Block IDs','Identifiants')+' · '+ids.map(id=>'#'+id).join(', ')),
     node('p',behavior.supported?tr('Modelled by the simulator.','Pris en charge par le simulateur.'):tr('Check Problems for simulation limits.','Consulte Problems pour les limites de simulation.')));
   if(path)reader.append(node('p',tr(...functions[kind])));
  }else if(section==='legend'){
   reader.append(figure(item[5],tr(item[3],item[4]),'0 0 240 80'));
  }else{
   reader.append(node('kbd',item[0]));
   if(section==='fixes')reader.append(node('p',tr(item[3],item[4])));
   else reader.append(node('p',tr('Use workspace shortcuts outside text fields. Display shortcuts apply in the editor.','Les raccourcis généraux s’utilisent hors des champs de saisie. Ceux du Display s’utilisent dans son éditeur.')));
  }
  reader.scrollTop=0;
 }
 function shortcutRow([key,...labels]){
  const actions={
   'Ctrl+Shift+P':['find-command'],'Ctrl+F / Ctrl+K':['find-block','Ctrl+K'],'Ctrl+S':['save-project'],
   'Ctrl+PageUp / PageDown':['prev-project','next-project'],'Ctrl+Z':['undo'],'Ctrl+Shift+Z / Ctrl+Y':['redo','Ctrl+Y'],
   'Ctrl+A':['select-all'],'Ctrl+D':['duplicate-selection'],'Ctrl+C':['copy-selection'],'Ctrl+V':['paste-selection'],
   Delete:['remove'],F2:['rename'],'C / Shift+C':['wire','unwire'],'Ctrl+G':['group-selection'],
   M:['toggle-map'],F:['focus-selection'],'Alt+← / →':['nav-back','nav-forward'],
   Space:['sim-run'],'← / →':['sim-prev','sim-step'],'Ctrl+Shift+M':['problems'],
   'F8 / Shift+F8':['next-problem','prev-problem'],'R / Shift+R':['rotate-brush','rotate-back'],
   'Alt+Enter':['native-expand'],'P / I':['native-palette-toggle','native-inspector-toggle']
  };
  return [actions[key]?.map(id=>hint(id)??id).join(' / ')??key,...labels];
 }
 function render(){
  const words=fold(search.value.trim()).split(/\s+/);
  const items={topics,lessons,legend:legends,keys,fixes,symbols:vectors.map(v=>[v[1],blockBehavior(v[0][0]).name,names[v[1]],v])}[section];
  if(section==='symbols'&&component&&!vectors.some(v=>v[0].includes(component.type))){
   items.push(['other',component.label,component.label,[[component.type]]]);
  }
  list.replaceChildren();reader.replaceChildren();
  let selected;
  for(const original of items){
   const item=section==='keys'?shortcutRow(original):original;
   const fields=section==='symbols'?[...item.slice(0,3),...item[3][0].map(id=>'#'+id)]:item.slice(0,section==='legend'?5:item.length).flat();
   fields.push(aliases[item[0]],label(item));
   if(section==='topics'||section==='lessons')fields.push(...item.slice(3).map(instruction));
   if(section==='fixes'||section==='legend')fields.push(tr(item[3],item[4]));
   if(section==='symbols'&&item[0]!=='other')fields.push(tr(...functions[item[0]]));
   if(section==='symbols'&&component&&item[3][0].includes(component.type))fields.push(component.label);
   const haystack=fold(fields.filter(value=>typeof value!=='function').join(' '));
   if(!words.every(word=>haystack.includes(word)))continue;
   const button=node('button',label(item));
   if(section==='topics')button.dataset.guide=item[0];
   if(section==='symbols')button.dataset.type=item[3][0][0];
   if(section==='keys'||section==='fixes')button.append(node('kbd',item[0]));
   button.onclick=()=>select(item,button);
   if((section==='topics'||section==='symbols')&&item[0]===preferred)list.prepend(button);
   else list.append(button);
   if(item[0]===active)selected=button;
  }
  $('help-count').textContent=list.childElementCount?tr('Results','Résultats')+' · '+list.childElementCount:tr('No match','Aucun résultat');
  (selected??list.firstChild)?.click();
 }
 function browse(id){
  section=id;active=null;search.value='';
  for(const key of Object.keys(sections))$('help-'+key).setAttribute('aria-pressed',String(key===id));
  render();list.scrollTop=0;
 }
 function translate(){
  const custom=locales.includes(preference);
  language=custom?preference:document.documentElement.lang;
  dialog.lang=language;
  $('help-language').value=custom?language:'auto';
  $('help-language').setAttribute('aria-label',tr('Language','Langue'));
  $('help-command').textContent=commandHelp[command]?.[locales.indexOf(language)]??'';
  $('help-title').textContent=tr('Workbench help','Guide de Logic');
  $('close-help').textContent=tr('Close','Fermer');
  $('help-install').textContent=tr('Installation and simulation limits','Installation et limites de simulation');
  $('help-limits').textContent=tr('Rail contacts can be stepped through without physical movement timing.','Les contacts des rails sont simulés sans chronométrage du déplacement physique.');
  search.placeholder=tr('Search this section…','Chercher dans cette section…');search.setAttribute('aria-label',search.placeholder);
  for(const [key,pair] of Object.entries(sections))$('help-'+key).textContent=tr(...pair);
  if(!coach.hidden)practice();
 }
 function open(target){
  if(dialog.open)return;
  owner=target.closest('dialog[open]');
  if(target.id==='finder-search')target=$('finder-results').querySelector('.highlighted')??target;
  component=host?.component(target);
  const area=$('help-context');
  area.replaceChildren();command=null;
  if(component){
    preferred=vectors.find(v=>v[0].includes(component.type))?.[1]??'other';
  }else{
    const {topic,id,name,key}=context(target,view(),hint);
    preferred=topic;command=id;
    if(name)area.append(node('span',name));
    if(key)area.append(node('kbd',key));
  }
  translate();browse(component?'symbols':'topics');dialog.showModal();search.focus();
 }
 for(const id of Object.keys(sections))$('help-'+id).onclick=()=>browse(id);
 search.oninput=render;
 $('help-language').onchange=()=>{
  preference=$('help-language').value;
  try{window.localStorage.setItem(storage,preference);}catch{/* session language */}
  translate();render();
 };
 $('coach-index').onclick=()=>open(coach);
 $('coach-next').onclick=()=>{
  if(!inspect||finished){if(step===2)end();else{step++;practice();}return;}
  const state=inspect();
  if(!state)return feedback('retry',tr('Return to the exercise tab.','Reviens dans l’onglet de l’exercice.'));
  if(!topic[step+3][3](state))return feedback('retry',tr('Not yet. Check the selection and playback cursor.','Pas encore. Vérifie la sélection et le curseur de lecture.'));
  if(step===2){
    finished=true;
    $('coach-next').textContent=tr('Finish','Terminer');
    feedback('pass',tr('Exercise complete.','Exercice réussi.'));
  }else{
    step++;practice();
    feedback('pass',tr('Step verified.','Étape validée.'));
  }
 };
 $('coach-back').onclick=()=>{step--;practice();};
 $('coach-close').onclick=end;
 $('close-help').onclick=()=>dialog.close();
 document.addEventListener('close',event=>{if(event.target.contains(coach))end();},true);
 window.addEventListener('keydown',event=>{
  if(event.key==='F1'){event.preventDefault();open(event.target);}
  else if(event.key==='Escape'&&!coach.hidden&&!document.querySelector('dialog[open]')){event.preventDefault();event.stopPropagation();end();}
 },true);
 return open;
}
