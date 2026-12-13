import {formatted,technical,translate} from './language.js';
/**
 * @fileoverview Automatically record a bounded simulation in a disposable worker.
 * Playback only moves a cursor through immutable recorded states. An electrical
 * edit or explicit user input replaces the forecast; layout edits preserve it.
 */
'use strict';
import { blockBehavior,simulationFingerprint } from '/src/index.js';
import { blockReference } from '/src/visual/BlockReference.js';
import { manualActivation } from '/src/simulation/BehaviorRegistry.js';
import { NODE_WIDTH, NODE_HEIGHT } from '/src/export/ConstructionPlan.js';

/** @param {object} host Authoring callbacks shared by all views. @returns {object} Playback and forecast lifecycle. */
export function createSimulationUI(host) {
  const $ = id => document.getElementById(id),tr=key=>translate(document,key);
  let worker = null, epoch = 0, analysisTimer = null, timer = null;
  let fingerprint = null, snapshot = null, latest = null, frames = [], cursor = 0;
  let running = false, calculating = false, cycle = null, start = 'idle';
  const inputs = new Map();
  const breakpoints = new Map(), trace = new Map();

  /** Stop playback while retaining the complete generated signal. */
  function pause() { running = false; clearTimeout(timer); timer = null; renderControls(); }
  /** Cancel obsolete generation before its responses can reach any view. */
  function cancel() { epoch++; clearTimeout(analysisTimer); analysisTimer = null; worker?.terminate(); worker = null; calculating = false; }
  /** Generate immediately after the edit debounce, without requiring Play. */
  function generate(action = 'idle',target = 0) {
    pause(); cancel(); trace.clear(); frames = []; cursor = 0; snapshot = latest = null;
    cycle = null; start = action;
    if (host.getDocument().blockCount === 0) { refresh(); return; }
    calculating = true; const generation = epoch;
    analysisTimer = setTimeout(() => {
      try {
        const prediction = new Worker(globalThis.STARMADE_LOGIC_HOST?.workerUrl ?? '/web/simulation-worker.js',{type:globalThis.STARMADE_LOGIC_HOST?.workerType ?? 'module'});
        worker = prediction;
        prediction.addEventListener('message',event => {
          if (generation !== epoch || event.data.epoch !== generation) return;
          if (event.data.error) { fail(technical(document,event.data.error,'E_WORKER')); return; }
          frames.push(...event.data.frames);
          for (const frame of event.data.frames) for (const entry of frame.trace) trace.set(entry.event,entry);
          cycle = event.data.analysis;
          calculating = cycle.status === 'running';
          if (target !== null && (frames.length > target || !calculating)) { cursor = Math.min(target,Math.max(0,frames.length-1)); target = null; }
          latest = frames.length ? {...frames.at(-1),trace:[...trace.values()],traceOmittedFromSnapshot:0} : null; snapshot = frames[cursor];
          if (calculating) prediction.postMessage({op:'analyze',epoch:generation});
          else { prediction.terminate(); worker = null; }
          refresh();
          if (start !== 'idle' && frames.length > 0) {
            const action = start; start = 'idle'; running = action === 'play'; stepForward();
          }
        });
        prediction.addEventListener('error',event => { if (generation === epoch) fail(technical(document,{message:event.message || 'Unable to generate simulation.'},'E_WORKER')); });
        prediction.postMessage({op:'analyze',epoch:generation,project:host.getDocument().readOnly(),stimuli:[...inputs.values()]});
      } catch (error) { fail(technical(document,error,'E_WORKER')); }
    },150);
    refresh();
  }
  /** @param {string} message Worker failure. */
  function fail(message) { pause(); cancel(); cycle = null; host.status(`E_WORKER: ${message}`,true); refresh(); }
  /** Only genuine manual inputs may rebuild the forecast. @param {boolean} active Desired input. */
  function activate(active) {
    const id = host.getSelection(); if (!id) return;
    const mode = manualActivation(host.getDocument().block(id).type);
    if (!mode || (mode === 'pulse' && !active)) return;
    applyOverride({blockId:id,active});
  }
  /** Toggle the selected cursor state; momentary buttons always receive a press. */
  function toggle() {
    const id = host.getSelection(); if (!id) return;
    const current = snapshot?.states.find(state=>state.blockId === id);
    activate(manualActivation(host.getDocument().block(id).type) === 'pulse' || !current?.active);
  }
  /** Recompute the entire signal from one initial override per block. @param {object} input Explicit user action. */
  function applyOverride(input) {
    if (calculating || !snapshot || snapshot.status === 'blocked' || snapshot.status === 'fault') return;
    host.record?.(input,snapshot.time);
    inputs.set(input.blockId,{...input,afterStep:0}); generate('idle',Math.max(cursor,inputs.size));
  }
  /** @returns {void} Continue playback without executing the simulator. */
  function schedule() { clearTimeout(timer); if (running) timer = setTimeout(stepForward,320); }
  /** Move one recorded event, wrapping only automatic playback at a proven cycle. */
  function matchesCondition(condition,event){
    if(condition==='any')return true;
    if(condition==='on'||condition==='off')return event.after.active===(condition==='on');
    if(event.before.active===event.after.active)return false;
    return condition==='change'||condition===(event.after.active?'rise':'fall');
  }
  function stepForward() {
    if (frames.length === 0) { if (!calculating) generate('step'); return; }
    let next = cursor+1;
    if (next >= frames.length) {
      if (running && cycle?.status === 'cycle') next = cycle.transientSteps;
      else { if (calculating) { renderControls(); schedule(); } else pause(); return; }
    }
    const target = frames[next].trace.at(-1)?.blockId;
    if (running && breakpoints.has(target) && matchesCondition(breakpoints.get(target),frames[next].trace.at(-1))) { pause(); host.status(tr('Breakpoint reached before replay. Step once to inspect the event.')); return; }
    cursor = next; snapshot = frames[cursor]; refresh(); schedule();
  }
  /** Move the cursor without removing generated steps. */
  function stepBack() { pause(); if (cursor > 0) { cursor--; snapshot = frames[cursor]; refresh(); } }
  /** @param {number} index Recorded event index. */
  function seek(index) { if (!Number.isInteger(index) || index < 0 || index >= frames.length) { renderControls(); return; } pause(); cursor = index; snapshot = frames[cursor]; refresh(); }
  /** Recalculate on electrical edits, keeping layout and reference edits cheap. */
  function invalidate() {
    const identity = simulationFingerprint(host.getDocument());
    if (identity !== fingerprint) { fingerprint = identity; inputs.clear(); generate(); }
    else refresh();
  }
  /** Export the generated history, independently of the playback cursor. */
  function saveTrace() {
    if (!latest) return;
    const result = {format:'starmade-logic-trace',schemaVersion:2,timeUnit:'server-tick',...latest,cycle,trace:latest.trace};
    const url = URL.createObjectURL(new Blob([JSON.stringify(result,null,2)+'\n'],{type:'application/json'}));
    const link = document.createElement('a'); link.href = url; link.download = 'circuit.simulation-trace.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000); host.status(tr('Generated simulation trace exported.'));
  }
  /** Synchronize controls with the cursor and genuine manual input capabilities. */
  function renderControls() {
    const selected = host.getSelection(), block = selected ? host.getDocument().block(selected) : null;
    const behavior = block ? blockBehavior(block.type) : null;
    const mode = block ? manualActivation(block.type) : null;
    const current = snapshot?.states.find(state => state.blockId === selected);
    const usable = snapshot && snapshot.status !== 'blocked' && snapshot.status !== 'fault';
    const canNext = cursor < frames.length-1;
    $('sim-toggle').hidden = !mode;
    $('sim-toggle').disabled = !mode || !usable || calculating;
    $('sim-toggle').textContent = translate(document,mode === 'pulse' ? 'Press' : current?.active ? 'Turn OFF' : 'Turn ON');
    $('sim-toggle').setAttribute('aria-pressed',String(Boolean(current?.active)));
    $('sim-toggle').title = tr('Change the initial input and recalculate the entire signal, including earlier steps.');
    $('display-runtime').hidden = behavior?.kind !== 'display';
    $('sim-prev').disabled = cursor === 0 || running;
    $('sim-step').disabled = !canNext || running;
    $('sim-run').disabled = running || (!canNext && cycle?.status !== 'cycle');
    $('sim-pause').disabled = !running;
    $('sim-breakpoint').disabled = !selected;
    $('sim-breakpoint').checked = breakpoints.has(selected);
    $('break-condition').hidden=!breakpoints.has(selected);
    $('break-condition').value=breakpoints.get(selected)??'any';
    $('sim-export').disabled = !latest;
    $('sim-text-send').disabled = !usable || calculating || behavior?.kind !== 'display';
    $('sim-cursor').max = String(Math.max(0,frames.length-1)); $('sim-cursor').value = String(cursor); $('sim-cursor').disabled = frames.length < 2;
    $('sim-cursor').style.setProperty('--played',100*cursor/Math.max(1,frames.length-1)+'%');
    $('coach-position').textContent=snapshot?cursor+' / '+(frames.length-1)+(snapshot.railPreview?'':' · '+snapshot.time+' ticks'):'';
    $('sim-time').textContent = snapshot ? `${tr('Step')} ${cursor} · ${frames.length-1} ${tr('recorded')} · ${snapshot.railPreview ? tr('tick — · untimed rail contact') : `${snapshot.time} ${tr('ticks ingame')}`}` : tr('Generating signal…');
    const period = cycle?.status === 'cycle' ? ` · ${cycle.transientSteps} ${tr('startup')} + ${cycle.periodSteps} ${tr('steps/cycle')}` : cycle?.status === 'stable' ? ' · '+tr('awaiting input') : cycle?.status === 'limit' ? ' · '+tr('cycle search limit') : '';
    $('sim-time').textContent += period;
    document.querySelector('.simulation-readout').title = $('sim-time').textContent;
    $('sim-cursor').title = tr('Move through the generated signal without changing its history.');
    $('sim-status').textContent = translate(document,calculating ? 'Calculating' : running ? 'Playing' : snapshot?.status ?? 'Ready');
    $('sim-warning').textContent = snapshot?.railPreview ? tr('Rail steps advance contacts manually. They do not measure physical speed or clock frequency.') : tr('Signal calculated automatically. Play moves the cursor through the recorded result.');
    $('runtime-active').textContent = current ? (current.active ? 'ON' : 'OFF') : '—';
    $('runtime-active').title = $('sim-time').textContent;
    $('runtime-identity').textContent = block ? `${blockReference(block)} · ${behavior.name}` : tr('No block selected');
    $('runtime-text').value = current?.text ?? '';
    $('runtime-text-presence').textContent = current ? current.text === null ? tr('No runtime text record') : tr('Current raw text — not rendered glyphs') : tr('No runtime text');
    $('runtime-variables').textContent = JSON.stringify(snapshot?.displayVariables ?? {},null,2);
    if (document.activeElement !== $('sim-text-input')) $('sim-text-input').value = current?.text ?? '';
    $('sim-behavior').textContent = behavior ? behavior.reason || tr('Supported by the source-derived event model.') : tr('Select a block to inspect its behavior.');
    $('sim-breakpoint-label').classList.toggle('active-breakpoint',breakpoints.has(selected));
  }
  /** @returns {void} Decorate, but never serialize, transient signal states and spatial dependencies. */
  function decorateDiagram() {
    const svg = $('diagram').querySelector('svg'); if (!svg || host.diagramMode?.() !== 'schematic') return;
    const states = new Map((snapshot?.states ?? []).map(state => [state.blockId,state]));
    const initial = new Map(host.getDocument().readOnly().blocks.map(block => [block.id,block.active]));
    for (const node of svg.querySelectorAll('[data-block-id]')) {
      const state = states.get(node.dataset.blockId);
      if (!initial.has(node.dataset.blockId)) continue;
      const active = state?.active ?? initial.get(node.dataset.blockId);
      node.classList.toggle('sim-on',active);
      node.classList.toggle('sim-off',!active);
    }
    const caption = svg.querySelector('[data-diagram-caption]');
    if (caption && svg.dataset.routingDetail !== 'overview') caption.textContent = tr('Controller → target · Arrows show direction · Crossings do not connect');
    svg.querySelectorAll('[data-spatial-overlay]').forEach(node => node.remove());
    if (!snapshot || svg.dataset.routingDetail==='overview') return;
    const seen = new Set();
    for (const link of snapshot.analysis.displayLinks) {
      const key = `${link.sourceId}>${link.triggerId}`; if (seen.has(key)) continue; seen.add(key);
      const target = host.getDocument().block(link.triggerId).layout;
      const badge = document.createElementNS('http://www.w3.org/2000/svg','circle');
      badge.setAttribute('data-spatial-overlay','true'); badge.setAttribute('cx',String(target.x+NODE_WIDTH-9));badge.setAttribute('cy',String(target.y+NODE_HEIGHT+8));
      badge.setAttribute('r','3');badge.setAttribute('fill','#eebd77');
      const title = document.createElementNS('http://www.w3.org/2000/svg','title');
      title.textContent = `Display text source ${link.sourceId} is physically adjacent to ${link.triggerId}.`;
      badge.append(title);svg.append(badge);
    }
  }
  /** @returns {void} Rebuild bounded trace and diagnostic lists using text-only DOM APIs. */
  function renderTrace() {
    $('sim-diagnostics').replaceChildren(); $('sim-trace').replaceChildren();
    for (const cycle of (snapshot?.analysis.rail?.cycles ?? [])) {
      const line = document.createElement('p'); line.textContent = formatted(document,'Rail route: % (derived from block orientations).',[...cycle,cycle[0]].join(' → '));
      $('sim-diagnostics').append(line);
    }
    for (const controller of (snapshot?.analysis.rail?.controllers ?? [])) {
      const line = document.createElement('p');
      line.textContent = formatted(document,'Rail speed %: %/% activation modules active initially; % linked rails. Dock speed and signal frequency are not determined here.',controller.id,controller.activeActivators,controller.activators,controller.railIds.length);
      $('sim-diagnostics').append(line);
    }
    for (const diagnostic of (snapshot?.analysis.diagnostics ?? []).slice(0,50)) {
      const line = document.createElement('p'); line.textContent = `${diagnostic.code}: ${technical(document,diagnostic)}`;
      line.classList.toggle('error',diagnostic.severity === 'error'); $('sim-diagnostics').append(line);
    }
    for (const entry of (snapshot?.trace ?? []).slice(-30).reverse()) {
      const line = document.createElement('li');
      const writes = entry.writes.slice(0,3).map(write => `${write.sourceId} → ${write.blockId}: ${JSON.stringify(write.after.slice(0,120))}${write.after.length > 120 ? '…' : ''}`).join('; ')+(entry.writes.length > 3 ? `; +${entry.writes.length-3} ${tr('more writes')}` : '');
      line.textContent = `${entry.at} ${tr('ticks')} · #${entry.event} ${entry.blockId} · ${entry.kind} · ${entry.before.active ? 'ON' : 'OFF'} → ${entry.after.active ? 'ON' : 'OFF'}${writes ? ` · ${writes}` : ''}`;
      line.title = formatted(document,'Cause: %; edge: %',entry.cause ?? tr('testbench'),entry.edgeId ?? tr('none'))+`${entry.diagnostics.length ? '\n'+entry.diagnostics.map(item => technical(document,item)).join('\n') : ''}`;
      if (entry === snapshot.trace.at(-1)) line.setAttribute('aria-current','step');
      $('sim-trace').append(line);
    }
    $('sim-trace-info').textContent = snapshot ? formatted(document,'Step % of % · all playback steps retained · % trace records omitted.',cursor,frames.length-1,snapshot.droppedTrace) : tr('The causal trace appears after processing events.');
  }
  /** Refresh every view from the same playback cursor. */
  function refresh() { renderControls(); decorateDiagram(); renderTrace(); host.onSnapshot?.(snapshot); }
  $('sim-reset').addEventListener('click',() => { inputs.clear(); generate(); });
  $('sim-toggle').addEventListener('click',toggle);
  $('sim-prev').addEventListener('click',stepBack);
  $('sim-step').addEventListener('click',stepForward);
  $('sim-cursor').addEventListener('input',event => seek(Number(event.target.value)));
  $('sim-run').addEventListener('click',() => { if (!frames.length) { generate('play'); return; } running = true; stepForward(); });
  $('sim-pause').addEventListener('click',pause);
  $('sim-breakpoint').addEventListener('change',() => { const id = host.getSelection(); if (!id) return; if ($('sim-breakpoint').checked) breakpoints.set(id,'any'); else breakpoints.delete(id); renderControls(); });
  $('break-condition').onchange=()=>breakpoints.set(host.getSelection(),$('break-condition').value);
  $('sim-text-send').addEventListener('click',() => {
    const id = host.getSelection(); if (!id || host.getDocument().block(id).type !== 479) return;
    applyOverride({blockId:id,text:$('sim-text-input').value});
  });
  $('sim-export').addEventListener('click',saveTrace);
  function savePlayback(){
    return {inputs:[...inputs],breakpoints:[...breakpoints],cursor};
  }
  function resume(playback){
    inputs.clear();breakpoints.clear();
    for(const [id,value] of playback.inputs)inputs.set(id,value);
    for(const [id,condition] of playback.breakpoints)breakpoints.set(id,condition);
    fingerprint=simulationFingerprint(host.getDocument());
    generate('idle',playback.cursor);
  }
  invalidate(); return {seek,savePlayback,resume,refresh,invalidate,activate,toggle,dispose:() => { pause(); cancel(); fingerprint = null; breakpoints.clear(); },getSnapshot:()=>snapshot,
    getTimelineSnapshot:()=>latest ? {...latest,cycle,cursor:snapshot.processed} : null};
}
