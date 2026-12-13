import {translate} from './language.js';
import {manualLanguages,manualText} from './manual-languages.js';
import {functions,names} from './manual-context.js';
import {icon} from './interface-icons.js';
/** @fileoverview Local component palette, search vocabulary and native brush slots. */
import {schematicSymbol} from '/src/visual/SchematicSymbols.js';
import {blockReference,referencePrefix} from '/src/visual/BlockReference.js';
import {matchesBuildCategory,buildPlacementRestriction} from '/src/visual/BuildIcons.js';

const terms={
 399:'small button petit bouton impulsion pulse',405:'switch interrupteur activation toggle levier',
 406:'one shot pulse monostable impulsion unique',407:'delay délai temporisation timer horloge clk',
 408:'and gate porte et conjonction',409:'or gate porte ou disjonction',410:'not gate porte non inverseur inverter',
 412:'trigger pressure plate plaque pression détecteur',479:'terminal écran afficheur texte display',
 666:'button bouton pulse impulsion',667:'flip flop bascule mémoire latch',668:'wireless radio sans fil',
 672:'rail speed vitesse',979:'random aléatoire hasard',993:'switch interrupteur activation'
};
const descriptions={
 399:'Small button. Sends a short pulse. Example: button → AND.',
 405:'Switch. Holds the selected ON or OFF state. Example: switch → delay → light.',
 406:'One-shot timer. Delays a pulse without repeating it in the same chain. Example: button → one-shot → OR.',
 407:'Delay timer. Forwards the latest input after 14 ticks. Example: switch → delay → NOT.',
 408:'AND gate. All inputs must be ON. Example: two switches → AND → light.',
 409:'OR gate. Any active input turns the output ON. Example: two buttons → OR → delay.',
 410:'Inverter. Reverses the input state. Example: switch → NOT → light.',
 412:'Step trigger. Responds to a character on the plate in game. Example: plate → delay → door.',
 413:'Area controller. Monitors an area in game. Example: controller → area trigger.',
 479:'Display. Receives text when triggered. Example: activation module beside a source display → destination display.',
 662:'Rail. The orientation determines travel direction. Example: rail contact → OR → delay.',
 666:'Push button. Resets after 14 ticks. Example: button → flip-flop → light.',
 667:'Flip-flop. Toggles on each ON event. Example: button → flip-flop → door.',
 668:'Wireless module. Relays a signal between paired modules in game. Example: switch → transmitter, receiver → light.',
 670:'Remote. Controls a configured destination in game. Example: remote → activation module.',
 672:'Speed controller. Sets the speed on linked rails. Example: speed controller → rail.',
 979:'Randomizer. Produces a random state when triggered. Example: button → randomizer → light.',
 980:'Sensor. Reads configured telemetry in game. Example: sensor → activation module.',
 993:'Small switch. Holds an activation state. Example: switch → OR → light.',
 1286:'Logic beam. Transfers activation in game. Example: switch → logic beam.'
};
// Keep game names intact. The manual supplies the translated function and symbol name.
const examples={
 399:'button and',405:'activation delay lamp',406:'button non-repeating-delay or',407:'activation delay not',
 408:'activation and lamp',409:'button or delay',410:'activation not lamp',412:'step delay door',
 413:'area-controller area',479:'activation display',662:'rail or delay',666:'button flip-flop lamp',
 667:'button flip-flop door',668:'activation wireless lamp',670:'remote activation',672:'rail-speed rail',
 979:'button random lamp',980:'sensor activation',993:'activation or lamp',1286:'activation logic-beam'
};
function guidance(entry){
 if(descriptions[entry.id])return descriptions[entry.id];
 if(entry.door)return 'Door. Opens or closes on activation. Example: switch → door.';
 if(entry.lightSource)return 'Light. Follows the activation state. Example: switch → light.';
 if(matchesBuildCategory(entry,'logic'))return 'Logic component. Check its native input and output rules in game.';
 if(matchesBuildCategory(entry,'outputs'))return 'Output component. Check its native activation rules in game.';
 return 'Construction block. No logic connection assumed.';
}
const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const storage='sml.palette.v1';
export function createPalette(win,host){
 const doc=win.document,$=id=>doc.getElementById(id);
 const tr=key=>translate(doc,key);
 function symbolName(kind){
   const index=manualLanguages.indexOf(doc.documentElement.lang);
   return manualText['symbol.'+kind]?.[index]??names[kind];
 }
 function describe(entry,kind){
   if(doc.documentElement.lang==='en'||!functions[kind])return tr(guidance(entry));
   const [english,french]=functions[kind];
   const explanation=entry.id===399?tr('Small button. Sends a short pulse.'):manualText[english][manualLanguages.indexOf(doc.documentElement.lang)]??french;
   const example=examples[entry.id];
   return symbolName(kind)+' · '+explanation+(example?' '+tr('Example')+' · '+example.split(' ').map(symbolName).join(' → '):'');
 }
 const filter=$('palette-filter'),layout=$('palette-layout'),panel=$('component-palette');
 let prefs={};
 try{prefs=JSON.parse(win.localStorage.getItem(storage))||{};}catch{/* Session only. */}
 const ids=list=>Array.isArray(list)?list.filter(Number.isInteger):[];
 const stars=new Set(ids(prefs.stars));
 let recent=ids(prefs.recent).slice(0,12);
 const slots=Array.from({length:9},(_,i)=>Number.isInteger(prefs.slots?.[i])?prefs.slots[i]:null);
 if(['grid','compact'].includes(prefs.layout))layout.value=prefs.layout;
 function save(){
   try{win.localStorage.setItem(storage,JSON.stringify({layout:layout.value,stars:[...stars],recent,slots}));}
   catch{host.status(tr('Palette settings kept for this session only.'));}
 }
 layout.onchange=()=>{save();host.refresh();};
 filter.onchange=host.refresh;
 const dialog=$('component-dialog');
 dialog.onclose=()=>{
   // The catalogue can replace the opener while the modal owns focus.
   if(doc.activeElement===doc.body||dialog.contains(doc.activeElement)){
     ($('info-'+dialog.dataset.helpType)??$('palette-search')).focus({preventScroll:true});
   }
 };
 $('component-close').onclick=()=>$('component-dialog').close();
 function assign(i,id){
   slots[i]=id;save();host.refresh();
   host.status(tr('Slot')+' '+(i+1)+(id===null?' '+tr('cleared'):' · #'+id));
 }
 function details(entry,tip,restriction){
   $('component-dialog').dataset.helpType=String(entry.id);
   $('component-heading').textContent=entry.name+' · #'+entry.id;
   $('component-details').textContent=tip;
   for(let i=0;i<9;i++){
     const slot=$('slot-'+(i+1));
     slot.disabled=!!restriction;
     slot.textContent=String(i+1);
     slot.dataset.tooltip=slots[i]===null?tr('Assign to slot')+' '+(i+1):tr('Slot')+' '+(i+1)+' · #'+slots[i];
     slot.setAttribute('aria-pressed',String(slots[i]===entry.id));
     slot.onclick=()=>{assign(i,slots[i]===entry.id?null:entry.id);$('component-dialog').close();};
   }
   $('component-dialog').showModal();
 }
 const search=$('palette-search'),criteria=$('palette-criteria');
 let words=[],matches=new Map();
 function chip(label,key,value,remove){
   const b=doc.createElement('button');
   b.dataset[key]=value;
   b.setAttribute('aria-label',tr('Remove')+' '+label);
   b.append(label,icon(doc,'close'));b.onclick=remove;
   criteria.append(b);
 }
 function prepare(query,blocks,category='all'){
   panel.dataset.layout=layout.value;
   const used=new Set(blocks.map(b=>b.type));
   const raw=query.trim().split(/\s+/).filter(word=>fold(word).length);
   words=raw.map(fold);matches=new Map();
   criteria.replaceChildren();
   if(query||filter.value!=='any'){
     if(category!=='all')chip(tr(category==='logic'?'Logic':'Outputs'),'removeCategory','',()=>doc.querySelector('[data-category=all]').click());
     if(filter.value!=='any')chip(filter.selectedOptions[0].textContent,'removeFilter','',()=>{filter.value='any';host.refresh();});
     raw.forEach((word,index)=>chip(word,'removeWord',index,()=>{
       search.value=raw.filter((_,i)=>i!==index).join(' ');
       search.dispatchEvent(new win.Event('input'));search.focus();
     }));
   }
   const refs=new Map();
   if(query)for(const block of blocks){
     const ref=blockReference(block),lower=fold(ref);
     if(words.some(w=>lower.includes(w))){
       if(!refs.has(block.type))refs.set(block.type,[]);
       refs.get(block.type).push(ref);
     }
   }
   return entry=>{
     const id=entry.id;
     if(filter.value==='stars'&&!stars.has(id))return false;
     if(filter.value==='recent'&&!recent.includes(id))return false;
     if(filter.value==='used'&&!used.has(id))return false;
     if(filter.value==='available'&&buildPlacementRestriction(entry))return false;
     if(!query)return true;
     const labels=[entry.name,'#'+id,entry.typeName,entry.category,referencePrefix(id),terms[id],symbolName(schematicSymbol(id).kind)];
     const reference=refs.get(id)??[];
     const text=fold(labels.concat(reference).join(' '));
     const found=words.every(word=>{
       if(word.startsWith('#'))return word==='#'+id;
       if(['logic','logique','logik','logica','логика','論理'].includes(word))return matchesBuildCategory(entry,'logic');
       if(['output','outputs','sortie','sorties','ausgange','salidas','выходы','出力'].includes(word))return matchesBuildCategory(entry,'outputs');
       return text.includes(word);
     });
     if(found&&reference.length){
       const best=reference.find(ref=>words.includes(fold(ref)));
       matches.set(id,best??reference[0]);
     }
     return found;
   };
 }
 function highlight(node,text){
   const lower=fold(text);
   let pos=0;
   while(pos<text.length){
     let start=text.length,end=start;
     for(const word of words){
       const at=lower.indexOf(word,pos);
       if(at>=0&&at<start){start=at;end=at+word.length;}
     }
     node.append(text.slice(pos,start));
     if(start===text.length)break;
     const mark=doc.createElement('mark');mark.textContent=text.slice(start,end);node.append(mark);
     pos=end;
   }
 }
 function row(entry,button,restriction,schematic,blockIcon){
   const {id,name}=entry,wrap=doc.createElement('div'),label=doc.createElement('span'),code=doc.createElement('small');
   wrap.className='palette-item';wrap.dataset.helpType=String(id);label.className='palette-name';
   const symbol=schematicSymbol(id);
   if(schematic&&symbol.kind!=='component'){
     const glyph=doc.createElementNS('http://www.w3.org/2000/svg','svg');
     glyph.setAttribute('viewBox','0 0 76 42');glyph.setAttribute('aria-hidden','true');
     glyph.innerHTML=symbol.markup;button.append(glyph);
   }else button.append(blockIcon());
   highlight(label,name);
   const assigned=slots.flatMap((v,i)=>v===id?[i+1]:[]);
   highlight(code,'#'+id+(matches.has(id)?' · '+matches.get(id):'')+(assigned.length?' · '+tr('Slot')+' '+assigned.join(', '):''));
   button.append(label,code);
   const tip=[describe(entry,symbol.kind),restriction&&tr(restriction)].filter(Boolean).join('\n');
   button.dataset.tooltip=name+' #'+id+'\n'+tip;
   const star=doc.createElement('button'),info=doc.createElement('button');
   star.id='fav-'+id;star.append(icon(doc,'star'));star.setAttribute('aria-pressed',String(stars.has(id)));
   star.setAttribute('aria-label',tr('Favourite')+' '+name);
   star.onclick=()=>{if(stars.has(id))stars.delete(id);else stars.add(id);save();host.refresh();$(star.id)?.focus({preventScroll:true});};
   info.id='info-'+id;info.append(icon(doc,'more'));info.setAttribute('aria-label',tr('Details and slots for')+' '+name);
   info.onclick=()=>details(entry,tip,restriction);
   wrap.oncontextmenu=e=>{e.preventDefault();info.click();};
   wrap.append(button,star,info);
   return wrap;
 }
 function pick(id){
   recent=[id,...recent.filter(v=>v!==id)].slice(0,12);save();
   if(filter.value==='recent')host.refresh();
 }
 function shortcut(event,held){
   const digit=event.code?.match(/^(?:Digit|Numpad)([1-9])$/)?.[1]??event.key;
   if(!/^[1-9]$/.test(digit))return false;
   event.preventDefault();
   const i=Number(digit)-1;
   if(event.shiftKey)assign(i,held);
   else if(slots[i]===null)host.status(tr('Slot')+' '+digit+' '+tr('is empty. Shift +')+' '+digit+' '+tr('assigns the held block.'));
   else host.choose(slots[i]);
   return true;
 }
 return {row,pick,shortcut,prepare,used:()=>filter.value==='used'||!!search.value.trim(),
   order:(a,b)=>filter.value==='recent'?recent.indexOf(a.id)-recent.indexOf(b.id):0};
}
