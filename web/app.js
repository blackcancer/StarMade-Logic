import {fileImport} from './file-import.js';
import {keepBlockFocus,keyboardDelta,previewKeyboardWire} from './keyboard-edit.js';
import {workspaceKey} from './keyboard-navigation.js';
import {technical,translate,installLanguage,localize,liveLabel} from './language.js';
import {placementMap} from './placement.js';
import {extractSelection} from '/src/commands/CircuitEdits.js';
import {icon,installIcons} from './interface-icons.js';
import {layerWindow} from './layer-window.js';
import {networkView} from './network.js';
import {linkSheets} from './link-atlas.js';
import {installPlans} from './plan.js';
/**
 * @fileoverview
 * Browser authoring shell: smooth 2D symbols, inspector, commands, project I/O
 * and construction exports. The bounded simulation worker consumes the same
 * immutable authoring document. Native 3D uses a lazily loaded StarMade-3D scene backed by local game assets.
 *
 * @module workbench
 * @author InitSysRev
 * @version 0.1.0-alpha.7
 */
'use strict';
import {fieldReview} from './field-review.js';
import {selectionInspector} from '/web/selection-inspector.js';
import {installGuides} from '/web/guides.js';
import {installDrawing} from '/web/drawing.js';
import {installProblems} from '/web/problems.js';
import {installAnnotations} from '/web/annotations.js';
import {installGroups} from '/web/circuit-groups.js';
import {nextFreeCell,inlineTypes,insertOnCable} from '/src/commands/CircuitEdits.js';
import {previewMove} from './adaptive-move.js';
import {arrangeSymbols,snapDrag} from '/src/commands/DiagramLayout.js';
import {schematicSymbol,schematicContacts,schematicBodyContacts} from '/src/visual/SchematicSymbols.js';
import {schematicWireColour} from '/src/visual/SchematicAppearance.js';
import { createNativeViewController } from '/web/native-controller.js';
import {selectionRelations} from '/src/interaction/SelectionRelations.js';
import {installDisplayWorkspace} from '/web/display-workspace.js';
import {createTerminalEditor} from '/web/terminal-editor.js';
import {installVision} from './vision.js';
import {installShortcuts} from './shortcuts.js';
import {installWorkbenchCommands} from '/web/workbench-commands.js';
import {scenarioPanel} from '/web/scenario-panel.js';
import {createSignalLab} from '/web/signal-lab.js';
import {createPalette} from '/web/palette.js';
import {projectLibrary} from '/web/projects.js';
import {createNavigation} from '/web/navigation.js';
import {installRibbon} from '/web/command-ribbon.js';
import {createWorkspaceLayout} from '/web/workspace-layout.js';
import { createSimulationUI } from '/web/simulation-ui.js';
import { simulationDemo } from '/src/simulation/SimulationExample.js';
import { defaultRailClock } from '/src/projects/DefaultRailClock.js';
import { LogicDocument, CommandHistory, SmtplAdapter, writeProject,
  exportBlocksCsv, exportConnectionsCsv, exportSchematicSvg,moveBlocks,transformBlocks,moveSymbols,insertTemplate,duplicateBlocks,removeBlocks,resizeVolume,connectedBlocks,inspectPlacement,exportConstructionDossier } from '/src/index.js';

import { createBlockIcon, resolveBlockVisual, visualCatalogue } from '/src/visual/BlockVisualRegistry.js';
import { timelinePage, layerCell, physicalLayers, exportLayerSvg, exportTimelineSvg } from '/src/visual/AnalysisViews.js';
import {createBuildIcon,buildPlacementRestriction,matchesBuildCategory} from '/src/visual/BuildIcons.js';
import {blockReference} from '/src/visual/BlockReference.js';
import {constructionToolSettings} from '/src/interaction/ConstructionTool.js';
import { NODE_WIDTH, NODE_HEIGHT } from '/src/export/ConstructionPlan.js';
const tr=key=>translate(document,key);

const $ = id => document.getElementById(id);
installIcons(document);
const workspaceLayout=createWorkspaceLayout(window);
const commandDispatcher=installWorkbenchCommands(document);
let history = new CommandHistory(defaultRailClock());
let activeProject=0;
const projects=[{history}];
// Keep only the active document indexed, including after undo and import.
let indexed;
function documentIndex(){
  if(indexed?.document!==history.document){
    const blocks=history.document.readOnly().blocks;
    indexed={document:history.document,floors:Map.groupBy(blocks,b=>b.position.y),layers:physicalLayers(history.document),edges:history.document.getEdges(),byId:new Map(blocks.map(b=>[b.id,b]))};
  }
  return indexed;
}
let selection = history.document.readOnly().blocks[0].id;
let selectedIds = new Set([selection]);
let editTool='select',wireSource=null,nativeExpanded=false;
let brushSettings={type:405,orientation:0,layer:0};
let nativeCatalogue=new Map(),nativeIconSheets=new Map(),layerAppearance;
const fallbackNames=new Map(visualCatalogue().map(entry=>[entry.type,entry.name]));
const blockName=type=>nativeCatalogue.get(type)?.name??fallbackNames.get(type)??'Unknown block';
let libraryMode='placed',paletteCategory='logic',paletteLimit=60;
const browserDecoder=globalThis.SML_BROWSER_DECODER?new SmtplAdapter(globalThis.SML_BROWSER_DECODER):null;
let decoderReady = Boolean(browserDecoder);
const importFile=fileImport(document,readNative,status,()=>editSequence);
let editSequence = 0;
let drag = null,waypointEdge=null;
let simulationUI = null;
let currentView = 'schematic';
let timelineView=null,liveLayer=null,readableLanes=true;
const routingSessions=new WeakMap();
let routingId=0;
function routingSession(){
  if(!routingSessions.has(history))routingSessions.set(history,{id:++routingId});
  return routingSessions.get(history);
}
const layerPanel=layerWindow($('diagram'),highlight);
const networkPanel=networkView($('diagram'),()=>{highlight();simulationUI.refresh();},(id,direction)=>{
  navigation.remember();$('link-direction').value=direction;select(id);
});
const sheets=linkSheets(()=>{zoom=1;renderDiagram();simulationUI.refresh();});
for(const button of [$('link-map'),$('link-detail')])button.onclick=()=>{
 const enabled=button.getAttribute('aria-pressed')!=='true';
 for(const item of [$('link-map'),$('link-detail')])item.setAttribute('aria-pressed',String(item===button&&enabled));
 zoom=1;renderDiagram();simulationUI.refresh();updateSelectionTools();
};
let idleRouter=null,schematicWorker=null,schematicSequence=0,schematicCache=null;
let inspectorTab = 'runtime';
let selectedLayer = 0;
let zoom = 1;
const viewports=new Map();
let restorePosition=null,focusPending=false;
let pan = null;
const scenarios=scenarioPanel(document,{document:()=>history.document,download});
const instruments=createSignalLab(document,{
  selection:()=>selectedIds,
  redraw:()=>{timelineView=null;renderDiagram();},
  seek:(step,id)=>{select(id);simulationUI.seek(step);}
});
const palette=createPalette(window,{refresh:renderPalette,status,choose:id=>safely(()=>chooseBrush(id))});
let clipboard;
const part=name=>extractSelection(history.document,[...selectedIds],name);
const exportedTemplates=new WeakMap();
let localState='';
function projectState(){
  $('dirty').textContent=history.dirty?tr('Modified since opening'):'';
  $('local-state').textContent=tr(localState);
  const last=exportedTemplates.get(history),stale=!!last&&last.deref()!==history.document;
  $('template-state').classList.toggle('stale',stale);
  $('template-state').textContent=last?tr(stale?'SMTPL outdated':'SMTPL generated'):'';
}
const library=projectLibrary(window,{local:key=>{localState=key;projectState();},part,hasSelection:()=>selectedIds.size>0,insert:previewPart,current:()=>history.document,open:replaceDocument,status,tab:openTab,
  clock:defaultRailClock,demo:example,focus:id=>{select(id);focusSelection();}});
function viewOptions(){
  return {native:nativeView.location(),adjacent:$('layer-adjacent').checked,follow:$('signal-follow').getAttribute('aria-pressed')};
}
function restoreOptions({native,adjacent=false,follow='true'}={}){
  $('layer-adjacent').checked=adjacent;liveLayer=null;
  $('signal-follow').setAttribute('aria-pressed',follow);
  nativeView.restore(native);
}
const navigation=createNavigation(document,{
  view:()=>currentView,selected:()=>selectedIds,select:selectMany,
  capture:()=>({...viewOptions(),view:currentView,primary:selection,ids:[...selectedIds],layer:selectedLayer,zoom,left:$('diagram').scrollLeft,top:$('diagram').scrollTop}),
  restore:place=>{
    const ids=place.ids.filter(id=>documentIndex().byId.has(id));
    selectedIds=new Set(ids);selection=selectedIds.has(place.primary)?place.primary:ids[0]??null;selectedLayer=place.layer;
    restoreOptions(place);
    document.querySelector('[data-view="'+place.view+'"]').click();
    zoom=place.zoom;restorePosition=place;
    refreshSelection();nativeView.select(selection,[...selectedIds]);
    if(place.view==='native')restorePosition=null;
    else if(!$('diagram').hasAttribute('aria-busy'))finishDiagram(null);
  },
  locate:id=>{select(id);focusSelection();}
});
const nativeView=createNativeViewController({getDocument:()=>history.document,getSnapshot:()=>simulationUI?.getSnapshot()??null,getSelection:()=>selection,getSelectionIds:()=>[...selectedIds],onSelect:(id,options)=>id?select(id,options):selectMany([]),onAction:action=>safely(()=>nativeAction(action)),onInspectPlacement:point=>inspectPlacement(history.document,point),onHover:text=>{$('tool-hint').textContent=technical(document,{message:text});},onCatalogue:onNativeCatalogue});
const annotationMenu=installAnnotations({document:()=>history.document,tr,paperPoint,safely,
  edit(label,change){
    if(networkPanel.active)networkPanel.keepViewport(()=>edit(label,change));
    else edit(label,change);
  }
});
const circuitGroups=installGroups({
  status,
  document:()=>history.document,selected:()=>[...selectedIds],edit,
  placed:()=>showLibrary('placed'),
  focus:ids=>{
    if(currentView!=='schematic')document.querySelector('[data-view=schematic]').click();
    selectMany(ids);focusSelection();
  },
  save:content=>safely(()=>download(content,'subcircuit.smlogic.json','application/json'))
});
const rejectedCells=new WeakMap();
const diagnosed=new WeakMap();
const stepProblem=installProblems({
  context:()=>({catalogue:nativeCatalogue,cycle:simulationUI.getTimelineSnapshot()?.cycle,collision:rejectedCells.get(history)}),
  document:()=>history.document,status,
  routes:()=>$('diagram').querySelector('[data-routing-detail="full"]'),
  locate:row=>{
    diagnosed.set(history,row.code);
    navigation.remember();
    const view=documentIndex().edges.length>300?'layer':'schematic';
    if(currentView!==view)document.querySelector('[data-view='+view+']').click();
    select(row.ids[0]);
    if(row.ids.length>1)selectMany(row.ids);
    if(row.source==='Display')$('terminal-tab').click();
    focusSelection();
  },
  save:text=>download(text,'problems.json','application/json')
});
const updateFields=fieldReview(document,(label,apply)=>safely(()=>edit(label,apply)));
const updateBatch=selectionInspector({name:blockName,catalogue:()=>nativeCatalogue,edit});
const displayRelations=installDisplayWorkspace({
  render:nativeView.displayProof,
  locate:(key,source)=>{
    navigation.remember();select(key);
    inspectorTab=source?'terminal':'runtime';updateInspectorTab();focusSelection();
  },
  document:()=>history.document,selected:()=>selection,snapshot:()=>simulationUI.getSnapshot(),edit,refresh:renderInspector});
const terminalFields=[$('properties').elements.namedItem('initial'),$('sim-text-input')];
const terminalEditors=terminalFields.map(textarea=>createTerminalEditor(textarea,{getVariables:()=>Object.keys(simulationUI?.getSnapshot()?.displayVariables??{}),label:'Display syntax'}));

/** @returns {LogicDocument} Optional Display authoring example. */
function example() { return simulationDemo(); }

/**
 * @param {string} message Status explanation.
 * @param {boolean} [error=false] Whether to show an error style.
 * @returns {void}
 */
function status(message,error = false) { $('message').textContent = message; $('message').classList.toggle('error',error); }

/**
 * @param {()=>unknown|Promise<unknown>} operation UI operation.
 * @returns {Promise<void>} Resolves after handling recoverable UI errors.
 */
async function safely(operation) {
  try { await operation(); } catch (error) { if (error.name !== 'AbortError') { if(error.details?.collision)rejectedCells.set(history,error.details.collision);console.error(error); status(`${error.code ?? 'E_UI'}: ${technical(document,error)}`,true); } }
}

/**
 * @param {string} label History label.
 * @param {(document:LogicDocument)=>LogicDocument} change Whole atomic edit.
 * @returns {void}
 */
function edit(label,change) {
  history.execute(label,change); editSequence++;
  reconcileSelection();
  render(); status(tr(label));
}

/** @returns {void} Refresh all synchronized authoring views. */
function render() {
  rejectedCells.delete(history);
  cancelWaypoint();closeNativeMenu();
  reconcileSelection();
  simulationUI?.invalidate();
  $('project-name').textContent = history.document.name;
  projects[activeProject].history=history;renderProjectTabs();
  library.track(history);if(palette.used())renderPalette();
  projectState();
  $('block-count').textContent = `${history.document.blockCount}`;
  $('undo').disabled = !history.canUndo; $('redo').disabled = !history.canRedo;
  $('remove').disabled = selectedIds.size === 0;updateSelectionTools();
  $('save-template').disabled = !decoderReady; $('open-template').disabled = !decoderReady;
  circuitGroups.render();renderList(); renderInspector(); renderEdges();
  renderDiagram();
  highlight();
  simulationUI?.refresh();
  const diagnostics = history.document.diagnostics();
  $('activity-count').textContent = diagnostics.length ? `${diagnostics.length} ${tr('findings')}` : '';
  $('diagnostics').replaceChildren();
  for (const finding of diagnostics.slice(0,100)) {
    const line = document.createElement('p'); line.textContent = `${finding.code}: ${technical(document,finding)}`; $('diagnostics').append(line);
  }
  if (diagnostics.length > 100) {
    const line = document.createElement('p'); line.textContent = `${diagnostics.length - 100} ${tr('additional findings. All records remain preserved.')}`; $('diagnostics').append(line);
  }
  if (diagnostics.length === 0) {
    const line = document.createElement('p'); line.className = 'clean'; line.textContent = tr('No structural warnings. This is not a native behavior or block-compatibility validation.'); $('diagnostics').append(line);
  }
}

/** @returns {void} Render a searchable, explicitly bounded block list. */
let placedMatches=[],placedPage=0,placedStart=-1;
const placedScroll=$('placed-scroll');
placedScroll.onscroll=()=>{if(placedMatches.length>60)renderPlacedWindow();};
$('placed-prev').onclick=()=>placedBatch(placedPage-500);
$('placed-next').onclick=()=>placedBatch(placedPage+500);
function renderList() {
  const query = $('search').value.toLowerCase();
  const blocks = history.document.readOnly().blocks.filter(block => `${block.id} ${blockReference(block)} ${block.label} ${blockName(block.type)} ${block.type} ${block.position.x},${block.position.y},${block.position.z}`.toLowerCase().includes(query));
  placedMatches=blocks;
  placedBatch(0);
}
function placedBatch(offset){
  placedPage=offset;
  placedStart=-1;
  placedScroll.scrollTop=0;
  placedScroll.classList.toggle('windowed',placedMatches.length>60);
  const total=placedMatches.length,end=Math.min(total,offset+500);
  $('placed-pages').hidden=total<=500;
  $('placed-prev').disabled=!offset;$('placed-next').disabled=end===total;
  $('placed-range').textContent=(offset+1)+'–'+end+' / '+total;
  liveLabel($('list-info'),()=>{
    $('list-info').textContent=total>500?(offset?$('placed-range').textContent:tr('First 500 of')+' '+total)+' '+tr('matches.'):total+' '+tr('matching blocks.');
  });
  renderPlacedWindow();
}
function renderPlacedWindow(){
  const length=Math.min(500,placedMatches.length-placedPage);
  const start=Math.min(Math.max(0,length-60),Math.max(0,Math.floor(placedScroll.scrollTop/64)-12));
  if(placedStart===start)return;
  placedStart=start;
  const end=Math.min(start+60,length);
  const states=new Map((simulationUI?.getSnapshot()?.states??[]).map(state=>[state.blockId,state]));
  $('block-list').style.paddingBlock=start*64+'px '+(length-end)*64+'px';
  $('block-list').replaceChildren();
  for (const block of placedMatches.slice(placedPage+start,placedPage+end)) {
    const button = document.createElement('button'); button.setAttribute('role','option'); button.dataset.blockId = block.id;
    button.setAttribute('aria-selected',String(selectedIds.has(block.id)));button.dataset.primary=String(block.id===selection);
    const label = document.createElement('span'); label.textContent = blockReference(block);
    const detail = document.createElement('small'); detail.textContent = `${blockName(block.type)} #${block.type}`;
    button.title = `${blockReference(block)} · ${blockName(block.type)} #${block.type}${block.label&&block.label!==block.id?' · '+block.label:''}`;
    const words = document.createElement('span'); words.className='block-words'; words.append(label,detail);
    const state = states.get(block.id);
    button.dataset.active=String(state?.active??block.active);button.append(gameIcon(block,40),words); button.addEventListener('click',event => select(block.id,{toggle:event.ctrlKey||event.metaKey||event.shiftKey})); $('block-list').append(button);
  }
}

/**
 * @param {string} id Stable selected block identity.
 * @returns {void}
 */
function select(id,{toggle=false}={}) {
  history.document.block(id);
  if(toggle){if(selectedIds.has(id))selectedIds.delete(id);else selectedIds.add(id);}else selectedIds=new Set([id]);
  selection=selectedIds.has(id)?id:([...selectedIds].at(-1)??null);
  if(currentView==='layer'&&selection){selectedLayer=history.document.block(selection).position.y;renderDiagram();}
  nativeView.select(selection,[...selectedIds]);refreshSelection();simulationUI?.refresh();
}

/** @returns {void} Highlight selection without rebuilding the active SVG drag target. */
function refreshSelection(keepNetwork=false){
  if(layerPanel.active&&selection)layerPanel.zoom(zoom,selection);
  if(networkPanel.active){
    // Retain the SVG and its screen transform during a port drag.
    if(!wireSource&&!keepNetwork){zoom=1;renderDiagram();}
  }
  else sheets.follow(selection);
  renderInspector();
  for(const button of $('block-list').children){
    button.setAttribute('aria-selected',String(selectedIds.has(button.dataset.blockId)));
    button.dataset.primary=String(button.dataset.blockId===selection);
  }
  renderEdges();highlight();updateSelectionTools();
}
function highlight() {
  decorateVision();navigation.refresh();
  const roles=selectionRelations(documentIndex().edges,[...selectedIds]);
  for(const node of $('diagram').querySelectorAll('[data-block-id]')){const role=roles.get(node.dataset.blockId);if(role)node.dataset.selectionRole=role;else delete node.dataset.selectionRole;}
  for (const node of $('diagram').querySelectorAll('[data-block-id]')){node.classList.toggle('current',node.dataset.blockId === selection);node.classList.toggle('multi-selected',selectedIds.has(node.dataset.blockId));node.classList.toggle('wire-source',node.dataset.blockId===wireSource);}
}

/** @returns {void} Fill the inspector from the single authoring document. */
function renderInspector() {
  const terminal=selection!==null&&history.document.block(selection).type===479;
  $('terminal-tab').hidden=!terminal;if(inspectorTab==='terminal'&&!terminal)inspectorTab='runtime';updateInspectorTab();
  if(currentView==='layer'&&selection)selectedLayer=history.document.block(selection).position.y;
  updateEditingContext();
  $('inspector-reference').disabled=selection===null;
  $('inspector-reference').value='';
  $('properties').classList.toggle('hidden',selection === null); $('no-selection').classList.toggle('hidden',selection !== null);
  if (selection === null) { for(const editor of terminalEditors)editor.setEnabled(false);$('visual-identity').replaceChildren();  return; }
  const block = history.document.block(selection); const fields = $('properties').elements;
  $('inspector-reference').value=blockReference(block);
  fields.namedItem('orientation').value=block.orientation;
  for(const axis of ['x','y','z'])fields.namedItem(axis).value=block.position[axis];
  const initial = history.document.initialText(selection);
  fields.namedItem('hasText').checked = initial !== null;
  fields.namedItem('initial').value = initial ?? '';
  $('text-properties').open = initial !== null || block.type === 479;
  for(const editor of terminalEditors)editor.setEnabled(terminal);
  updateInspectorTab(); updateVisuals(simulationUI?.getSnapshot());
}

function renderTargets(offset=0){
  const search=$('target-query').value.trim().toLowerCase();
  const matches=history.document.readOnly().blocks.filter(b=>
    !search||[blockReference(b),blockName(b.type),'#'+b.type,b.id].join(' ').toLowerCase().includes(search));
  $('target').replaceChildren();
  for(const block of matches.slice(offset,offset+500)){
    const option=document.createElement('option');option.value=block.id;option.textContent=blockReference(block);$('target').append(option);
  }
  $('connect').disabled=!matches.length;
  $('target-pages').hidden=matches.length<=500;
  $('target-range').textContent=(offset+1)+'–'+Math.min(offset+500,matches.length)+' / '+matches.length;
  $('target-prev').disabled=!offset;$('target-next').disabled=offset+500>=matches.length;
  $('target-prev').onclick=()=>renderTargets(offset-500);
  $('target-next').onclick=()=>renderTargets(offset+500);
}
$('target-query').oninput=()=>renderTargets();

/** @returns {void} Show outgoing controls first, with incoming links explicitly collapsed. */
function renderEdges() {
  $('target-query').value='';
  $('target').replaceChildren(); $('edge-list').replaceChildren();
  $('connect').disabled = selection === null;
  if(selection===null)return;
  renderTargets();
  const edges=documentIndex().edges;
  const outgoing=edges.filter(edge=>edge.controllerId===selection);
  const incoming=edges.filter(edge=>edge.targetId===selection);
  if(!outgoing.length){const empty=document.createElement('p');empty.className='muted';localize(empty,'No outgoing connections.');$('edge-list').append(empty);}
  for(const [direction,links] of [['outgoing',outgoing],['incoming',incoming]]){
    if(!links.length)continue;
    const section=document.createElement(direction==='incoming'?'details':'section');section.dataset.connectionDirection=direction;
    const heading=document.createElement(direction==='incoming'?'summary':'h3');localize(heading,direction==='incoming'?'Controlled by':'Controls',' · '+links.length);section.append(heading);
    function page(offset){
      section.replaceChildren(heading);
      if(links.length>200){
        const note=document.createElement('div');note.className='link-pages';
        const prev=document.createElement('button'),next=document.createElement('button');
        prev.dataset.prev='';prev.append(icon(document,'left'));prev.disabled=!offset;
        next.dataset.next='';next.append(icon(document,'right'));next.disabled=offset+200>=links.length;
        prev.onclick=()=>page(offset-200);next.onclick=()=>page(offset+200);
        const range=document.createTextNode('');
        note.append(prev,range,next);section.append(note);
        liveLabel(note,()=>{
          prev.setAttribute('aria-label',tr('Previous links'));
          next.setAttribute('aria-label',tr('Next links'));
          range.data=(offset?(offset+1)+'–'+Math.min(offset+200,links.length):tr('First 200'))+' '+tr('of')+' '+links.length;
        });
      }
      for(const edge of links.slice(offset,offset+200)){
        const row=document.createElement('div');row.className='connection-row';
        const reference=`${edge.controllerId?blockReference(history.document.block(edge.controllerId)):'EXTERNAL'} → ${edge.targetId?blockReference(history.document.block(edge.targetId)):'EXTERNAL'}`;
        const remove=document.createElement('button');remove.append(icon(document,'close'));liveLabel(remove,()=>{
          remove.title=tr('Disconnect')+' '+reference;remove.setAttribute('aria-label',remove.title);
        });
        remove.addEventListener('click',()=>safely(()=>edit('Disconnect blocks',value=>value.disconnect(edge.id))));
        const peer=direction==='incoming'?edge.controllerId:edge.targetId;
        const label=document.createElement(peer?'button':'span');label.textContent=reference;
        if(peer){label.dataset.peer=peer;label.onclick=()=>{select(peer);focusSelection();};}
        row.append(remove,label);section.append(row);
      }
    }
    page(0);
    $('edge-list').append(section);
  }
}

/**
 * Start a file download without claiming that the user completed disk persistence.
 * @param {string|Uint8Array|Blob} data Export payload.
 * @param {string} filename Suggested basename.
 * @param {string} type MIME type.
 * @returns {void}
 */
function download(data,filename,type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data],{type}));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url),30000);
}

/**
 * Replace the session only after an explicit dirty-state decision.
 * @param {LogicDocument} value Fully parsed replacement document.
 * @returns {void}
 */
function replaceDocument(value) {
  if (history.dirty && !confirm('Replace the modified document? Export the project first to retain your work.')) return;
  // Opening another file starts a new simulation epoch, even for identical circuit content.
  simulationUI?.dispose();
  nativeView.show(false);restoreOptions();
  scenarios.reset();instruments.reset();library.reset();navigation.reset();viewports.clear();restorePosition=null;zoom=1;focusPending=false;
  history = new CommandHistory(value); selection = value.readOnly().blocks[0]?.id ?? null;selectedIds=new Set(selection?[selection]:[]);wireSource=null;setEditTool('select'); editSequence++; render(); status(tr('Document opened.'));return true;
}

function renderProjectTabs(){
  const tabs=$('project-tabs');
  tabs.hidden=$('close-tab').disabled=projects.length===1;
  tabs.replaceChildren();
  if(tabs.hidden)return;
  projects.forEach((project,i)=>{
    const button=document.createElement('button');
    button.dataset.projectTab=String(i);
    button.textContent=project.history.document.name+(project.history.dirty?' •':'');
    button.setAttribute('aria-pressed',String(i===activeProject));
    button.onclick=()=>switchProject(i);
    tabs.append(button);
  });
  const add=document.createElement('button');add.textContent='+';
  add.setAttribute('aria-label',tr('New project tab'));add.onclick=newTab;tabs.append(add);
  tabs.children[activeProject].scrollIntoView({block:'nearest',inline:'nearest'});
}
function newTab(){openTab(LogicDocument.create());}
function openTab(doc){
  const selection=doc.readOnly().blocks[0]?.id??null;
  projects.push({history:new CommandHistory(doc),view:'schematic',selection,ids:selection?[selection]:[],
    layer:0,zoom:1,top:0,left:0,positions:[],draft:null,terminal:'',search:'',navigation:{past:[],future:[],marks:[],mode:'all'},
    playback:{inputs:[],breakpoints:[],cursor:0}});
  switchProject(projects.length-1);
}
function switchProject(index,closing=false){
  if(index===activeProject&&!closing)return;
  const previous=projects[activeProject],panel=$('diagram');
  const next=projects[index];
  const draft=library.reset(next.draft);
  if(!closing)Object.assign(previous,{...viewOptions(),selection,ids:[...selectedIds],view:currentView,layer:selectedLayer,zoom,
    top:panel.scrollTop,left:panel.scrollLeft,positions:[...viewports],draft,terminal:$('sim-text-input').value,search:$('search').value,
    scenario:scenarios.save(),lab:instruments.save(),navigation:navigation.saveLocation(),playback:simulationUI.savePlayback()});
  simulationUI.dispose();cancelDrag();pan=null;setNativeExpanded(false);
  activeProject=index;history=next.history;editSequence++;
  selectedIds=new Set(next.ids);selection=next.selection;selectedLayer=next.layer;currentView=next.view;
  zoom=next.zoom;restorePosition={left:next.left,top:next.top};focusPending=false;
  viewports.clear();for(const [key,value] of next.positions)viewports.set(key,value);
  $('sim-text-input').value=next.terminal;$('search').value=next.search;navigation.resume(next.navigation);instruments.reset(next.lab);scenarios.reset(next.scenario);
  for(const button of document.querySelectorAll('[data-view]'))markTab(button,button.dataset.view===currentView);
  nativeView.show(false);restoreOptions(next);
  updateEditingContext();setEditTool('select');showLibrary(currentView==='native'?'palette':'placed');
  renderPalette();simulationUI.resume(next.playback);render();
}
$('new-tab').onclick=newTab;
$('close-tab').onclick=()=>{
  if(history.dirty&&!confirm('Close this modified project tab? Save a file first to keep a permanent copy.'))return;
  projects.splice(activeProject,1);switchProject(Math.min(activeProject,projects.length-1),true);
};
$('new').addEventListener('click',() => replaceDocument(LogicDocument.create()));
$('demo').addEventListener('click',() => replaceDocument(example()));
$('search').addEventListener('input',renderList);
$('inspector-reference').addEventListener('change',()=>safely(()=>{
  if(!selection)return;const label=$('inspector-reference').value.trim();
  const reference=blockReference({...history.document.block(selection),label});
  if(history.document.readOnly().blocks.some(block=>block.id!==selection&&blockReference(block)===reference)){$('inspector-reference').value=blockReference(history.document.block(selection));throw new Error('This reference is already used by another block.');}
  edit('Rename reference',doc=>doc.updateBlock(selection,{label}));
}));
$('inspector-reference').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$('inspector-reference').dispatchEvent(new Event('change'));$('inspector-reference').blur();}else if(event.key==='Escape'){renderInspector();$('inspector-reference').blur();}});
$('undo').addEventListener('click',() => { cancelDrag();history.undo(); editSequence++; reconcileSelection();wireSource=null; render(); });
$('redo').addEventListener('click',() => { cancelDrag();history.redo(); editSequence++; reconcileSelection();wireSource=null; render(); });
$('open-project').addEventListener('click',() => $('project-file').click());
$('open-template').addEventListener('click',() => $('template-file').click());
$('save-project').addEventListener('click',() => safely(async () => {
  return saveProject('circuit.smlogic.json');
}));
async function saveProject(filename){
  const savedSession = history; const snapshot = savedSession.document; const content = writeProject(snapshot);
  if ('showSaveFilePicker' in window && !globalThis.STARMADE_LOGIC_HOST?.offline) {
    const handle = await window.showSaveFilePicker({suggestedName:filename,types:[{description:'StarMade-Logic project',accept:{'application/json':['.json']}}]});
    const writable = await handle.createWritable(); await writable.write(content); await writable.close();
    savedSession.markSaved(snapshot);
    if (history === savedSession) { render(); status(tr('Project saved.')); }
  } else {
    download(content,filename,'application/json'); status(tr('Project download created. Disk completion cannot be confirmed; the modified flag is retained.'));
  }
}
$('save-as').onclick=()=>{$('variant-error').textContent='';$('save-as-name').value=history.document.name;$('save-as-dialog').showModal();};
$('save-as-close').onclick=()=>$('save-as-dialog').close();
$('save-copy').onclick=()=>safely(async()=>{
  const base=$('save-as-name').value.trim().replace(/\.smlogic\.json$/i,'').replace(/[\\/:*?"<>|]/g,'-');
  if(!base){$('save-as-name').focus();return;}
  await saveProject(base+'.smlogic.json');$('save-as-dialog').close();
});
$('project-file').addEventListener('change',() => safely(async () => {
  const file = $('project-file').files[0]; $('project-file').value = ''; if (!file) return;
  const value=await importFile(file,false);
  if(replaceDocument(value))library.recent(value);
}));
$('copy-selection').onclick=()=>{
  clipboard=part();
  $('paste-selection').disabled=false;
  status(clipboard.document.blockCount+' '+tr('blocks copied')+' · '+clipboard.boundary+' '+tr('boundary links left in the source.'));
};
$('paste-selection').onclick=()=>previewPart(clipboard.document,tr('Paste')+' · '+clipboard.document.name);
function previewPart(doc,title){
  previewInsertion(doc,title,null);
}
function prepareInsertion(source,placing){
  const origin=history.document;
  const incoming=source.readOnly().blocks,existing=origin.readOnly().blocks;
  const fields=['x','y','z'].map(axis=>$('insert-'+axis));
  const insert=$('preview-insert'),note=$('insert-note');
  const left=incoming.reduce((x,b)=>Math.min(x,b.position.x),Infinity);
  const right=existing.reduce((x,b)=>Math.max(x,b.position.x),-Infinity);
  fields[0].value=String(incoming.length&&existing.length?right-left+2:0);
  fields[1].value=fields[2].value='0';
  const draw=placementMap(document,origin,source,fields,validate,placing);
  function validate(moving=false){
    insert.disabled=true;insert.onclick=null;
    draw();
    if(moving){note.textContent=tr('Release to validate placement');return;}
    try{
      const [x,y,z]=fields.map(field=>field.valueAsNumber);
      const result=insertTemplate(origin,source,{x,y,z});
      note.textContent=result.ids.length+' '+tr('blocks')+' · '+source.getEdges().length+' '+tr('links')+' · '+tr('no occupied cells');
      insert.disabled=false;
      insert.onclick=()=>{
        if(history.document!==origin){note.textContent=tr('Project changed. Preview the template again.');insert.disabled=true;return;}
        edit('Insert template',()=>result.document);
        if(currentView==='layer'){selectedLayer=result.document.block(result.ids[0]).position.y;renderDiagram();}
        $('preview-dialog').close();selectMany(result.ids);
      };
    }catch(error){note.textContent=technical(document,error);}
  }
  for(const field of fields)field.oninput=()=>validate();
  validate();
}
async function readNative(bytes,name){
  if(browserDecoder)return browserDecoder.read(bytes,name);
  const response=await fetch('/api/import?name='+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:bytes});
  const result=await response.json();
  if(!response.ok)throw Object.assign(new Error(result.message),{code:result.code});
  return new LogicDocument(result);
}
$('preview-template').onclick=()=>$('preview-file').click();
$('preview-close').onclick=()=>$('preview-dialog').close();
for(const input of [$('template-file'),$('preview-file'),$('circuit-file')])input.addEventListener('change',() => safely(async () => {
  const file=input.files[0]; input.value=''; if (!file) return;
  const value=await importFile(file,input.id!=='circuit-file');
  function open(){
    if(replaceDocument(value)){library.recent(value);$('preview-dialog').close();}
  }
  if(input.id!=='template-file')previewInsertion(value,file.name,open);
  else open();
}));
function previewInsertion(value,title,open){
    $('preview-name').textContent=title+' · '+value.blockCount+' '+tr('blocks');
    const panel=$('preview-image');
    panel.replaceChildren();
    if(value.blockCount<=100)panel.innerHTML=exportSchematicSvg(value);
    else {
      const blocks=value.readOnly().blocks;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
      for(const {layout:{x,y}} of blocks){
        left=Math.min(x,left);top=Math.min(y,top);right=Math.max(x,right);bottom=Math.max(y,bottom);
        const rect=document.createElementNS(svg.namespaceURI,'rect');
        rect.setAttribute('x',x);rect.setAttribute('y',y);rect.setAttribute('width',100);rect.setAttribute('height',60);rect.setAttribute('fill','#3b9eff');svg.append(rect);
      }
      svg.setAttribute('viewBox',[left,top,right-left+100,bottom-top+60].join(' '));
      panel.append(tr('Placement overview · wiring hidden'),svg);
    }
    prepareInsertion(value,!open);
    $('preview-open').hidden=!open;
    $('preview-open').onclick=open;
    $('preview-dialog').showModal();
    if(!open)$('placement-map').focus();
}
$('save-template').addEventListener('click',() => safely(async () => {
  const session=history,doc=session.document;
  let bytes;
  if(browserDecoder)bytes=browserDecoder.write(doc);
  else{
    const response=await fetch('/api/export',{method:'POST',headers:{'Content-Type':'application/json'},body:writeProject(doc)});
    if(!response.ok){const failure=await response.json();throw Object.assign(new Error(failure.message),{code:failure.code});}
    bytes=await response.blob();
  }
  download(bytes,'circuit.smtpl','application/octet-stream');
  exportedTemplates.set(session,new WeakRef(doc));
  if(history===session){
    projectState();status(tr('Native SMTPL v% exported from initial state.').replace('%',doc.readOnly().templateVersion));
  }
}));
/** @param {number} type Native type chosen explicitly. @returns {void} */
function addType(type) {
  const point=nextFreeCell(history.document,currentView==='layer'?selectedLayer:0);
  edit('Add block',value=>value.addBlock(point,type)); select(history.document.readOnly().blocks.at(-1).id);
  $('add-dialog').close();
}
$('add').addEventListener('click',()=>{
  if(currentView==='native'){showLibrary('palette');$('palette-search').focus();return;}
  $('add-palette').replaceChildren();
  for(const entry of visualCatalogue().filter(entry=>entry.logicBlock || entry.type===479)) {
    const button=document.createElement('button');button.type='button';button.dataset.type=String(entry.type);
    const block={type:entry.type,active:false};button.append(gameIcon(block,48));
    const name=document.createElement('span');name.textContent=`${entry.name} · #${entry.type}`;button.append(name);
    button.addEventListener('click',()=>safely(()=>addType(entry.type)));$('add-palette').append(button);
  }
  $('add-dialog').showModal();
});
$('close-add').addEventListener('click',()=>$('add-dialog').close());
$('add-custom').addEventListener('submit',event=>{event.preventDefault();safely(()=>addType(Number($('custom-type').value)));});
$('remove').addEventListener('click',() => safely(() => {
  if (selectedIds.size && (selectedIds.size===1 || confirm(`Delete ${selectedIds.size} selected block(s) and attached connections, text and inventory metadata?`))){const ids=[...selectedIds];edit('Delete selected blocks and attached records',value => removeBlocks(value,ids));}
}));
$('properties').addEventListener('submit',event => {
  event.preventDefault(); safely(() => {
    const fields = $('properties').elements;
    const number = name => Number(fields.namedItem(name).value);
    const id = selection,original=history.document.block(id);
    const position=Object.fromEntries(['x','y','z'].map(axis=>[axis,editableAxis(axis)?number(axis):original.position[axis]]));
    const orientation=currentView==='native'||currentView==='layer'?number('orientation'):original.orientation;
    edit('Update block',value => value.moveBlock(id,position)
      .updateBlock(id,{orientation})
      .setInitialText(id,original.type===479 ? (fields.namedItem('hasText').checked ? fields.namedItem('initial').value : null) : value.initialText(id)));

  });
});
$('connect').addEventListener('click',() => safely(() => edit('Connect controller to target',value => value.connect(selection,$('target').value))));
for (const [id,exporter,filename,mime] of [['blocks-csv',exportBlocksCsv,'placement.csv','text/csv'],['links-csv',exportConnectionsCsv,'connections.csv','text/csv']]) {
  $(id).addEventListener('click',() => safely(() => { download(exporter(history.document),filename,mime); status(tr('% export created.').replace('%',filename)); }));
}
let cableDrag=null,resizePending=false;
function clearCable(){
  const pending=cableDrag?.pending;
  cableDrag?.path.remove();
  cableDrag=null;
  pending?.();
  if(resizePending){resizePending=false;applyZoom();}
}
function beginCable(event,port){
  const svg=port.ownerSVGElement,rect=port.getBoundingClientRect();
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('data-wire-preview','');
  path.setAttribute('pointer-events','none');
  cableDrag={svg,path,pointer:event.pointerId,origin:new DOMPoint(rect.left+rect.width/2,rect.top+rect.height/2).matrixTransform(svg.getScreenCTM().inverse()),startX:event.clientX,startY:event.clientY};
}
document.addEventListener('pointermove',event=>{
  const c=cableDrag;
  if(!c||event.pointerId!==c.pointer||Math.hypot(event.clientX-c.startX,event.clientY-c.startY)<4)return;
  const inverse=c.svg.getScreenCTM().inverse();
  const a=c.origin;
  const b=new DOMPoint(event.clientX,event.clientY).matrixTransform(inverse);
  c.path.setAttribute('d',`M${a.x} ${a.y} H${(a.x+b.x)/2} V${b.y} H${b.x}`);
  c.svg.append(c.path);
});
document.addEventListener('pointerup',event=>{
  if(!cableDrag||event.pointerId!==cableDrag.pointer)return;
  const moved=cableDrag.path.isConnected;
  if(!moved){clearCable();return;}
  const target=document.elementFromPoint?.(event.clientX,event.clientY)??event.target;
  const input=target.closest('[data-port="input"]');
  const id=input?.closest('[data-block-id]').dataset.blockId;
  clearCable();
  if(id)safely(()=>pickForTool(id));
  else setEditTool('select');
});
function cancelCable(){if(cableDrag)setEditTool('select');}
document.addEventListener('pointercancel',cancelCable,true);
window.addEventListener('blur',cancelCable);
let segmentEdit=null;
function paperPoint(svg,event){
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
// Pick the nearest orthogonal run, including clicks on jump arcs and short leads.
function beginSegment(edge,cells,action){
  setEditTool('select');
  const svg=$('diagram').querySelector('svg'),p=paperPoint(svg,action);
  let nearest=Infinity;
  for(let i=1;i<cells.length;i++){
    const a=cells[i-1],b=cells[i],axis=a.x===b.x?'x':'y',along=axis==='x'?'y':'x';
    const gap=Math.abs(p[axis]-a[axis])+Math.max(0,Math.min(a[along],b[along])-p[along],p[along]-Math.max(a[along],b[along]));
    if(gap<nearest){nearest=gap;segmentEdit={edge,cells,i,axis,svg};}
  }
  $('diagram').classList.add('placing-waypoint');
  status(tr('Move the segment and click to lock its route · Esc cancels.'));
}
function shiftedSegment(event){
  const {svg,axis}=segmentEdit;
  return segmentPath(segmentEdit,Math.round(paperPoint(svg,event)[axis]));
}
function segmentPath({cells,axis,i},value){
  if(value===cells[i][axis])return cells;
  const path=structuredClone(cells);
  path[i-1][axis]=value;path[i][axis]=value;
  if(i===1)path.unshift(cells[0]);
  if(i===cells.length-1)path.push(cells.at(-1));
  return path.filter((p,j)=>!j||p.x!==path[j-1].x||p.y!==path[j-1].y);
}
$('diagram').addEventListener('pointermove',event=>{
  if(!segmentEdit||segmentEdit.keyboard)return;
  showSegment(shiftedSegment(event));
});
function showSegment(path){
  const {svg}=segmentEdit;
  const preview=svg.querySelector('[data-segment-preview]')??document.createElementNS(svg.namespaceURI,'polyline');
  preview.setAttribute('data-segment-preview','');
  preview.setAttribute('points',path.map(p=>p.x+','+p.y).join(' '));
  svg.append(preview);
}
function segmentCentre({cells,i}){
  const a=cells[i-1],b=cells[i];
  return {x:Math.round((a.x+b.x)/2),y:Math.round((a.y+b.y)/2)};
}
function keyboardPin(state,key,step){
  const {pin,edge,svg}=state;
  if(key==='Enter'){
    cancelWaypoint();
    safely(()=>edit('Add waypoint',doc=>doc.setWaypoints(edge.id,[...state.pins,pin])));
    return;
  }
  if(key==='ArrowLeft')pin.x-=step;
  if(key==='ArrowRight')pin.x+=step;
  if(key==='ArrowUp')pin.y-=step;
  if(key==='ArrowDown')pin.y+=step;
  const mark=svg.querySelector('[data-keyboard-pin]')??document.createElementNS(svg.namespaceURI,'circle');
  mark.setAttribute('data-keyboard-pin','');
  mark.setAttribute('cx',pin.x);mark.setAttribute('cy',pin.y);mark.setAttribute('r',5);
  svg.append(mark);
  status(tr('Add waypoint')+' · '+pin.x+', '+pin.y+' · '+tr('Arrows move · Enter apply · Esc cancel'));
}
function keyboardSegment(event){
  const panel=$('diagram'),key=event.key;
  if(key==='F4'){
    const wires=[...panel.querySelectorAll('[data-wire][data-cells]')];
    const previous=segmentEdit?.wire;
    cancelWaypoint();
    if(!wires.length){status(tr('No editable cable'));return;}
    const first=event.target.closest('[data-block-id]');
    const start=first?wires.findIndex(w=>w.dataset.controllerId===first.dataset.blockId):-1;
    const wire=wires[start>=0?start:(wires.indexOf(previous)+1)%wires.length];
    const cells=JSON.parse(wire.dataset.cells);
    const edge=documentIndex().edges.find(e=>e.id===wire.dataset.edgeId);
    setEditTool('select');
    panel.focus();
    segmentEdit={keyboard:true,wire,svg:wire.ownerSVGElement,edge,cells,i:1,offset:0};
  }
  const state=segmentEdit,{edge,cells}=state;
  const step=event.shiftKey?Number($('snap-step').value)||10:1;
  if(state.pin)return keyboardPin(state,key,step);
  if(key==='Enter'){
    cancelWaypoint();
    if(state.offset)safely(()=>edit('Move segment',doc=>doc.setWaypoints(edge.id,[]).setRoute(edge.id,state.path)));
    return;
  }
  const count=cells.length-1;
  if(key==='ArrowLeft'||key==='ArrowRight'){
    state.i=1+(state.i-1+count+(key==='ArrowLeft'?-1:1))%count;
    state.offset=0;
  }
  if(key==='ArrowUp'||key==='ArrowDown'){
    state.offset+=key==='ArrowUp'?-step:step;
  }
  const i=state.i,a=cells[i-1],b=cells[i];
  state.axis=a.x===b.x?'x':'y';
  state.path=segmentPath(state,a[state.axis]+state.offset);
  showSegment(state.path);
  const mark=document.createElementNS(state.svg.namespaceURI,'line');
  for(const [p,n] of [[a,1],[b,2]])for(const axis of ['x','y'])mark.setAttribute(axis+n,p[axis]+(axis===state.axis?state.offset:0));
  mark.setAttribute('data-segment-current','');
  state.svg.querySelector('[data-segment-current]')?.remove();
  state.svg.append(mark);
  const name=id=>id?blockReference(documentIndex().byId.get(id)):'EXT';
  const hint=tr('← → segment · ↑ ↓ move · Enter apply · Esc cancel');
  status(name(edge.controllerId)+' → '+name(edge.targetId)+' · '+i+'/'+count+' · '+state.axis.toUpperCase()+' '+state.offset+' · '+hint+' · '+tr('Shift+F10 menu'));
}
$('diagram').addEventListener('focusout',()=>{if(segmentEdit?.keyboard)cancelWaypoint();});
function cancelWaypoint(){
  $('diagram').querySelector('[data-keyboard-pin]')?.remove();
  $('diagram').querySelector('[data-segment-current]')?.remove();
  $('diagram').querySelector('[data-segment-preview]')?.remove();
  segmentEdit=null;
  waypointEdge=null;$('diagram').classList.remove('placing-waypoint');
}
$('diagram').addEventListener('pointerdown',event=>{
  if(segmentEdit?.keyboard)cancelWaypoint();
  if(segmentEdit&&event.button===0){
    event.preventDefault();event.stopImmediatePropagation();
    const {edge,cells}=segmentEdit,path=shiftedSegment(event);
    cancelWaypoint();
    if(path!==cells)safely(()=>edit('Move segment',doc=>doc.setWaypoints(edge.id,[]).setRoute(edge.id,path)));
    return;
  }
  if(!waypointEdge||event.button!==0)return;
  event.preventDefault();event.stopImmediatePropagation();
  const edge=waypointEdge;cancelWaypoint();
  const inverse=$('diagram').querySelector('svg').getScreenCTM().inverse();
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(inverse);
  const point={x:Math.round(p.x),y:Math.round(p.y)};
  safely(()=>edit('Add waypoint',doc=>doc.setWaypoints(edge.id,[...edge.waypoints,point])));
});
$('diagram').addEventListener('pointerdown',event => {
  const group=event.target.closest('[data-block-id]');if(!group||event.button!==0)return;
  const id=group.dataset.blockId;
  const port=currentView==='schematic'?event.target.closest('[data-port]'):null;
  if(port){event.preventDefault();
    if(port.dataset.port==='output')safely(()=>{startWireFrom(id,editTool==='disconnect'?'disconnect':'connect');beginCable(event,port);});
    else if(wireSource&&['connect','disconnect'].includes(editTool))safely(()=>pickForTool(id));
    else{select(id);status(tr('Choose an output port, then an input port.'));}
    return;
  }
  if(editTool!=='select' && currentView!=='timeline'){event.preventDefault();safely(()=>pickForTool(id));return;}
  if(event.ctrlKey||event.metaKey||event.shiftKey){select(id,{toggle:true});event.preventDefault();return;}
  const adaptive=group.matches('g')&&group.closest('[data-routing-detail="adaptive"]');
  if(adaptive){
    if(!selectedIds.has(id))selectedIds=new Set([id]);
    selection=id;nativeView.select(id,[...selectedIds]);refreshSelection(true);
  }else if(!selectedIds.has(id))select(id);else if(networkPanel.active){selection=id;refreshSelection();}else{selection=id;nativeView.select(id,[...selectedIds]);renderInspector();highlight();}
  if(currentView==='timeline'){
    simulationUI.refresh();
    instruments.beginMove(event,group);return;
  }
  if(currentView!=='schematic'||(!adaptive&&!$('link-sheets').hidden)||group.hasAttribute('data-interface'))return;
  if(selectedLocked()){status(tr('Position locked. Unlock the selection to move it.'));return;}
  const svg=group.ownerSVGElement,matrix=svg.getScreenCTM();if(!matrix)return;
  const start=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  if(adaptive){
    const plan=networkPanel.plan,anchor=plan.nodes.get(id);
    const fixed=[...plan.nodes.values()].filter(node=>!selectedIds.has(node.id));
    drag={plan,anchor,ids:[...selectedIds],svg,start,fixed,delta:null,pointer:event.pointerId};
    $('diagram').setPointerCapture(event.pointerId);event.preventDefault();return;
  }
  const elements=new Map([...svg.querySelectorAll('[data-block-id]')].map(node=>[node.dataset.blockId,node]));
  const ids=[...selectedIds],groups=ids.map(key=>({id:key,element:elements.get(key),layout:documentIndex().byId.get(key).layout}));
  const fixed=history.document.readOnly().blocks.filter(b=>!selectedIds.has(b.id)).map(b=>b.layout);
  drag={ids,groups,svg,start,fixed,anchor:documentIndex().byId.get(id).layout,delta:null,pointer:event.pointerId};$('diagram').setPointerCapture(event.pointerId);event.preventDefault();
});
$('diagram').addEventListener('pointermove',event=>{
  if(!drag||drag.pointer!==event.pointerId)return;
  const matrix=drag.svg.getScreenCTM();if(!matrix)return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  drag.delta=snapDrag(drag,p,event.altKey,Number($('snap-step').value));
  if(drag.plan){previewMove(drag);return;}
  for(const item of drag.groups)item.element?.setAttribute('transform',`translate(${item.layout.x+drag.delta.x},${item.layout.y+drag.delta.y})`);
});
$('diagram').addEventListener('pointerup',event=>{
  if(!drag||drag.pointer!==event.pointerId)return;
  const completed=drag;drag=null;
  completed.svg.querySelectorAll('[data-snap-guide]').forEach(line=>line.remove());if($('diagram').hasPointerCapture(event.pointerId))$('diagram').releasePointerCapture(event.pointerId);
  if(completed.plan){
    completed.svg.querySelector('[data-move-preview]')?.remove();
    if(completed.plan!==networkPanel.plan)return;
    const shift=completed.delta;
    if(shift)completed.delta=completed.plan.displacement(completed.anchor,shift);
    if(!completed.delta||(!completed.delta.x&&!completed.delta.y)){refreshSelection(true);return;}
    const restore=networkPanel.followMove(completed.anchor,shift);
    safely(()=>{commit();restore();});return;
  }
  if(completed.delta&&(completed.delta.x||completed.delta.y))safely(commit);
  function commit(){edit('Move selected diagram symbols',value=>moveSymbols(value,completed.ids,completed.delta));}
});
function cancelDrag(){cancelWaypoint();clearCable();if(!drag)return;drag=null;renderDiagram();simulationUI?.refresh();}
$('diagram').addEventListener('pointercancel',cancelDrag);
$('diagram').addEventListener('lostpointercapture',cancelDrag);
$('diagram').addEventListener('click',event=>{
  const ref=event.target.closest('[data-cross-reference]');
  if(ref){
    select(ref.dataset.peer);focusSelection();
    const peer=[...$('diagram').querySelectorAll('[data-cross-reference]')].find(item=>item!==ref&&item.dataset.edgeId===ref.dataset.edgeId);
    peer.focus({preventScroll:true});
  }
  const tick=event.target.closest('[data-seek]');
  if(tick)simulationUI.seek(Number(tick.dataset.seek));
});
$('diagram').addEventListener('keydown',event=>{
  const ref=event.target.closest('[data-cross-reference]');
  if(ref&&['Enter',' '].includes(event.key)){event.preventDefault();ref.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}
  const port=event.target.closest('[data-port]');
  if(port&&['Enter',' '].includes(event.key)){
    event.preventDefault();
    keepBlockFocus($('diagram'),()=>{
      port.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));
      clearCable();
    });
    return;
  }
  const group=event.target.closest('[data-block-id]');
  if(group&&['Enter',' '].includes(event.key)){
    event.preventDefault();
    keepBlockFocus($('diagram'),()=>{
      if(editTool==='select')select(group.dataset.blockId,{toggle:event.ctrlKey||event.shiftKey});
      else safely(()=>pickForTool(group.dataset.blockId));
    });
  }
});
/** @returns {void} Render the active view, preserving physical data and selections. */
let exportLabel;
function setExportLabel(key){
  exportLabel=key;
  $('svg').textContent=tr(key);
}
$('route-previous').onclick=()=>{
  $('previous-sheet').innerHTML=schematicCache.svg;
  $('route-review').showModal();
};
$('close-route-review').onclick=()=>$('route-review').close();
$('route-review').onclose=()=>{
  $('previous-sheet').replaceChildren();
  if($('route-task').hidden)$('diagram').focus({preventScroll:true});
};
$('cancel-route').onclick=()=>{
  schematicWorker.terminate();schematicWorker=null;schematicSequence++;
  $('diagram').removeAttribute('aria-busy');
  $('route-label').textContent=tr('Routing stopped');
  $('route-meter').hidden=$('cancel-route').hidden=true;
  $('retry-route').hidden=false;
};
$('retry-route').onclick=()=>renderDiagram();
function renderDiagram() {
  $('route-task').hidden=true;
  schematicWorker?.terminate();schematicWorker=null;const sequence=++schematicSequence;
  $('diagram').removeAttribute('aria-busy');
  $('diagram').classList.remove('following-wire');
  document.body.classList.toggle('native-active',currentView==='native');
  networkPanel.stop();
  const sheet=sheets.show(currentView==='schematic'&&documentIndex().edges.length>300?documentIndex():null,selection);
  const snapshot=simulationUI?.getSnapshot() ?? null;
  if(currentView==='layer'&&layerPanel.matches(documentIndex(),selectedLayer,$('layer-adjacent').checked,layerAppearance)){
    layerPanel.refresh(snapshot?.states);return;
  }
  layerPanel.stop();
  if(currentView==='layer' && snapshot && liveLayer?.document===history.document &&
      liveLayer.y===selectedLayer && liveLayer.appearance===layerAppearance){
    const active=new Map(snapshot.states.map(state=>[state.blockId,state.active]));
    for(const node of liveLayer.cells){
      const block=documentIndex().byId.get(node.dataset.blockId??node.dataset.neighbour);
      const value=active.get(block.id)??block.active;
      if(String(value)===node.dataset.active)continue;
      const cell=layerCell(block,value,layerAppearance,selectedLayer,tr);
      node.innerHTML=cell.markup;
      node.dataset.active=String(value);
      node.setAttribute('aria-label',cell.caption);
    }
    highlight();
    return;
  }
  liveLayer=null;
  $('signal-lab').hidden=currentView!=='timeline';
  const timeline=currentView==='timeline'?simulationUI?.getTimelineSnapshot():null;
  const settings=currentView==='timeline'?instruments.update(history.document,timeline,selection):undefined;
  if(timeline && timelineView?.trace===timeline.trace && timelineView.document===history.document&&timelineView.offset===settings.offset&&timelineView.lanes===settings.lanes){
    const {marker,label,columns}=timelineView;
    const column=columns.get(timeline.cursor);
    if(column!==undefined){
      const offset=Number(marker.ownerSVGElement.dataset.step)*(column-timelineView.origin);
      marker.dataset.playbackCursor=String(timeline.cursor);
      for(const node of [marker,label])node.setAttribute('transform','translate('+offset+' 0)');
      finishDiagram(snapshot);
      return;
    }
  }
  instruments.cancelMove();timelineView=null;
  const layers=documentIndex().layers;
  if (!layers.includes(selectedLayer)) selectedLayer=layers[0] ?? 0;
  if($('layer-select').layers!==layers){
   $('layer-select').layers=layers;
   $('layer-select').replaceChildren(...layers.map(y=>{const o=document.createElement('option');o.value=String(y);o.textContent=String(y);o.selected=y===selectedLayer;return o;}));
  }
  $('layer-select').value=String(selectedLayer);
  $('layer-control').classList.toggle('hidden',currentView!=='layer');
  nativeView.show(currentView==='native');
  if(currentView!=='native')setNativeExpanded(false);
  $('diagram').classList.toggle('hidden',currentView==='native');$('signal-details').classList.toggle('hidden',currentView!=='timeline');
  if(currentView==='native'){
    navigation.refresh();
    setExportLabel('Capture native 3D PNG');$('svg').disabled=false;
    liveLabel($('view-note'),()=>{$('view-note').textContent=tr('Click a block to select it. Choose a component to place it. Right-click opens block actions; % removes the selection. Hold a block to move it; Shift moves vertically. Right drag orbits.').replace('%',shortcuts.hint('remove'));});
    $('view-scope').textContent=tr(snapshot?'Playback':'Initial state');nativeView.sync();return;
  }
  $('svg').disabled=false;
  setExportLabel(currentView==='timeline' ? 'Export event timeline SVG' : currentView==='layer' ? 'Export initial layer SVG' : 'Export initial schematic SVG');
  const notes={schematic:'Drag selected symbols to arrange the schematic; Ctrl / Shift + click adds blocks. Connections use source then target. Physical coordinates are separate.',layer:'Physical X/Z slice. Select or wire blocks here; move the selection with the axis controls. Placement uses Native 3D.',timeline:'One column per event, even at the same timestamp. Horizontal spacing is not duration. Missing retained history remains unknown.'};
  localize($('view-note'),notes[currentView]);
  $('view-scope').textContent=tr(snapshot?'Playback':'Initial state');
  if(sheet){
    const detail=$('link-detail').getAttribute('aria-pressed')==='true';
    const map=detail||$('link-map').getAttribute('aria-pressed')==='true';
    $('sheet-controls').hidden=map;
    if(map){
      setExportLabel(detail?'Export detailed SVG':'Export network SVG');
      networkPanel.show(documentIndex(),$('link-direction').value,selection,detail);
      networkPanel.zoom(zoom,selection);return;
    }
    setExportLabel('Export connection sheet SVG');
    $('diagram').innerHTML=sheet;finishDiagram(snapshot);return;
  }
  if(currentView==='schematic'&&history.document.blockCount>=12){
    const documentSnapshot=history.document;
    if(schematicCache?.document===documentSnapshot){$('diagram').innerHTML=schematicCache.svg;finishDiagram(snapshot);return;}
    $('diagram').setAttribute('aria-busy','true');$('svg').disabled=true;
    $('route-task').hidden=$('route-meter').hidden=$('cancel-route').hidden=false;
    $('retry-route').hidden=true;
    $('route-previous').hidden=schematicCache?.owner!==history;
    $('route-meter').removeAttribute('value');
    $('route-label').textContent=tr('Routing connections');
    if(documentSnapshot.blockCount<=5000){
      $('diagram').innerHTML=exportSchematicSvg(documentSnapshot,undefined,true);
      applyZoom();highlight();
    }else $('diagram').textContent=tr('Routing connections');
    const worker=idleRouter??new Worker(globalThis.STARMADE_LOGIC_HOST?.schematicWorkerUrl??'/web/schematic-worker.js',{type:globalThis.STARMADE_LOGIC_HOST?.workerType??'module'});
    idleRouter=null;schematicWorker=worker;
    const complete=result=>{
      if(sequence!==schematicSequence)return;
      if(result.progress){
        $('route-meter').max=result.total;$('route-meter').value=result.progress;
        $('route-label').textContent=result.progress===result.total?tr('Optimizing routes'):tr('Routing connections')+' · '+result.progress+' / '+result.total;
        return;
      }
      if(cableDrag){
        cableDrag.pending=()=>complete(result);
        return;
      }
      $('route-task').hidden=true;
      schematicWorker=null;$('diagram').removeAttribute('aria-busy');
      if(result.error){worker.terminate();$('diagram').textContent=technical(document,{message:result.error},'E_WORKER');return;}
      // Retain one completed worker and its bounded geometry cache across edits.
      idleRouter=worker;
      schematicCache={owner:history,document:documentSnapshot,svg:result.svg};
      keepBlockFocus($('diagram'),()=>{
        $('diagram').innerHTML=result.svg;$('svg').disabled=false;
        finishDiagram(simulationUI?.getSnapshot()??null);simulationUI?.refresh();
      });
    };
    worker.onmessage=event=>complete(event.data);
    worker.onerror=event=>{event.preventDefault();complete({error:'Unable to prepare schematic. Please try again.'});};
    worker.postMessage({op:'route',progress:true,session:routingSession().id,project:documentSnapshot.readOnly()});return;
  }
  try {
    if(currentView==='layer'&&layerPanel.show(documentIndex(),selectedLayer,$('layer-adjacent').checked,layerAppearance,snapshot?.states,selection,zoom))return;
    $('diagram').innerHTML=currentView==='layer' ? exportLayerSvg(history.document,{tr,layer:selectedLayer,states:snapshot?.states,appearance:layerAppearance,adjacent:$('layer-adjacent').checked}) : currentView==='timeline' ? exportTimelineSvg(history.document,timeline,settings,tr) : exportSchematicSvg(history.document,routingSession()); }
  catch(error){layerPanel.stop();$('diagram').textContent=technical(document,error);}
  if(currentView==='layer' && snapshot){
    liveLayer={document:history.document,y:selectedLayer,appearance:layerAppearance,cells:$('diagram').querySelectorAll('[data-block-id],[data-neighbour]')};
  }
  const marker=$('diagram').querySelector('[data-playback-cursor]');
  if(marker){
    const page=timelinePage(timeline);
    const columns=new Map(page.trace.slice(-500).map((event,i)=>[event.dispatchIndex,i+1]));
    if(page.trace.length<=500&&!page.droppedTrace)columns.set(0,0);
    timelineView={lanes:settings.lanes,offset:settings.offset,document:history.document,trace:timeline.trace,marker,label:marker.nextElementSibling,columns,origin:columns.get(timeline.cursor)};
  }
  finishDiagram(snapshot);
}
/** @param {object|null} snapshot Current playback state. */
function describePorts(){
  for(const port of $('diagram').querySelectorAll('[data-port]')){
    const id=port.closest('[data-block-id]').dataset.blockId;
    port.setAttribute('aria-label',tr(port.dataset.port==='input'?'Input':'Output')+' '+blockReference(documentIndex().byId.get(id)));
    port.dataset.tooltip=tr(port.dataset.port==='output'?'Logical output · multiple connections. Drag to an input or click both ports.':'Logical input · multiple connections. Click here after choosing an output.');
    port.querySelector('title')?.remove();
  }
}
function finishDiagram(snapshot){
  circuitGroups.decorate();
  describePorts();
  applyZoom();highlight();
  if(restorePosition){
    $('diagram').scrollTo(restorePosition.left,restorePosition.top);
    restorePosition=null;
  }
  if(focusPending)focusSelection();
  $('diagram').querySelector('[data-current-step]')?.removeAttribute('data-current-step');
  if(currentView==='timeline'&&snapshot?.trace?.length){
    const current=snapshot.trace.at(-1).blockId;
    const lane=[...$('diagram').querySelectorAll('[data-signal-lane]')].find(row=>row.dataset.blockId===current);
    if(lane)lane.dataset.currentStep='true';
    if(instruments.scrolling||$('signal-follow').getAttribute('aria-pressed')==='false')return;
    if(lane){const viewport=$('diagram').getBoundingClientRect(),rect=lane.getBoundingClientRect();
      $('diagram').scrollTop+=rect.top-viewport.top-(viewport.height-rect.height)/2;}
    const marker=$('diagram').querySelector('[data-playback-cursor]');
    if(marker){const viewport=$('diagram').getBoundingClientRect(),rect=marker.getBoundingClientRect();if(rect.left<viewport.left||rect.right>viewport.right)$('diagram').scrollLeft+=rect.left-viewport.left-viewport.width/2;}
  }
}
/** @param {object|null} snapshot Read-only worker snapshot. @returns {void} */
function updateVisuals(snapshot) {
  const states=new Map((snapshot?.states ?? []).map(state=>[state.blockId,state]));
  const blocks=documentIndex().byId;
  for(const button of $('block-list').querySelectorAll('[data-block-id]')) {
    const block=blocks.get(button.dataset.blockId);if(!block)continue;
    const active=states.get(block.id)?.active ?? block.active;
    if(button.dataset.active===String(active)&&button.hasAttribute('aria-label'))continue;
    button.dataset.active=String(active);
    button.setAttribute('aria-label',`${blockReference(block)}; type ${block.type}; ${active ? 'ON' : 'OFF'}`);
  }
  if(!selection) return;
  const block=history.document.block(selection),active=states.get(block.id)?.active ?? block.active;
  const text=document.createElement('span');text.textContent=`${blockName(block.type)} #${block.type}`;
  $('visual-identity').replaceChildren(currentView==='native'?gameIcon(block,48):createBlockIcon(block,{active,size:48}),text);
  $('view-scope').textContent=tr(snapshot?'Playback':'Initial state');
}
/** @param {object|null} snapshot Read-only worker snapshot. @returns {void} */
function onSimulationSnapshot(snapshot) {if(currentView==='timeline')workspaceStatus(snapshot);for(const [index,editor] of terminalEditors.entries())if(document.activeElement!==terminalFields[index])editor.refresh();updateVisuals(snapshot);if(currentView==='native')nativeView.sync();if(currentView==='layer'||currentView==='timeline')renderDiagram();}
function markTab(button,selected){
  button.classList.toggle('selected',selected);
  button.setAttribute('aria-pressed',String(selected));
}
/** @returns {void} Update inspector tabs without changing form values. */
function updateInspectorTab() {
  for(const panel of document.querySelectorAll('[data-panel]'))panel.classList.toggle('hidden',panel.dataset.panel!==inspectorTab || (!selection));
  for(const button of document.querySelectorAll('[data-inspector]'))markTab(button,button.dataset.inspector===inspectorTab);
}
/** @returns {void} Apply zoom to the outer SVG only, never nested symbol viewBoxes. */
function applyZoom(){if(layerPanel.active){layerPanel.zoom(zoom);return;}if(networkPanel.active){networkPanel.zoom(zoom);return;}const svg=$('diagram').firstElementChild;if(svg?.tagName.toLowerCase()!=='svg')return;
  const box=svg.viewBox.baseVal,panel=$('diagram');
  const fit=Math.min(panel.clientWidth/box.width,panel.clientHeight/box.height);
  const detailed=currentView==='timeline'&&readableLanes&&!$('signals-next').hidden;
  const scale=detailed?Math.max(.92*zoom,panel.clientHeight/(21*48)):fit*zoom;
  svg.style.minWidth='0';svg.style.width=`${box.width*scale}px`;svg.style.height=`${box.height*scale}px`;
  if(currentView==='timeline')instruments.size(svg,detailed?scale:0);
  navigation.updateViewport();}
// The target must be hit-tested at the scale used to start the drag.
new ResizeObserver(()=>{
  if(cableDrag)resizePending=true;
  else applyZoom();
}).observe($('diagram'),{box:'border-box'});
for(const button of document.querySelectorAll('[data-inspector]'))button.addEventListener('click',()=>{inspectorTab=button.dataset.inspector;updateInspectorTab();});
for(const button of document.querySelectorAll('[data-view]'))button.addEventListener('click',()=>{
  const panel=$('diagram');
  readableLanes=true;
  closeNativeMenu();navigation.cancel();navigation.remember();
  viewports.set(currentView,{zoom,left:panel.scrollLeft,top:panel.scrollTop});
  restorePosition=viewports.get(button.dataset.view);
  focusPending=false;
  cancelDrag();pan=null;currentView=button.dataset.view;if(currentView==='layer'&&selection)selectedLayer=history.document.block(selection).position.y;updateEditingContext();zoom=restorePosition?.zoom??1;wireSource=null;if(currentView==='timeline'||(editTool==='place'&&currentView!=='native'))setEditTool('select');
  for(const b of document.querySelectorAll('[data-view]'))markTab(b,b===button);
  nativeView.select(selection,[...selectedIds]);
  renderPalette();showLibrary(currentView==='native'?'palette':'placed');renderDiagram();simulationUI?.refresh();updateVisuals(simulationUI?.getSnapshot());updateToolHint();
});
$('signal-follow').onclick=()=>{
  const enabled=$('signal-follow').getAttribute('aria-pressed')!=='true';
  $('signal-follow').setAttribute('aria-pressed',String(enabled));
  if(enabled)renderDiagram();
};
$('layer-adjacent').addEventListener('change',()=>{liveLayer=null;renderDiagram();});
$('layer-select').addEventListener('change',()=>{selectedLayer=Number($('layer-select').value);selectMany([...selectedIds].filter(id=>history.document.block(id).position.y===selectedLayer));renderDiagram();});
$('zoom-in').addEventListener('click',()=>{if(currentView==='native'){nativeView.zoom(.8);return;}zoom=Math.min(5,zoom*1.25);applyZoom();});
$('zoom-out').addEventListener('click',()=>{if(currentView==='native'){nativeView.zoom(1.25);return;}zoom=Math.max(.5,zoom/1.25);applyZoom();});
$('fit').addEventListener('click',()=>{if(currentView==='native'){nativeView.fit();return;}if(layerPanel.active){layerPanel.zoom(0);return;}readableLanes=false;if(networkPanel.active){networkPanel.zoom(0);return;}zoom=1;applyZoom();$('diagram').scrollTo(0,0);});
$('toggle-panels').addEventListener('click',()=>document.body.classList.toggle('panels-hidden'));
$('diagram').addEventListener('wheel',event=>{if(currentView==='timeline'&&readableLanes&&!$('signals-next').hidden&&!event.ctrlKey)return;event.preventDefault();zoom=Math.max(.5,Math.min(5,zoom*(event.deltaY>0 ? .9 : 1.1)));applyZoom();},{passive:false});
$('diagram').addEventListener('pointerdown',event=>{if(event.button!==0||event.target.closest('[data-block-id],[data-seek],[data-cross-reference],[data-group-title]')||editTool!=='select')return;if(event.shiftKey&&currentView!=='timeline'){navigation.start(event);return;}pan={x:event.clientX,y:event.clientY,left:$('diagram').scrollLeft,top:$('diagram').scrollTop};$('diagram').setPointerCapture(event.pointerId);});
$('diagram').addEventListener('pointermove',event=>{if(pan){$('diagram').scrollLeft=pan.left+pan.x-event.clientX;$('diagram').scrollTop=pan.top+pan.y-event.clientY;}});
$('diagram').addEventListener('pointerup',()=>{pan=null;});$('diagram').addEventListener('pointercancel',()=>{pan=null;});
installDrawing({
  edit,results:scenarios.results,
  forecast:()=>simulationUI.getTimelineSnapshot(),
  overrides:()=>simulationUI.savePlayback().inputs,
  document:()=>history.document,
  source:doc=>documentIndex().edges.length>300||doc.blockCount>5000?null:schematicCache?.document===doc?schematicCache.svg:exportSchematicSvg(doc,routingSession()),
  save:(blob,file='circuit.pdf')=>download(blob,file,blob.type),
  report:status
});
$('build-dossier').addEventListener('click',()=>safely(async()=>{
  const snapshot=history.document;const html=await exportConstructionDossier(snapshot,{generatedAt:new Date().toISOString(),appearance:layerAppearance});
  download(html,'construction-dossier.html','text/html');status(tr('Build dossier exported from initial states with a SHA-256 revision. Open the HTML and print to PDF.'));
}));
$('svg').addEventListener('click',()=>safely(async()=>{
  if(currentView==='native'){const response=await fetch(nativeView.capture());download(await response.blob(),'circuit-native.png','image/png');status(tr('Native rendered frame captured.'));return;}
  const trace=currentView==='timeline'?simulationUI.getTimelineSnapshot():null;
  const svg=networkPanel.active?networkPanel.exportSvg():!$('link-sheets').hidden?sheets.show(documentIndex(),selection):currentView==='timeline' ? exportTimelineSvg(history.document,trace,instruments.exportSettings(history.document,trace,selection),tr) : currentView==='layer' ? exportLayerSvg(history.document,{tr,layer:selectedLayer,appearance:layerAppearance}) : schematicCache?.document===history.document?schematicCache.svg:exportSchematicSvg(history.document,routingSession());
  download(svg,`circuit-${currentView}.svg`,'image/svg+xml');status(currentView==='timeline' ? tr('All filtered signals exported for this event range.') : tr('Construction SVG exported from initial authoring state, with embedded smooth paths.'));
}));
/** @returns {void} Drop stale identities after atomic history/document changes. */
function reconcileSelection(){
  const available=new Set(history.document.readOnly().blocks.map(block=>block.id));
  selectedIds=new Set([...selectedIds].filter(id=>available.has(id)));
  if(!selection||!selectedIds.has(selection))selection=[...selectedIds].at(-1)??null;
  if(wireSource&&!available.has(wireSource))wireSource=null;
}
/** @returns {void} Update selection actions without editing form fields. */
function editableAxis(axis){return currentView==='native'||currentView==='layer'&&axis!=='y';}
/** Show only the physical operations available in the current editing view. */
function updateEditingContext(){
  const physical=currentView==='native'||currentView==='layer',fields=$('properties').elements;
  if(currentView==='layer'&&selection){
    const blocks=documentIndex().byId;
    selectedLayer=blocks.get(selection).position.y;
    for(const id of selectedIds)if(blocks.get(id).position.y!==selectedLayer)selectedIds.delete(id);
  }
  displayRelations(history.document,selection);
  updateFields(history,selection,currentView);
  if(updateBatch(history.document,selectedIds,currentView))inspectorTab='batch';
  if(inspectorTab==='batch'&&selectedIds.size<2)inspectorTab='runtime';
  $('physical-position').hidden=!physical;fields.namedItem('orientation').closest('label').hidden=!physical;
  $('position-tab').hidden=!physical;if(!physical&&inspectorTab==='initial')inspectorTab='runtime';updateInspectorTab();
  document.querySelector('.axis-buttons').hidden=!physical;$('duplicate-position').hidden=!physical;
  for(const axis of ['x','y','z'])fields.namedItem(axis).readOnly=!editableAxis(axis);
  $('duplicate-form').elements.namedItem('dy').readOnly=currentView==='layer';
  localize($('position-y-caption'),currentView==='layer'?'Y · layer':'Y');
  updateSelectionTools();
}
function workspaceStatus(snapshot){
  const summary=[document.querySelector('[data-view="'+currentView+'"]').textContent];
  const index=documentIndex();
  const blocks=n=>n+' '+tr(n===1?'block':'blocks');
  const selected=selectedIds.size+' '+tr('selected');
  if(currentView==='timeline'){
    summary.push(tr('Step')+' '+$('sim-cursor').value+' / '+$('sim-cursor').max);
    if(snapshot&&!snapshot.railPreview)summary.push(snapshot.time+' '+tr('ticks'));
    if(selection)summary.push(blockReference(index.byId.get(selection)));
  }else if(currentView==='layer'){
    summary.push('Y = '+selectedLayer,blocks(index.floors.get(selectedLayer)?.length??0),selected);
  }else if(currentView==='native'&&selectedIds.size===1){
    const block=index.byId.get(selection),{x,y,z}=block.position;
    summary.push(blockReference(block),'X '+x+'  Y '+y+'  Z '+z);
  }else{
    summary.push(blocks(history.document.blockCount));
    if(currentView==='schematic')summary.push(index.edges.length+' '+tr('links'));
    summary.push(selected);
  }
  $('workspace-status').textContent=summary.join('  ·  ');
}
/** Refresh selection commands for the current view. */
function updateSelectionTools(){
  const locked=selectedLocked();
  $('diagram-tools').hidden=$('symbol-layout').hidden=currentView!=='schematic';
  $('group-selection').disabled=!selectedIds.size;
  $('auto-layout').disabled=currentView!=='schematic'||!history.document.blockCount;
  $('arrange-selection').disabled=currentView!=='schematic'||selectedIds.size<2;
  $('lock-symbols').disabled=currentView!=='schematic'||!selectedIds.size;
  $('lock-symbols').textContent=tr(locked?'Unlock positions':'Lock positions');
  for(const button of $('symbol-layout').children)button.disabled=locked||currentView!=='schematic'||selectedIds.size<(button.id.startsWith('space')?3:2);
  $('focus-selection').disabled=!selection;
  const large=documentIndex().edges.length>300;
  refreshRibbon.context(currentView,selectedIds.size,large&&$('link-detail').getAttribute('aria-pressed')==='true'?'adaptive':large);
  workspaceStatus(simulationUI?.getSnapshot());
  $('selection-count').textContent=`${selectedIds.size} ${tr("selected")}`;
  $('move-selection').hidden=!editableAxis('x');$('move-selection').disabled=!selectedIds.size;
  $('copy-selection').disabled=!selectedIds.size;$('remove').disabled=!selectedIds.size;$('duplicate-selection').disabled=!selectedIds.size;
  $('select-circuit').disabled=!selection;$('clear-selection').disabled=!selectedIds.size;
  for(const b of document.querySelectorAll('[data-nudge]'))b.disabled=!selectedIds.size||!editableAxis(b.dataset.nudge.split(':')[0]);
}
/** @param {string[]} ids Ordered identities. @returns {void} */
function selectMany(ids){if(currentView==='layer')ids=ids.filter(id=>history.document.block(id).position.y===selectedLayer);selectedIds=new Set(ids);selection=ids[0]??null;refreshSelection();nativeView.select(selection,[...selectedIds]);simulationUI?.refresh();}
/** @param {object} block Physical block. @param {number} size CSS icon size. @returns {HTMLElement} Fixed native inventory icon. */
function gameIcon(block,size=40){
  const entry=nativeCatalogue.get(block.type)??{id:block.type,name:String(block.type),iconIndex:null};
  return createBuildIcon(entry,nativeIconSheets,{size});
}
/** @returns {object[]} Native types when available; explicit bootstrap names otherwise. */
function paletteEntries(){
  return nativeCatalogue.size?[...nativeCatalogue.values()]:visualCatalogue().map(e=>({...e,id:e.type,iconIndex:null,blockStyle:0}));
}
/** @param {'palette'|'placed'} mode Library purpose, not an editor for symbol definitions. @returns {void} */
function showLibrary(mode){
  libraryMode=mode;$('selection-library').classList.toggle('hidden',mode!=='selection');$('component-library').classList.toggle('hidden',mode!=='palette');$('placed-library').classList.toggle('hidden',mode!=='placed');
  for(const button of document.querySelectorAll('[data-library]'))markTab(button,button.dataset.library===mode);
}
/** @param {object} payload Read-only installed catalogue and decoded sprite dimensions. @returns {void} */
function onNativeCatalogue(payload){
  if(payload.layerAppearance)layerAppearance=payload.layerAppearance;
  else if(!payload.entries.length)layerAppearance=undefined;
  nativeCatalogue=new Map(payload.entries.map(e=>[e.id,e]));nativeIconSheets=new Map(payload.sheets.map(s=>[s.layer,s]));
  updateBatch(history.document,selectedIds,currentView);
  renderPalette();renderList();renderHeldBlock();updateVisuals(simulationUI?.getSnapshot());
  if(currentView==='layer')renderDiagram();
  if(payload.warnings?.length)status(tr('Some game textures are unavailable. Choose the matching StarMade folder.'));
}
/** @returns {void} Render fixed block types as native inventory thumbnails. */
function renderPalette(){
  const query=$('palette-search').value.trim();
  const priority=[405,666,667,407,406,408,409,410,979,479,668];
  const rank=e=>{const at=priority.indexOf(e.id);return at<0?100:at;};
  const match=palette.prepare(query,history.document.readOnly().blocks,paletteCategory);
  const entries=paletteEntries().filter(e=>matchesBuildCategory(e,paletteCategory)&&match(e))
    .sort((a,b)=>palette.order(a,b)||(Number(Boolean(buildPlacementRestriction(a)))-Number(Boolean(buildPlacementRestriction(b))))||rank(a)-rank(b));
  $('palette-assets-note').classList.toggle('hidden',nativeIconSheets.size>0);
  $('palette-count').textContent=String(entries.length);$('component-palette').replaceChildren();
  for(const entry of entries.slice(0,paletteLimit)){
    const button=document.createElement('button');button.type='button';button.dataset.componentType=String(entry.id);button.setAttribute('aria-pressed',String(entry.id===brushSettings.type&&editTool==='place'));
    const restriction=nativeCatalogue.size?buildPlacementRestriction(entry):null;
    button.disabled=restriction!==null;
    button.setAttribute('aria-label',`${entry.name} #${entry.id}`);
    button.addEventListener('click',()=>safely(()=>chooseBrush(entry.id)));
    $('component-palette').append(palette.row(entry,button,restriction,currentView==='schematic',()=>createBuildIcon(entry,nativeIconSheets,{size:48})));
  }
  $('palette-more').classList.toggle('hidden',entries.length<=paletteLimit);
  $('palette-info').textContent=entries.length?`${Math.min(paletteLimit,entries.length)} ${tr('of')} ${entries.length} ${tr('components. One click selects a brush; it does not create a block.')}`:tr('No matching components.');
}
/** @returns {void} Describe the held block independently of the selected scene object. */
function renderHeldBlock(){
  const entry=paletteEntries().find(e=>e.id===brushSettings.type);
  const label=document.createElement('span');label.textContent=`${entry?.name??'Block'} · #${brushSettings.type}`;
  $('held-block').replaceChildren(gameIcon({type:brushSettings.type},36),label);
  for(const button of document.querySelectorAll('[data-component-type]'))button.setAttribute('aria-pressed',String(Number(button.dataset.componentType)===brushSettings.type&&editTool==='place'));
}
/** @param {number} type Native block type. @param {number} orientation Native orientation. @returns {void} */
function chooseBrush(type,orientation=0){
  const entry=paletteEntries().find(e=>e.id===type);if(!entry)throw new Error('This block is not in the loaded construction catalogue.');
  const restriction=nativeCatalogue.size?buildPlacementRestriction(entry):null;if(restriction)throw new Error(restriction);
  const previous={...brushSettings};brushSettings={...brushSettings,type,orientation};$('brush-orientation').value=String(orientation);
  try{
    if(currentView!=='native')document.querySelector('[data-view="native"]').click();
    showLibrary('palette');setEditTool('place');
  }catch(error){brushSettings=previous;throw error;}
  palette.pick(type);
  status(tr('% selected. Click a face or the work plane to place; right-click for actions. Esc stops placing.').replace('%',entry.name));
}
/** @param {number} step Direction of brush rotation. @returns {void} */
function rotateBrush(step=1){
  const entry=nativeCatalogue.get(brushSettings.type),count=[6,12,24,6,8,8,24][entry?.blockStyle??0]??6;
  $('brush-orientation').value=String((brushSettings.orientation+step+count)%count);setEditTool(editTool);
}
/** @returns {void} Keep mouse actions visible without a tool dropdown. */
function updateToolHint(){
  const first=tr('Click the controller, then its target. Esc cancels.');
  const hints={
    select:tr('Click selects · Ctrl / Shift + click adds · Right-click opens actions · Hold + drag moves · Shift moves vertically · Right drag orbits.'),
    place:tr('Click places · Ctrl / Shift + click selects · Right-click opens actions · % rotates · Arrows and Page Up / Down move the preview · Enter places · Esc stops placing.').replace('%',shortcuts.hint('rotate-brush')),
    connect:wireSource?tr('Source % → click a target. Esc cancels.').replace('%',blockReference(history.document.block(wireSource))):first,
    disconnect:wireSource?tr('Source % → click the target to disconnect. Esc cancels.').replace('%',blockReference(history.document.block(wireSource))):first
  };
  $('tool-hint').textContent=hints[editTool];
  $('brush-controls').classList.toggle('hidden',editTool!=='place'||currentView!=='native');
  document.querySelector('.construction-tools').dataset.mode=editTool;renderHeldBlock();
}
/** @param {string} mode Construction mode; no authoring change occurs. @returns {void} */
function setEditTool(mode){
  clearKeyboardWire();
  let next;
  try{next=constructionToolSettings(mode,brushSettings,$('brush-orientation').value,$('work-layer').value);}
  catch(error){$('brush-orientation').value=String(brushSettings.orientation);$('work-layer').value=String(brushSettings.layer);throw error;}
  nativeView.setTool({mode,...next});brushSettings=next;
  cancelDrag();pan=null;editTool=mode;wireSource=null;updateToolHint();highlight();
}
/** @returns {void} Dismiss transient scene actions without changing the document. */
let contextReturnFocus=null,contextSegment=null;
function closeNativeMenu(restoreFocus=false){contextSegment=null;const menu=$('native-context-menu');menu.classList.add('hidden');menu.replaceChildren();if(restoreFocus&&contextReturnFocus?.isConnected)contextReturnFocus.focus({preventScroll:true});}
/** @param {boolean} value Give the 3D canvas the available viewport. @returns {void} */
function setNativeExpanded(value){
  const next=value&&currentView==='native';if(nativeExpanded===next)return;
  nativeExpanded=next;
  document.body.classList.toggle('native-expanded',nativeExpanded);
  if(!nativeExpanded)document.body.classList.remove('native-palette-open','native-inspector-open');
  $('native-expand').setAttribute('aria-label',tr(nativeExpanded?'Restore layout':'Expand 3D'));
  $('native-expand').setAttribute('aria-pressed',String(nativeExpanded));
  nativeView.sync();
}
/** @param {'palette'|'inspector'} panel Flyout requested in the enlarged layout. @returns {void} */
function toggleNativePanel(panel){
  workspaceLayout.reveal(panel==='palette'?'library':'inspector');
  if(!nativeExpanded){if(panel==='palette')showLibrary('palette');else $('inspector-reference').focus();return;}
  const flag=panel==='palette'?'native-palette-open':'native-inspector-open';
  document.body.classList.toggle(flag);
  document.body.classList.remove(panel==='palette'?'native-inspector-open':'native-palette-open');
  if(panel==='palette'){showLibrary('palette');if(document.body.classList.contains(flag))$('palette-search').focus();}
}
/** @param {string} id Existing controller. @param {'connect'|'disconnect'} mode One directed edge action. @returns {void} */
function startWireFrom(id,mode){setEditTool(mode);wireSource=id;select(id);updateToolHint();highlight();}
/** @param {object} action Raycast target and viewport coordinates. @returns {void} */
function openNativeMenu(action){
  closeNativeMenu();
  contextSegment=action.segment;
  contextReturnFocus=action.trigger??(currentView==='native'?$('native-viewport').querySelector('canvas'):$('diagram'));
  const id=action.blockId&&history.document.readOnly().blocks.some(block=>block.id===action.blockId)?action.blockId:null;
  const edge=action.edgeId?documentIndex().edges.find(item=>item.id===action.edgeId):null;
  const menu=$('native-context-menu');
  const add=(label,run,{danger=false,command=null}={})=>{const button=document.createElement('button');button.type='button';button.setAttribute('role','menuitem');button.textContent=tr(label);if(command){button.dataset.helpAction=command;button.dataset.shortcut=shortcuts.hint(command);button.setAttribute('aria-keyshortcuts',shortcuts.hint(command).replace('Ctrl','Control'));}if(danger)button.classList.add('danger');button.addEventListener('click',()=>{closeNativeMenu(true);safely(run);});menu.append(button);};
  if(edge){
    if($('link-sheets').hidden&&edge.controllerId&&edge.targetId){
      const label=edge.crossReference?'Show cable':'Use cross-references';
      add(label,()=>edit(label,doc=>doc.setCrossReference(edge.id,!edge.crossReference)));
      add('Insert component…',()=>previewSplice(edge,action));
    }
    if(($('link-sheets').hidden||$('link-detail').getAttribute('aria-pressed')==='true')&&!action.reference){
      const pins=edge.waypoints??[];
      if(action.cells){
        const cells=JSON.parse(action.cells);
        add('Move segment',()=>{
          if(action.segment){const {edge,cells,i,offset,wire,svg}=action.segment;segmentEdit={keyboard:true,edge,cells,i,offset,wire,svg};keyboardSegment({});}
          else beginSegment(edge,cells,action);
        });
        if(!edge.route)add('Lock route',()=>edit('Lock route',doc=>doc.setRoute(edge.id,cells)));
      }
      if(edge.route)add('Unlock route',()=>edit('Unlock route',doc=>doc.setRoute(edge.id,null)));
      else add('Add waypoint',()=>{
        setEditTool('select');
        if(action.segment){
          segmentEdit={...action.segment,pins,pin:segmentCentre(action.segment)};
          keyboardSegment({});return;
        }
        waypointEdge={...edge,waypoints:pins};
        $('diagram').classList.add('placing-waypoint');status(tr('Click the next point on the diagram · Esc cancels.'));
      });
      if(pins.length||edge.route){
        if(!edge.route)add('Remove last waypoint',()=>edit('Remove waypoint',doc=>doc.setWaypoints(edge.id,pins.slice(0,-1))));
        add('Automatic route',()=>edit('Automatic route',doc=>doc.setWaypoints(edge.id,[])));
      }
    }
    add('Select endpoints',()=>selectMany([edge.controllerId,edge.targetId].filter(Boolean)));
    add('Cable colour…',()=>editCable(edge));
    add('Disconnect link',()=>edit('Disconnect link',value=>value.disconnect(edge.id)),{danger:true});
    for(const [label,blockId] of [['Inspect source',edge.controllerId],['Inspect target',edge.targetId]])if(blockId)add(label,()=>{workspaceLayout.reveal('inspector');document.body.classList.remove('panels-hidden');select(blockId);document.querySelector('[data-inspector="links"]').click();});
  }else if(id){
    const contextSelection=selectedIds.has(id)?[...selectedIds]:[id];
    add('Select block',()=>{setEditTool('select');select(id);});
    for(const tab of document.querySelectorAll('[data-view]')){
      if(tab.dataset.view!==currentView)add(tr('Show in %').replace('%',tab.textContent),()=>{select(id);tab.click();focusSelection();});
    }
    if(history.document.block(id).type!==479)add(instruments.pinned(id)?'Remove signal probe':'Pin signal probe',()=>instruments.toggle(id));
    if(currentView==='schematic')add(contextSelection.some(isLocked)?'Unlock position':'Lock position',()=>toggleLocks(contextSelection));
    if(currentView==='schematic'){circuitGroups.menu(id,contextSelection,add);annotationMenu(add,id,action);}
    add('Rename reference…',()=>renameReference(id),{command:'rename'});
    add('Inspect block',()=>{setEditTool('select');document.body.classList.remove('panels-hidden');select(id);toggleNativePanel('inspector');});
    if(currentView==='native')add('Use block as brush',()=>{const block=history.document.block(id);chooseBrush(block.type,block.orientation);});
    if(currentView!=='timeline'){
      add('Connect from block',()=>startWireFrom(id,'connect'),{command:'wire'});
      add('Disconnect from block',()=>startWireFrom(id,'disconnect'),{command:'unwire'});
    }
    if(editableAxis('x'))add('Move, rotate, mirror…',()=>{selectMany(contextSelection);$('move-selection').click();});
    add('Copy selection',()=>{selectMany(contextSelection);$('copy-selection').click();},{command:'copy-selection'});
    add(contextSelection.length>1?'Duplicate selection…':'Duplicate block…',()=>{selectMany(contextSelection);$('duplicate-selection').click();},{command:'duplicate-selection'});
    add(contextSelection.length>1?tr('Delete % selected blocks').replace('%',contextSelection.length):'Delete block',()=>{selectMany(contextSelection);$('remove').click();},{danger:true,command:'remove'});
    if(currentView==='native')add('Focus camera on block',()=>nativeView.fit(id));
  }else{
    add('Add a block…',()=>{document.body.classList.remove('panels-hidden');$('add').click();});
    if(currentView==='schematic'){annotationMenu(add,null,action);add('Auto layout',()=>$('auto-layout').click());}
    if(clipboard)add('Paste subcircuit…',()=>$('paste-selection').click(),{command:'paste-selection'});
    add('Fit whole scene',()=>$('fit').click());
    add('Select all blocks',()=>commandDispatcher.execute('select-all'),{command:'select-all'});
  }
  if(editTool!=='select')add('Cancel current action',()=>setEditTool('select'));
  menu.classList.remove('hidden');
  const x=Number.isFinite(action.clientX)?action.clientX:24,y=Number.isFinite(action.clientY)?action.clientY:24;
  menu.style.left=`${Math.max(8,Math.min(x,innerWidth-menu.offsetWidth-8))}px`;
  menu.style.top=`${Math.max(8,Math.min(y,innerHeight-menu.offsetHeight-8))}px`;
  menu.querySelector('button')?.focus({preventScroll:true});
}
function clearKeyboardWire(){
  $('diagram').querySelector('[data-keyboard-wire]')?.remove();
}
$('block-list').addEventListener('keydown',event=>{
  if(!wireSource||!['Enter',' '].includes(event.key)||!event.target.dataset.blockId)return;
  event.preventDefault();
  keepBlockFocus($('block-list'),()=>safely(()=>pickForTool(event.target.dataset.blockId)));
});
for(const surface of [$('diagram'),$('block-list')]){
  surface.addEventListener('focusout',clearKeyboardWire);
  surface.addEventListener('focusin',event=>{
    const target=event.target.closest('[data-block-id]');
    if(!wireSource||!target||target.dataset.blockId===wireSource||event.target.dataset.port==='output')return;
    const label=id=>blockReference(history.document.block(id));
    status(tr(editTool==='connect'?'Connect':'Disconnect')+' · '+label(wireSource)+' → '+label(target.dataset.blockId));
    if(surface===$('diagram'))previewKeyboardWire(surface,wireSource,target);
  });
  surface.addEventListener('contextmenu',event=>{
    event.preventDefault();cancelDrag();pan=null;
    openNativeMenu({reference:event.target.closest('[data-cross-reference]'),cells:event.target.closest('[data-wire]')?.dataset.cells,blockId:event.target.closest('[data-block-id]')?.dataset.blockId,edgeId:event.target.closest('[data-wire],[data-cross-reference]')?.dataset.edgeId??event.target.closest('[data-routing-error]')?.dataset.routingError,clientX:event.clientX,clientY:event.clientY});
  });
  surface.addEventListener('keydown',event=>{
    if(event.key!=='ContextMenu'&&!(event.shiftKey&&event.key==='F10'))return;
    event.preventDefault();
    if(surface===$('diagram')&&segmentEdit?.keyboard){
      const segment=segmentEdit;
      const rect=surface.querySelector('[data-segment-current],[data-keyboard-pin]').getBoundingClientRect();
      openNativeMenu({trigger:surface,segment,cells:segment.wire.dataset.cells,edgeId:segment.edge.id,
        clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2});
      return;
    }
    const rect=event.target.getBoundingClientRect();
    const reference=event.target.closest('[data-cross-reference]');
    openNativeMenu({trigger:event.target,reference,edgeId:reference?.dataset.edgeId,blockId:event.target.closest('[data-block-id]')?.dataset.blockId??selection,clientX:rect.left+24,clientY:rect.top+24});
  });
}
/** @param {string} id Picked physical block identity. @returns {void} */
function pickForTool(id){
  if(editTool==='select'){select(id);return;}
  if(editTool==='connect'||editTool==='disconnect'){
    if(!wireSource){wireSource=id;select(id);highlight();updateToolHint();return;}
    const source=wireSource;
    if(editTool==='connect')edit(`Connect ${blockReference(history.document.block(source))} → ${blockReference(history.document.block(id))}`,value=>value.connect(source,id));
    else{const ids=documentIndex().edges.filter(edge=>edge.controllerId===source&&edge.targetId===id).map(edge=>edge.id);
      if(!ids.length)throw new Error('No directed connection exists from that source to that target.');
      edit(`Disconnect ${blockReference(history.document.block(source))} → ${blockReference(history.document.block(id))}`,value=>ids.reduce((doc,key)=>doc.disconnect(key),value));}
    setEditTool('select');select(id);
  }
}
/** @param {object} action A validated native raycast result; never arbitrary executable code. @returns {void} */
function nativeAction(action){
  if(currentView!=='native')return;
  if(action.mode==='context'){openNativeMenu(action);return;}
  closeNativeMenu();
  if(action.mode==='sample'){
    const block=history.document.block(action.blockId);chooseBrush(block.type,block.orientation);return;
  }
  if(action.mode==='cancel'){setEditTool('select');return;}
  if(action.mode==='move'&&action.ids){
    const from=history.document.block(action.blockId).position,to=action.position;
    edit('Move native selection',value=>moveBlocks(value,action.ids,{x:to.x-from.x,y:to.y-from.y,z:to.z-from.z}));
    selectMany(action.ids);return;
  }
  if(action.mode==='move'){edit('Move native block',value=>value.moveBlock(action.blockId,action.position));select(action.blockId);return;}
  if(action.mode!==editTool)return;
  if(action.mode==='place'){
    const check=inspectPlacement(history.document,action.position);
    if(!check.valid){
      const occupant=history.document.blockAt(action.position);
      if(occupant)rejectedCells.set(history,{id:occupant.id,cell:['x','y','z'].map(axis=>action.position[axis]).join(',')});
      throw new Error(check.message);
    }
    edit('Place native block',value=>{const next=value.addBlock(action.position,action.type),id=next.readOnly().blocks.at(-1).id;return next.updateBlock(id,{orientation:action.orientation});});
    select(history.document.readOnly().blocks.at(-1).id);
  }else if(action.blockId)pickForTool(action.blockId);
}
$('native-expand').addEventListener('click',()=>setNativeExpanded(!nativeExpanded));
$('native-palette-toggle').addEventListener('click',()=>toggleNativePanel('palette'));
$('native-inspector-toggle').addEventListener('click',()=>toggleNativePanel('inspector'));
document.addEventListener('pointerdown',event=>{if(!$('native-context-menu').contains(event.target))closeNativeMenu();});
window.addEventListener('resize',closeNativeMenu);
$('native-context-menu').addEventListener('focusout',event=>{if(!$('native-context-menu').contains(event.relatedTarget))closeNativeMenu();});
$('native-context-menu').addEventListener('keydown',event=>{
  const items=[...$('native-context-menu').querySelectorAll('button')],index=items.indexOf(document.activeElement);
  if(!items.length)return;
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){
    event.preventDefault();items[(index+(event.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
  }else if(event.key==='Home'||event.key==='End'){
    event.preventDefault();items[event.key==='Home'?0:items.length-1].focus();
  }
});
for(const button of document.querySelectorAll('[data-library]'))button.addEventListener('click',()=>showLibrary(button.dataset.library));
for(const button of document.querySelectorAll('[data-category]')){
  markTab(button,button.dataset.category===paletteCategory);
  button.addEventListener('click',()=>{
    paletteCategory=button.dataset.category;paletteLimit=60;
    for(const b of document.querySelectorAll('[data-category]'))markTab(b,b===button);
    renderPalette();
  });
}
$('palette-search').addEventListener('input',()=>{paletteLimit=60;renderPalette();});
$('palette-more').addEventListener('click',()=>{paletteLimit+=60;renderPalette();});
$('palette-load-assets').addEventListener('click',()=>{if(currentView!=='native')document.querySelector('[data-view="native"]').click();$('native-choose').click();});
$('held-block').addEventListener('click',()=>{showLibrary('palette');$('palette-search').focus();});
$('rotate-brush').addEventListener('click',()=>safely(()=>rotateBrush()));
for(const id of ['brush-orientation','work-layer'])$(id).addEventListener('change',()=>safely(()=>setEditTool(editTool)));
$('select-circuit').addEventListener('click',()=>safely(()=>{if(selection)selectMany(connectedBlocks(history.document,selection));}));
function isLocked(id){return documentIndex().byId.get(id)?.locked;}
function selectedLocked(){return [...selectedIds].some(isLocked);}
function toggleLocks(ids){
  const wanted=new Set(ids),release=ids.some(isLocked);
  edit(release?'Unlock positions':'Lock positions',doc=>{
    const data=doc.snapshot();
    for(const block of data.blocks)if(wanted.has(block.id)){
      if(release)delete block.locked;
      else block.locked=true;
    }
    return new LogicDocument(data);
  });
}
$('lock-symbols').onclick=()=>toggleLocks([...selectedIds]);
$('auto-layout').onclick=()=>safely(()=>{edit('Auto layout',doc=>arrangeSymbols(doc));$('fit').click();});
$('arrange-selection').onclick=()=>safely(()=>edit('Arrange selection',doc=>arrangeSymbols(doc,selectedIds)));
function previewSplice(edge,action){
  const origin=history.document,dialog=$('splice-dialog'),picker=$('splice-type'),apply=$('splice-apply'),note=$('splice-note');
  const source=origin.block(edge.controllerId),target=origin.block(edge.targetId);
  const position=action.segment?segmentCentre(action.segment):action.cells?paperPoint($('diagram').querySelector('svg'),action):
    {x:60+(source.layout.x+target.layout.x)/2,y:41+(source.layout.y+target.layout.y)/2};
  $('splice-before').textContent=[source,target].map(blockReference).join(' → ');
  picker.replaceChildren();
  for(const type of inlineTypes){
    const option=document.createElement('option');
    option.value=String(type);option.textContent=blockName(type)+' #'+type;picker.append(option);
  }
  const refresh=()=>{
    apply.disabled=true;
    try{
      const result=insertOnCable(origin,edge.id,Number(picker.value),position);
      const inserted=result.document.block(result.id);
      const blocks=[source,inserted,target];
      $('splice-after').textContent=blocks.map(blockReference).join(' → ');
      const glyphs=blocks.map((block,i)=>{
        const c=schematicContacts(block.type);
        const [input,output]=schematicBodyContacts(block.type);
        const left=i?`M0 21H${input}`:'',right=i<2?`M${output} 21H144m-7 -4l7 4 -7 4`:'';
        return `<g transform="translate(${144*i} 13)" stroke="${i===1?'#79e4b4':'#3b9eff'}"><path d="${left}${right}"/><g transform="translate(20 ${41-c.y})">${schematicSymbol(block.type).markup}</g></g>`;
      });
      $('splice-preview').innerHTML=`<svg viewBox="0 0 408 68" aria-hidden="true" fill="none" stroke-width="2.3" stroke-linejoin="round">${glyphs.join('')}</svg>`;
      note.textContent=tr('One block and two links will replace this link. The new cables use automatic routing.');
      apply.disabled=false;
      apply.onclick=()=>{
        if(history.document!==origin){apply.disabled=true;note.textContent=tr('Project changed. Open the preview again.');return;}
        dialog.close();edit('Insert component',()=>result.document);select(result.id);focusSelection();
      };
    }catch(error){note.textContent=technical(document,error);$('splice-preview').replaceChildren();$('splice-after').textContent='';}
  };
  picker.onchange=refresh;refresh();dialog.showModal();
}
$('splice-cancel').onclick=()=>$('splice-dialog').close();
function editCable(edge){
  const dialog=$('wire-colour-dialog'),picker=$('wire-colour');
  const label=id=>id?blockReference(documentIndex().byId.get(id)):tr('External');
  $('wire-pair').textContent=label(edge.controllerId)+' → '+label(edge.targetId);
  picker.value=edge.colour??schematicWireColour(edge.controllerId??'external:'+edge.id);
  const apply=value=>{dialog.close();edit('Cable colour',doc=>doc.setWireColour(edge.id,value));};
  $('wire-colour-apply').onclick=()=>apply(picker.value);
  $('wire-colour-reset').onclick=()=>apply(null);
  $('wire-colour-cancel').onclick=()=>dialog.close();
  dialog.showModal();
}
for(const button of $('symbol-layout').children){
  button.addEventListener('click',()=>safely(()=>edit(button.textContent,value=>{
    const data=value.snapshot(),axis=['align-row','space-y'].includes(button.id)?'y':'x';
    const blocks=data.blocks.filter(b=>selectedIds.has(b.id)).sort((a,b)=>a.layout[axis]-b.layout[axis]);
    const start=blocks[0].layout[axis],extent=blocks.at(-1).layout[axis]-start;
    const anchor=value.block(selection).layout[axis];
    blocks.forEach((b,i)=>{b.layout[axis]=button.id.startsWith('space')?Math.round(start+i*extent/(blocks.length-1)):anchor;});
    const occupied=new Set();
    for(const {layout:{x,y}} of blocks){
      const key=x+','+y;
      if(occupied.has(key))throw new Error('These positions would overlap. Spread the symbols first.');
      occupied.add(key);
    }
    return new LogicDocument(data);
  })));
}
$('select-all').addEventListener('click',()=>selectMany(history.document.readOnly().blocks.map(block=>block.id)));
$('clear-selection').addEventListener('click',()=>selectMany([]));
for(const button of document.querySelectorAll('[data-nudge]'))button.addEventListener('click',()=>safely(()=>{
  const [axis,step]=button.dataset.nudge.split(':');if(!editableAxis(axis))return;const delta={x:0,y:0,z:0};delta[axis]=Number(step);const ids=[...selectedIds];
  edit(`Move ${ids.length} block(s) ${axis.toUpperCase()} ${step}`,value=>moveBlocks(value,ids,delta));
}));
let movingSelection=false;
const copyForm=$('duplicate-form');
const copyField=name=>copyForm.elements.namedItem(name);
function copySpan(blocks,axis){
  return blocks.reduce((v,b)=>Math.max(v,b.position[axis]),-32768)-blocks.reduce((v,b)=>Math.min(v,b.position[axis]),32767)+2;
}
function prepareCopies(){
  const blocks=[...selectedIds].map(id=>history.document.block(id));
  const number=key=>Number(copyField(key).value);
  const step=(prefix,x,z)=>({x:editableAxis('x')?number(prefix+'x'):x,y:editableAxis('y')?number(prefix+'y'):0,z:editableAxis('z')?number(prefix+'z'):z});
  const width=copySpan(blocks,'x'),depth=copySpan(blocks,'z');
  if(movingSelection){
    const op=$('transform-kind').value,offset=step('d',0,0);
    const document=op?transformBlocks(history.document,[...selectedIds],$('transform-pivot').value,op,offset,nativeCatalogue):
      moveBlocks(history.document,[...selectedIds],offset);
    if(document===history.document)throw new Error('Enter a non-zero offset.');
    return {document,ids:[...selectedIds]};
  }
  const layoutHeight=blocks.reduce((y,b)=>Math.max(y,b.layout.y),-Infinity)-blocks.reduce((y,b)=>Math.min(y,b.layout.y),Infinity);
  return duplicateBlocks(history.document,[...selectedIds],step('d',0,depth),{
    copies:number('copies'),rows:number('rows'),outline:$('copy-outline').checked,rowOffset:step('r',width,0),resetLabels:true,layoutOffset:{x:0,y:layoutHeight+200}
  });
}
function previewCopies(){
  const output=$('copy-preview'),plan=$('copy-plan');
  $('transform-pivot').disabled=!$('transform-kind').value;
  $('copy-outline').disabled=Number(copyField('rows').value)<3||Number(copyField('copies').value)<2;
  $('row-step').hidden=Number(copyField('rows').value)<=1;
  plan.replaceChildren();plan.classList.add('hidden');
  try{
    const result=prepareCopies(),data=result.document.readOnly().blocks;
    const originals=history.document.readOnly().blocks.filter(b=>selectedIds.has(b.id));
    const destinations=movingSelection?data.filter(b=>selectedIds.has(b.id)):data.slice(-result.ids.length);
    const points=originals.concat(destinations);
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const {position:{x,z}} of points){
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(z,top);bottom=Math.max(z,bottom);
    }
    const w=right-left+1,h=bottom-top+1;
    plan.setAttribute('viewBox',[left,top,w,h].join(' '));
    plan.innerHTML=points.map(({position:p},i)=>`<rect x="${p.x+.05}" y="${p.z+.05}" width=".9" height=".9" rx=".08" fill="${i<selectedIds.size?'#8a9bb5':'#3b9eff'}"/>`).join('');
    plan.classList.remove('hidden');
    output.textContent=`${result.ids.length} ${tr(movingSelection?'moved blocks':'new blocks')} · ${tr('X/Z footprint')} ${w} × ${h} · ${data.length} ${tr('total')}`;
    output.classList.remove('error');$('copy-apply').disabled=false;
  }catch(error){
    const collision=error.details?.collision;
    output.textContent=collision?`${tr('Cell occupied by')} ${blockReference(history.document.block(collision.id))} · ${collision.cell}`:technical(document,error);
    output.classList.add('error');$('copy-apply').disabled=true;
  }
}
function openTransform(move){
  if(!selectedIds.size)return;
  movingSelection=move;
  $('copy-title').textContent=tr(move?'Move, rotate or mirror':'Duplicate subcircuit');
  $('copy-apply').textContent=tr(move?'Apply transform':'Create copies');
  copyForm.querySelector('.array-size').hidden=move;
  $('duplicate-position').querySelector('legend').textContent=tr(move?'Move by · cells':'Step between copies · cells');
  const blocks=[...selectedIds].map(id=>history.document.block(id));
  copyForm.reset();
  $('copy-outline').checked=false;
  $('transform-options').hidden=!move;
  $('transform-kind').querySelector('optgroup').disabled=currentView==='layer';
  $('transform-pivot').replaceChildren(...blocks.map(block=>{
    const option=document.createElement('option');option.value=block.id;option.textContent=blockReference(block);
    option.selected=block.id===selection;return option;
  }));
  for(const name of ['dx','dy','rz','ry'])copyField(name).value='0';
  copyField('dz').value=move?'0':String(copySpan(blocks,'z'));copyField('rx').value=String(copySpan(blocks,'x'));
  copyField('ry').readOnly=currentView==='layer';
  const boundary=documentIndex().edges.filter(e=>selectedIds.has(e.controllerId)!==selectedIds.has(e.targetId)).length;
  $('copy-summary').textContent=move?`${blocks.length} ${tr('selected')} · ${tr('All connections and attached data move with the selection.')}`:`${blocks.length} ${tr('selected')} · ${boundary} ${tr('boundary links stay on the original. Each copy keeps its internal links.')}`;
  previewCopies();$('duplicate-dialog').showModal();
}
$('duplicate-selection').addEventListener('click',()=>openTransform(false));
$('move-selection').addEventListener('click',()=>openTransform(true));
copyForm.addEventListener('input',previewCopies);
$('close-duplicate').addEventListener('click',()=>$('duplicate-dialog').close());
copyForm.addEventListener('submit',event=>{event.preventDefault();safely(()=>{
  const result=prepareCopies();
  if(movingSelection){
    edit(`Move ${selectedIds.size} selected blocks`,()=>result.document);$('duplicate-dialog').close();return;
  }
  edit(`Duplicate ${selectedIds.size} selected blocks`,()=>result.document);selectMany(result.ids);$('duplicate-dialog').close();
  status(tr('Created % blocks with initial data; # boundary links were not copied.').replace('%',result.ids.length).replace('#',result.omittedBoundaryLinks));
});});
const projectFields=$('project-form').elements;
const infoFields=['author','version','description'];
$('project-settings').addEventListener('click',()=>{
  const data=history.document.readOnly();
  projectFields.namedItem('projectName').value=data.name;
  for(const key of infoFields)projectFields.namedItem(key).value=data.info?.[key]??'';
  $('project-dialog').showModal();
});
$('close-project').addEventListener('click',()=>$('project-dialog').close());
$('project-form').addEventListener('submit',event=>{
  event.preventDefault();
  safely(()=>{
    edit('Project settings',value=>{
      const data=value.snapshot();
      data.name=projectFields.namedItem('projectName').value;
      const info=Object.fromEntries(infoFields.map(key=>[key,projectFields.namedItem(key).value.trim()]));
      if(Object.values(info).some(Boolean))data.info=info;
      else delete data.info;
      return new LogicDocument(data);
    });
    $('project-dialog').close();
  });
});
window.addEventListener('keydown',event=>{
  const typing=event.target.closest?.('input,textarea,select,[contenteditable="true"]');
  if(document.querySelector('dialog[open]'))return;
  if(event.key==='Escape'){
    if(!$('native-context-menu').classList.contains('hidden')){
      event.preventDefault();
      const resume=contextSegment;
      closeNativeMenu(true);
      if(resume){segmentEdit=resume;keyboardSegment({});}
      return;
    }
    navigation.cancel();cancelDrag();if(editTool!=='select'){event.preventDefault();setEditTool('select');}return;
  }
  if(event.isComposing)return;
  const shortcut=shortcuts.resolve(event);
  if(currentView==='schematic'&&event.target.closest?.('#diagram')&&!event.defaultPrevented&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&
    ((!shortcut&&event.key==='F4')||(segmentEdit?.keyboard&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(event.key)))){
    event.preventDefault();keyboardSegment(event);return;
  }
  if(!event.defaultPrevented&&$('native-context-menu').classList.contains('hidden'))workspaceKey(document,event,shortcut);
  if(event.defaultPrevented)return;
  if(shortcut==='save-project'&&(!typing||shortcuts.hint('save-project')==='Ctrl+S')){event.preventDefault();commandDispatcher.execute(shortcut);return;}
  if(typing)return;
  if(shortcut==='group-selection'&&selectedIds.size&&currentView==='schematic'){
    event.preventDefault();circuitGroups.show();return;
  }
  if(!$('native-context-menu').classList.contains('hidden'))return;
  const command=event.ctrlKey||event.metaKey;
  if(!shortcut&&selectedIds.size&&event.target.closest?.('#diagram,#native-viewport,#block-list')){
    const delta=keyboardDelta(event,currentView,Number($('snap-step').value)||1);
    if(delta){
      event.preventDefault();
      const ids=[...selectedIds];
      const move=currentView==='schematic'?moveSymbols:moveBlocks;
      keepBlockFocus(event.target.closest('#block-list')??$('diagram'),()=>safely(()=>edit(tr('Move selection'),doc=>move(doc,ids,delta))));
      return;
    }
  }
  if(shortcut==='prev-project'||shortcut==='next-project'){
    if(projects.length>1){event.preventDefault();switchProject((activeProject+projects.length+(shortcut==='prev-project'?-1:1))%projects.length);}
  }
  else if(shortcut==='next-problem'||shortcut==='prev-problem'){event.preventDefault();stepProblem(shortcut==='prev-problem');}
  else if(!command&&!event.altKey&&!event.shiftKey&&event.key==='Tab'&&event.target===document.body){event.preventDefault();$('toggle-panels').click();}
  else if(event.key==='?'){event.preventDefault();$('show-help').click();}
  else if(shortcut==='rename'){
    if(selection){event.preventDefault();renameReference(selection);}
  }
  else if(shortcut==='wire'||shortcut==='unwire'){
    const surface=event.target.closest?.('#diagram,#block-list');
    const source=surface?event.target.closest('[data-block-id]')?.dataset.blockId??selection:selection;
    if(source&&currentView!=='timeline'){
      event.preventDefault();
      keepBlockFocus(surface??$('diagram'),()=>startWireFrom(source,shortcut==='unwire'?'disconnect':'connect'));
    }
  }
  else if(shortcut==='sim-prev'||shortcut==='sim-step'||shortcut==='sim-run'){
    if(!event.target.closest?.('button,summary,a,[role=button]')){
      event.preventDefault();
      $(shortcut==='sim-run'&&!$('sim-pause').disabled?'sim-pause':shortcut).click();
    }
  }
  else if(shortcut==='toggle-map'){
    if(currentView==='schematic'){event.preventDefault();$('toggle-map').click();}
  }
  else if(shortcut==='focus-selection'){event.preventDefault();$(currentView==='native'?'native-focus':'focus-selection').click();}
  else if(['native-expand','native-inspector-toggle','native-palette-toggle','rotate-brush','rotate-back'].includes(shortcut)){
    if(currentView==='native'&&!event.repeat){
      event.preventDefault();
      if(shortcut==='rotate-brush'||shortcut==='rotate-back'){
        if(editTool==='place')safely(()=>rotateBrush(shortcut==='rotate-back'?-1:1));
      }else $(shortcut).click();
    }
  }
  else if(shortcut&&shortcut!=='group-selection'){event.preventDefault();commandDispatcher.execute(shortcut);}
  else if(event.key==='Backspace'&&currentView==='native'){event.preventDefault();commandDispatcher.execute('remove');}
  else if(!command&&!event.altKey&&currentView==='native'&&!event.repeat)palette.shortcut(event,brushSettings.type);
});
window.addEventListener('beforeunload',event => { if (projects.some(project=>project.history.dirty)) { event.preventDefault(); event.returnValue = ''; } });

// Small, dismissible command menus retain the existing command buttons and their validation.
const commandMenus=[...document.querySelectorAll('.command-menu')];
for(const menu of commandMenus){
  const summary=menu.querySelector('summary');
  menu.addEventListener('focusout',event=>{if(!menu.contains(event.relatedTarget))menu.open=false;});
  summary.addEventListener('click',()=>{for(const other of commandMenus)if(other!==menu)other.open=false;});
  // A modal restores focus to the control active when it opens. The menu
  // item will be hidden by then, so remember the visible summary instead.
  menu.addEventListener('click',event=>{if(event.target.closest('button')){menu.open=false;summary.focus();}},true);
  menu.addEventListener('keydown',event=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    event.preventDefault();menu.open=true;
    const items=[...menu.querySelectorAll('button:not(:disabled)')],at=items.indexOf(document.activeElement);
    const index=event.key==='Home'?0:event.key==='End'?items.length-1:event.key==='ArrowDown'?(at+1)%items.length:at<0?items.length-1:(at-1+items.length)%items.length;
    items[index]?.focus();
  });
}
document.addEventListener('pointerdown',event=>{for(const menu of commandMenus)if(!menu.contains(event.target))menu.open=false;});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const open=commandMenus.find(menu=>menu.open);
  if(open){event.preventDefault();event.stopPropagation();open.open=false;open.querySelector('summary').focus();}
});
function startLesson(doc){
  openTab(arrangeSymbols(doc));
  workspaceLayout.reveal('inspector');
  document.querySelector('[data-inspector=runtime]').click();
  const session=history;
  return ()=>{
    if(history!==session)return null;
    const frame=simulationUI.getSnapshot(),cycle=simulationUI.getTimelineSnapshot()?.cycle;
    return {
      doc:history.document,view:currentView,pick:Number(selection?.slice(1)),tab:inspectorTab,
      issue:diagnosed.get(session),time:frame?.time,step:frame?.processed,
      period:cycle?.periodTicks,length:cycle?.periodSteps,
      on:n=>frame?.states.find(state=>state.blockId==='n'+n)?.active,
      text:frame?.states.find(state=>state.blockId==='n3')?.text
    };
  };
}
function helpComponent(target){
  const palette=target.closest('[data-component-type],[data-help-type],#add-palette [data-type]');
  if(palette){
    const type=Number(palette.dataset.componentType||palette.dataset.helpType||palette.dataset.type);
    return {type,label:blockName(type)};
  }
  const id=target.closest('[data-block-id]')?.dataset.blockId??target.closest('[data-peer]')?.dataset.peer;
  const block=documentIndex().byId.get(target.closest('#inspector-reference,#native-viewport')?selection:id);
  return block&&{type:block.type,label:blockReference(block)+' · '+blockName(block.type)};
}
const openGuide=installGuides(()=>currentView,id=>shortcuts.hint(id),{readNative,startLesson,download,component:helpComponent});
$('show-help').addEventListener('click',()=>{for(const menu of commandMenus)menu.open=false;hideTooltip();openGuide(document.body);});

// Tooltips describe the action and its shortcut; the button label remains the accessible name.
const tips={
  'save-project':'Save an editable project with its circuit and layout. Ctrl + S',
  'new':'Start an empty project. You will be asked before replacing unsaved work.',
  'open-project':'Open a saved StarMade-Logic project.', 'open-template':'Import a StarMade .smtpl template.',
  'save-template':'Export the physical construction as a StarMade template.',
  'project-settings':'Edit the project name, author, version and description.',
  'demo':'Open a small Display logic example.', 'show-help':'Mouse gestures and keyboard shortcuts. ? or F1',
  'undo':'Undo the last edit. Ctrl + Z', 'redo':'Redo an undone edit. Ctrl + Shift + Z',
  'sim-reset':'Restart from the project’s initial states and clear the recorded playback history.',
  'sim-prev':'Move the playback cursor back one recorded step. No history is deleted.',
  'sim-step':'Read the next step. The simulation starts automatically if needed.',
  'sim-run':'Start the simulation, or resume playback from the current cursor.', 'sim-pause':'Pause playback at the current step.',
  'sim-cursor':'Browse recorded activation steps without changing their history.',
  'fit':'Fit the circuit into the workspace.', 'zoom-in':'Zoom in. You can also use the mouse wheel.',
  'zoom-out':'Zoom out.', 'toggle-panels':'Hide or show the library and inspector to make more room for the circuit.',
  'add':'Choose a block to add.', 'remove':'Delete the selected blocks and their connections. Delete',
  'select-all':'Select every block. Ctrl + A', 'clear-selection':'Clear the current selection.',
  'select-circuit':'Select all blocks connected to the selected block.',
  'duplicate-selection':'Copy the selection with a physical offset. Ctrl + D',
  'svg':'Download the current view as an image.', 'blocks-csv':'Download the block placement table.',
  'links-csv':'Download the connections table.', 'build-dossier':'Download a printable construction document.',
  'sim-export':'Download the recorded simulation events.', 'sim-toggle':'Change the initial input and recalculate the entire signal, including earlier steps.', 'native-focus':'Center the 3D camera on the selection. F',
  'native-choose':'Choose your StarMade folder to load its original textures and models.',
  'native-retry':'Retry loading the game assets.', 'connect':'Connect the selected block to the chosen target.'
};
for(const [id,tip] of Object.entries(tips))$(id).dataset.tooltip=tip;
for(const element of document.querySelectorAll('button[title]')){element.dataset.tooltip??=element.title;element.removeAttribute('title');}
for(const element of document.querySelectorAll('[data-view]'))element.dataset.tooltip={schematic:'Arrange and connect logic symbols.',layer:'Inspect the physical construction one Y layer at a time.',timeline:'Inspect signal changes across recorded activation steps.',native:'Build and inspect your circuit in 3D.'}[element.dataset.view];
let tooltipAnchor=null,tooltipTimer=null;
function hideTooltip(){
  clearTimeout(tooltipTimer);$('workbench-tooltip').classList.add('hidden');
  if(tooltipAnchor){const ids=(tooltipAnchor.getAttribute('aria-describedby')??'').split(' ').filter(id=>id&&id!=='workbench-tooltip');if(ids.length)tooltipAnchor.setAttribute('aria-describedby',ids.join(' '));else tooltipAnchor.removeAttribute('aria-describedby');}
  tooltipAnchor=null;
}
function showTooltip(anchor,immediate=false){
  hideTooltip();tooltipAnchor=anchor;
  tooltipTimer=setTimeout(()=>{
    if(!anchor.isConnected)return;
    const tip=$('workbench-tooltip');tip.textContent=anchor.dataset.tooltip;
    if(anchor.disabled&&anchor.id==='sim-prev')tip.textContent+=' '+tr('Available after the first recorded step.');
    tip.classList.remove('hidden');
    const rect=anchor.getBoundingClientRect(),box=tip.getBoundingClientRect();
    tip.style.left=`${Math.max(8,Math.min(innerWidth-box.width-8,rect.left))}px`;
    tip.style.top=`${rect.bottom+box.height+14>innerHeight?Math.max(8,rect.top-box.height-8):rect.bottom+8}px`;
    anchor.setAttribute('aria-describedby',[(anchor.getAttribute('aria-describedby')??''),'workbench-tooltip'].filter(Boolean).join(' '));
  },immediate?0:350);
}
document.addEventListener('pointerover',event=>{const anchor=event.target.closest?.('[data-tooltip]');if(anchor&&anchor!==tooltipAnchor)showTooltip(anchor);});
document.addEventListener('pointerout',event=>{if(tooltipAnchor?.contains(event.target)&&!tooltipAnchor.contains(event.relatedTarget))hideTooltip();});
document.addEventListener('focusin',event=>{const anchor=event.target.closest?.('[data-tooltip]');if(anchor)showTooltip(anchor,true);});
document.addEventListener('focusout',hideTooltip);
document.addEventListener('pointerdown',hideTooltip);
document.addEventListener('scroll',hideTooltip,true);
document.addEventListener('keydown',event=>{if(event.key==='Escape')hideTooltip();});
window.addEventListener('resize',hideTooltip);
function focusSelection(){
  if(layerPanel.active){zoom=1;layerPanel.zoom(zoom,selection);return;}
  if(networkPanel.active){zoom=1;networkPanel.zoom(zoom,selection);return;}
  if(currentView==='native'){nativeView.fit([...selectedIds]);return;}
  const panel=$('diagram');
  focusPending=panel.hasAttribute('aria-busy');
  if(focusPending)return;
  const nodes=[...panel.querySelectorAll('[data-block-id].multi-selected')];
  for(const frame of panel.querySelectorAll('[data-group-frame]')){
    const group=history.document.readOnly().groups[Number(frame.dataset.groupFrame)];
    if(group.members.every(id=>selectedIds.has(id)))nodes.push(frame);
  }
  if(!nodes.length){status(tr('Selection is not visible in this view.'));return;}
  const bounds=()=>{
    const result={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
    for(const node of nodes){
      const rect=node.getBoundingClientRect();
      result.left=Math.min(result.left,rect.left);result.right=Math.max(result.right,rect.right);
      result.top=Math.min(result.top,rect.top);result.bottom=Math.max(result.bottom,rect.bottom);
    }
    return result;
  };
  const extent=bounds(),area=panel.getBoundingClientRect();
  const fit=.85*zoom*Math.min(area.width/Math.max(1,extent.right-extent.left),area.height/Math.max(1,extent.bottom-extent.top));
  zoom=Math.max(1,Math.min(5,fit));applyZoom();
  const box=bounds();
  panel.scrollTo(panel.scrollLeft+(box.left+box.right-area.width)/2-area.left,
    panel.scrollTop+(box.top+box.bottom-area.height)/2-area.top);
}
$('focus-selection').onclick=focusSelection;
const decorateVision=installVision(document,()=>nativeView.select(selection,[...selectedIds]));
const shortcuts=installShortcuts(document);
const refreshRibbon=installRibbon(window,{hint:shortcuts.hint,status,blocks:()=>history.document.readOnly().blocks.map(block=>({
  id:block.id,label:blockReference(block)+' · '+blockName(block.type)+' #'+block.type+' · '+[block.position.x,block.position.y,block.position.z].join(',')
})),locate:id=>{navigation.remember();select(id);focusSelection();}});
installLanguage(window,()=>{
  timelineView=null;liveLayer=null;layerPanel.stop();
  if(!$('link-sheets').hidden)renderDiagram();
  workspaceLayout.render();
  shortcuts.update();
  updateBatch.relabel();
  updateToolHint();
  for(const editor of terminalEditors)editor.refresh();
  renderPalette();
  refreshRibbon();
  describePorts();
  navigation.refresh();
  circuitGroups.render();
  updateSelectionTools();
  updateFields(history,selection,currentView);
  displayRelations(history.document,selection);
  simulationUI.refresh();
  projectState();
  $('view-scope').textContent=tr(simulationUI.getSnapshot()?'Playback':'Initial state');
  setExportLabel(exportLabel);
});
renderPalette();renderHeldBlock();
render();
safely(()=>nativeView.loadAssets());
safely(async () => {
  if (globalThis.STARMADE_LOGIC_HOST?.offline) { localize($('sdk-status'),'Offline · Decoder 2.5.0 ready · 3D: choose your game folder'); return; }
  const response = await fetch('/api/status'); const result = await response.json(); decoderReady = result.decoder === true;
  localize($('sdk-status'),decoderReady ? result.native3D?'Decoder 2.5.0 ready · SMTPL enabled · Native 3D ready':'Decoder 2.5.0 ready · SMTPL enabled' : 'Packaged Decoder unavailable — check the runtime integrity');
  $('sdk-status').title = technical(document,{message:result.message ?? ''},'E_DEPENDENCY');
  $('save-template').disabled = $('open-template').disabled = !decoderReady;
});

// Simulation is a read-only consumer of authoring snapshots.
simulationUI = createSimulationUI({getDocument:() => history.document,getSelection:() => selection,record:scenarios.record,status,onSnapshot:onSimulationSnapshot,diagramMode:()=>currentView});

/** @param {string} id Stable block identity. @returns {void} Focus the persisted reference field. */
function renameReference(id){
  setEditTool('select');select(id);workspaceLayout.reveal('inspector');document.body.classList.remove('panels-hidden');
  if(nativeExpanded){document.body.classList.add('native-inspector-open');document.body.classList.remove('native-palette-open');}
  const field=$('inspector-reference');field.value=blockReference(history.document.block(id));field.focus();field.select();
}

/** @param {string|null} edge Hovered native relationship. @returns {void} Follow one controller-to-target link without changing selection or playback. */
function highlightWireNetwork(edge){
  const diagram=$('diagram');diagram.classList.toggle('following-wire',edge!==null);
  diagram.querySelector('[data-wire-follow-overlay]')?.remove();
  for(const segment of diagram.querySelectorAll('[data-edge-id]')){
    segment.classList.toggle('followed-wire',segment.dataset.edgeId===edge);
    if(segment.dataset.edgeId!==edge||!segment.hasAttribute('data-wire'))continue;
    // Shared trunks are painted more than once. Follow the complete native pair
    // above the other halos, without changing bridge ownership or SVG order.
    const overlay=document.createElementNS('http://www.w3.org/2000/svg','path');
    for(const name of ['d','stroke','fill','stroke-linecap','stroke-linejoin'])overlay.setAttribute(name,segment.getAttribute(name));
    const colour=segment.style.getPropertyValue('--net-colour');
    if(colour)overlay.setAttribute('stroke',colour);
    overlay.setAttribute('data-wire-follow-overlay','true');overlay.setAttribute('stroke-width','4');overlay.setAttribute('pointer-events','none');
    segment.parentNode.insertBefore(overlay,segment.parentNode.querySelector('[data-wire-arrow],[data-block-id]'));
  }
}
$('diagram').addEventListener('pointerover',event=>{
  const wire=event.target.closest('[data-wire],[data-cross-reference]');if(wire)highlightWireNetwork(wire.dataset.edgeId);
});
$('diagram').addEventListener('pointerout',event=>{
  if(event.target.closest('[data-wire],[data-cross-reference]')&&!event.relatedTarget?.closest?.('[data-wire],[data-cross-reference]'))highlightWireNetwork(null);
});
$('diagram').addEventListener('pointerleave',()=>highlightWireNetwork(null));

installPlans(openTab,safely);
