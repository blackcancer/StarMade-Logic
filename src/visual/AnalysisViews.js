/**
 * @fileoverview
 * Portable 2D layer plans and causal event timelines for StarMade-Logic.
 *
 * Layer plans use physical coordinates and supplied native face textures. They
 * are not a native 3D renderer. Timeline columns retain event ordering, including
 * distinct events at the same ideal timestamp; missing trace history is unknown,
 * never guessed. Construction exports default to initial document state.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.4
 * @module AnalysisViews
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';
import { requireCondition } from '../core/LogicError.js';
import { escapeXml } from '../export/ConstructionPlan.js';
import {blockReference} from './BlockReference.js';
import { visualCatalogue } from './BlockVisualRegistry.js';
export const TIMELINE_STEP=76;
const blockNames=new Map(visualCatalogue().map(entry=>[entry.type,entry.name]));

/** @typedef {{blockId:string,active:boolean}} ActiveState */
/** @typedef {{event:number,dispatchIndex?:number,at:number,blockId:string,before:{active:boolean},after:{active:boolean}}} TraceEvent */
/** @typedef {{states:ActiveState[],trace:TraceEvent[],droppedTrace:number,traceOmittedFromSnapshot?:number,cursor?:number}} TraceSnapshot */

/**
 * Enumerate occupied Y layers without changing the authoring document.
 * @param {LogicDocument} document Authoring data.
 * @returns {number[]} Unique ascending layer coordinates.
 */
export function physicalLayers(document) {
  requireCondition(document instanceof LogicDocument,'E_FORMAT','Layer plans require a LogicDocument.');
  return [...new Set(document.readOnly().blocks.map(block => block.position.y))].sort((a,b)=>a-b);
}

/** Render the state-dependent contents shared by live layers and standalone SVG. */
const original=key=>key;
export function layerCell(block,active,appearance,plane=block.position.y,tr=original){
    const layer=block.position.y;
    const face=appearance?.(block,active),name=face?.name ?? blockNames.get(block.type) ?? 'Unknown block';
    const reference=blockReference(block);
    const caption=`${reference} · ${name} #${block.type}`;
    const shortName=name.length>24 ? name.slice(0,23)+'…' : name;
    // Portable SVG exports only accept embedded PNGs, never executable or remote URLs.
    const image=face?.image && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(face.image) ? face.image : null;
    if(plane!==layer){
      const above=layer>plane,color=above?'#3b9eff':'#c5ad89',label='Y '+layer+' · '+caption;
      const markup=`<rect width="38" height="70" rx="4" fill="#0e1117" stroke="${color}" stroke-dasharray="3 2"/>
        <text x="19" y="13" text-anchor="middle" fill="${color}" font-size="12">${above?'Y+1':'Y−1'}</text>
        ${image?`<image opacity="0.55" data-block-texture="${face.textureId}" x="2" y="17" width="34" height="34" href="${image}"/>`:`<text x="19" y="40" text-anchor="middle" fill="#8a9bb5" font-size="12">#${block.type}</text>`}
        <text x="19" y="64" fill="#e2e8f0" text-anchor="middle" font-size="9">${escapeXml(reference.slice(0,6))}</text>`;
      return {caption:label,markup};
    }
    const markup=[
      `<rect data-node-frame="true" x="4" y="4" width="172" height="172" rx="6" fill="#141921" stroke="#2a3d55"/>`,
      image ? `<image data-block-texture="${face.textureId}" x="42" y="12" width="96" height="96" href="${image}"/>` : '<rect data-texture-unavailable="true" x="42" y="12" width="96" height="96" fill="#2a3d55"/><text x="90" y="70" text-anchor="middle" fill="#8a9bb5" font-size="30">?</text>',
      `<text x="90" y="130" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="13">${escapeXml(reference)}</text>`,
      `<text x="90" y="152" text-anchor="middle" fill="#8a9bb5" font-family="sans-serif" font-size="10">${escapeXml(shortName)} #${block.type}</text>`,
      `<title>${escapeXml(caption)} · ${active ? 'ON' : 'OFF'} · (${block.position.x},${layer},${block.position.z})${image ? '' : ' · '+escapeXml(tr('Texture unavailable: choose the game folder'))}</title>`].join('\n');
    return {caption,markup};
}

/** Keep neighbouring faces outside the central texture and out of hit testing. */
export function neighbourGroup(block,active,plane,x,y,face){
  return `<g data-adjacent="${block.position.y}" data-neighbour="${escapeXml(block.id)}" data-active="${active}" pointer-events="none" transform="translate(${x+(block.position.y>plane?136:6)},${y+6})" aria-label="${escapeXml(face.caption)}">${face.markup}</g>`;
}

/**
 * Render a physical X/Z slice using embedded native textures, with a numeric fallback when assets are unavailable.
 * @param {LogicDocument} document Authoring document.
 * @param {{tr?:(key:string)=>string,layer?:number,adjacent?:boolean,states?:readonly ActiveState[],appearance?:(block:object,active:boolean)=>{name:string,textureId:number,image:string|null}|null}} [options={}] Layer and optional read-only live overlay.
 * @returns {string} Self-contained SVG. Passing states makes this a live debug view.
 * @throws {import('../core/LogicError.js').LogicError} For invalid data or drawing budgets.
 */
export function exportLayerSvg(document,{layer=physicalLayers(document)[0] ?? 0,adjacent=false,states,appearance,tr=original}={}) {
  requireCondition(Number.isSafeInteger(layer),'E_RANGE','Layer must be an integer.');
  const blocks=document.readOnly().blocks.filter(block=>block.position.y===layer);
  const neighbours=adjacent?document.readOnly().blocks.filter(block=>Math.abs(block.position.y-layer)===1):[];
  const visible=[...blocks,...neighbours];
  requireCondition(visible.length<=5000,'E_LIMIT','Layer view exceeds the 5000-block budget.');
  const live=new Map((states ?? []).map(state=>[state.blockId,state.active]));
  const minX=Math.min(0,...visible.map(b=>b.position.x)),maxX=Math.max(3,...visible.map(b=>b.position.x));
  const minZ=Math.min(0,...visible.map(b=>b.position.z)),maxZ=Math.max(1,...visible.map(b=>b.position.z));
  requireCondition(maxX-minX<=1024 && maxZ-minZ<=1024,'E_LIMIT','Layer span exceeds 1024 cells; isolate a smaller construction area.');
  const cell=180,originX=70,originY=108,width=(maxX-minX+1)*cell+140,height=(maxZ-minZ+1)*cell+180;
  const out=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(tr('Physical layer'))} ${layer}">`,
    `<title>${escapeXml(document.name)} — ${escapeXml(tr('physical layer'))} Y=${layer}</title>`,
    `<defs><pattern id="layer-grid" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" x="${originX}" y="${originY}"><path d="M${cell} 0H0V${cell}" fill="none" stroke="#2a3d55" stroke-width="1"/></pattern></defs>`,
    `<rect width="${width}" height="${height}" fill="#0e1117"/>`,
    `<text x="30" y="36" fill="#e2e8f0" font-family="sans-serif" font-size="20">${escapeXml(document.name)} / Y = ${layer}</text>`,
    `<text x="30" y="65" fill="#8a9bb5" font-family="sans-serif" font-size="12">X → / Z ↓ · ${blocks.length} ${escapeXml(tr('blocks'))} · ${escapeXml(tr(states ? 'LIVE overlay — not a construction export' : 'INITIAL authoring state'))}</text>`,
    `<rect x="${originX}" y="${originY}" width="${width-140}" height="${height-180}" fill="url(#layer-grid)"/>`];
  const activeXs=[...new Set(visible.map(b=>b.position.x))],activeZs=[...new Set(visible.map(b=>b.position.z))];
  for(const x of activeXs) out.push(`<text x="${originX+(x-minX+.5)*cell}" y="96" fill="#8a9bb5" font-family="monospace" font-size="13" text-anchor="middle">X ${x}</text>`);
  for(const z of activeZs) out.push(`<text x="55" y="${originY+(z-minZ+.5)*cell}" fill="#8a9bb5" font-family="monospace" font-size="13" text-anchor="end">${z}</text>`);
  for(const block of blocks) {
    const x=originX+(block.position.x-minX)*cell,y=originY+(block.position.z-minZ)*cell,active=live.get(block.id) ?? block.active;
    const {caption,markup}=layerCell(block,active,appearance,layer,tr);
    out.push(`<g data-block-id="${escapeXml(block.id)}" data-active="${active}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="${escapeXml(caption)}">`,
      markup+'</g>');

  }
  // Keep the centre clear for the editable block and its reference. Corner
  // tags can coexist at the same X/Z without intercepting the active layer.
  for(const block of neighbours){
    const x=originX+(block.position.x-minX)*cell,y=originY+(block.position.z-minZ)*cell;
    const value=live.get(block.id)??block.active;
    out.push(neighbourGroup(block,value,layer,x,y,layerCell(block,value,appearance,layer,tr)));
  }
  out.push('</svg>');return out.join('\n');
}

/**
 * Compute ordered boolean rows with explicit unknown values for missing history.
 * @param {LogicDocument} document Initial states and stable identities.
 * @param {TraceSnapshot|null} snapshot Retained simulation history, never authoring data.
 * @param {number} [maximum=80] Maximum visible event columns after the baseline.
 * @param {string[]} [lanes] Ordered lane subset.
 * @returns {{columns:{event:number|null,at:number,label:string}[],rows:{id:string,label:string,values:(boolean|null)[]}[],omitted:number}}
 */
export function timelineData(document,snapshot,maximum=80,lanes) {
  requireCondition(document instanceof LogicDocument,'E_FORMAT','Timeline requires a LogicDocument.');
  requireCondition(Number.isInteger(maximum)&&maximum>0&&maximum<=500,'E_RANGE','Timeline budget must be in [1,500].');
  const blocks=lanes?lanes.map(id=>document.block(id)):document.readOnly().blocks;
  requireCondition(blocks.length<=100,'E_LIMIT','Timeline supports 100 blocks; select a smaller circuit.');
  const trace=snapshot?.trace ?? [], drop=(snapshot?.droppedTrace ?? 0)+(snapshot?.traceOmittedFromSnapshot ?? 0);
  const skip=Math.max(0,trace.length-maximum);
  const before=new Map(blocks.map(block=>[block.id,drop ? /** @type {boolean|null} */(null) : block.active]));
  let lastDispatch = drop ? null : 0;
  /** @param {TraceEvent} event Retained record. @returns {void} */
  function apply(event) {
    if ((event.dispatchIndex !== undefined && lastDispatch !== null && event.dispatchIndex > lastDispatch+1)
        || (drop>0 && event.dispatchIndex===undefined)) for(const id of before.keys())before.set(id,null);
    before.set(event.blockId,event.after.active);lastDispatch=event.dispatchIndex ?? null;
  }
  for(const event of trace.slice(0,skip)) apply(event);
  const firstTime=skip>0 ? trace[skip-1].at : 0;
  const columns=[{event:/** @type {number|null} */(null),at:firstTime,label:drop+skip ? 'retained baseline' : 'initial'}];
  const rows=blocks.map(block=>({id:block.id,label:blockReference(block),values:[before.get(block.id)]}));
  for(const event of trace.slice(skip)) {
    apply(event);
    columns.push({event:event.event,at:event.at,label:`#${event.event}`});
    for(const row of rows) row.values.push(before.get(row.id));
  }
  return {columns,rows,omitted:drop+skip};
}

/**
 * Page by recorded dispatch position, preserving the prefix used for the baseline.
 * @param {TraceSnapshot|null} snapshot Full recording.
 * @returns {TraceSnapshot|null} Snapshot ending on the visible page.
 */
export function timelinePage(snapshot){
  if(!snapshot||snapshot.trace.length<=500||snapshot.cursor===undefined)return snapshot;
  // A discontinuous recording cannot be paged by ordinal. Keep its explicit retained baseline.
  if(snapshot.trace.some((event,i)=>event.dispatchIndex!==i+1))return snapshot;
  const index=snapshot.trace.findIndex(e=>e.dispatchIndex===snapshot.cursor);
  const end=(Math.floor(Math.max(0,index)/500)+1)*500;
  return {...snapshot,trace:snapshot.trace.slice(0,end)};
}

/**
 * Serialize the digital timing diagram used by the original workbench design.
 * Each column is one dispatched event, NOT an elapsed-time interval. Boolean
 * plateaus are connected with vertical transitions; a missing history sample
 * breaks the trace instead of inventing a previous state. Display-only blocks
 * are omitted from the digital lanes; their text remains in the runtime inspector.
 *
 * @param {LogicDocument} document Authoring identities and initial states.
 * @param {TraceSnapshot|null} snapshot Immutable simulation trace, or no session.
 * @param {{lanes:string[],start:number|null,a:number|null,b:number|null,rail:boolean,reference:TraceEvent[]|null}} [settings] Display instruments.
 * @param {(key:string)=>string} [translate] Localize diagram labels only.
 * @returns {string} Portable, self-contained waveform SVG with selectable lanes.
 * @throws {import('../core/LogicError.js').LogicError} When drawing budgets are exceeded.
 */
export function exportTimelineSvg(document,snapshot,settings,translate=original) {
  const tr=key=>escapeXml(translate(key));
  const fullLength=snapshot?.trace.length??0;
  snapshot=timelinePage(snapshot);
  // The screen supplies a window, the file supplies the full ordered filter.
  // Keep the 100-row matrix budget and a single ruler across all batches.
  const blocks=document.readOnly().blocks;
  const displayIds=new Set(blocks.filter(b=>b.type===479).map(b=>b.id));
  const lanes=(settings?.lanes??blocks.map(b=>b.id)).filter(id=>!displayIds.has(id));
  const data=timelineData(document,snapshot,500,lanes.slice(0,100));
  const outside=data.omitted+fullLength-(snapshot?.trace.length??0);
  function* batches(){
    yield* data.rows;
    for(let i=100;i<lanes.length;i+=100)
      yield* timelineData(document,snapshot,500,lanes.slice(i,i+100)).rows;
  }
  const step=settings?Math.max(9,Math.min(TIMELINE_STEP,Math.floor(600/data.columns.length))):TIMELINE_STEP;
  const stride=Math.ceil(TIMELINE_STEP/step);
  const rowHeight=48,left=170,top=132;
  const width=Math.max(720,left+step*data.columns.length+32),height=Math.max(320,top+lanes.length*rowHeight+70);
  const out=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${tr('Digital signal timing diagram')}" data-timeline="waveform" data-step="${step}">`,
    `<title>${tr('Signal timeline / causal event order')}</title>`,
    `<desc>${tr('Digital step traces: each column represents a dispatched event, including events at equal timestamps. Gaps are unknown history.')}</desc>`,
    `<rect width="${width}" height="${height}" fill="#0e1117"/>`,
    `<text x="28" y="36" fill="#dce6f0" font-family="sans-serif" font-size="17">${tr('SIGNALS')}</text>`,
    `<text x="28" y="63" fill="#8a9bb5" font-family="sans-serif" font-size="12">${tr('Click ruler to seek')}</text><text x="28" y="81" fill="#8a9bb5" font-size="10" font-family="sans-serif">${tr('Steps, not elapsed time')}</text>`];
  if(settings){
    const events=snapshot?.trace.slice(-500)??[];
    for(const [kind,value,color] of /** @type {Array<[string,number|null,string]>} */([['cycle-start',settings.start,'#79d1b3'],['marker-a',settings.a,'#f1bd76'],['marker-b',settings.b,'#d7a4ff']])){
      const column=value===0&&!data.omitted?0:events.findIndex(e=>e.dispatchIndex===value);
      if(value===null||column<0)continue;
      const x=left+(value===0?0:column+1)*step;
      out.push(`<text x="${x+4}" y="${kind==='cycle-start'?36:kind==='marker-a'?60:78}" fill="${color}" font-size="12">${kind==='cycle-start'?tr('Loop'):kind.slice(-1).toUpperCase()}</text>`);
      out.push(`<path data-${kind}="${value}" d="M${x} 124V${top+lanes.length*rowHeight}" stroke="${color}" stroke-width="2" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`);
    }
    if(settings.reference){
      for(const [i,event] of events.entries()){
        const old=settings.reference[event.dispatchIndex-1];
        if(!old||old.at!==event.at||old.blockId!==event.blockId||old.after.active!==event.after.active)
          out.push(`<rect data-difference="true" x="${left+(i+1)*step}" y="86" width="${step}" height="${46+lanes.length*rowHeight}" fill="#f1bd76" opacity=".14"/>`);
      }
    }
  }
  for(const [i,column] of data.columns.entries()) {
    const x=left+i*step;
    const index=i===0?0:snapshot.trace[Math.max(0,snapshot.trace.length-500)+i-1].dispatchIndex;
    if(i%stride===0){
      out.push(`<text x="${x+4}" y="98" fill="#c4d4e3" font-family="monospace" font-size="12">${tr(column.label)}</text>`);
      if(column.event!==null&&!settings?.rail) out.push(`<text x="${x+4}" y="115" fill="#8a9bb5" font-family="monospace" font-size="11">${column.at} ${tr('ticks')}</text>`);
    }
    if(index!==undefined&&(index!==0||!data.omitted)){
      const time=settings?.rail?'':` · ${column.at} ${tr('ticks')}`;
      out.push(`<rect data-seek="${Number(index)}" x="${x}" y="84" width="${step}" height="36" fill="transparent"><title>${tr('Step')} ${index} · ${tr(column.label)}${time}</title></rect>`);
    }
    out.push(`<path d="M${x} ${top-8}V${top+lanes.length*rowHeight}" fill="none" stroke="#304657" stroke-dasharray="2 6"/>`);
  }
  let j=0;
  for(const row of batches()) {
    const y=top+j++*rowHeight,high=y+7,low=y+33;
    out.push(`<g data-block-id="${escapeXml(row.id)}" data-signal-lane="true" tabindex="0" role="button" aria-label="${escapeXml(row.label)}">`,
      `<rect data-node-frame="true" x="16" y="${y}" width="142" height="42" rx="3" fill="#141921" stroke="none"/>`,
      `<text x="26" y="${y+15}" fill="#dce6f0" font-family="sans-serif" font-size="12">${escapeXml(row.label.slice(0,18))}</text>`,
      `<text x="26" y="${y+33}" fill="#8a9bb5" font-family="monospace" font-size="10">#${document.block(row.id).type}</text>`);
    // One segment per uninterrupted level, including unknown intervals.
    let path='',previous=/** @type {boolean|null} */(null);
    const levels=[];
    for(let i=0;i<row.values.length;) {
      const value=row.values[i],x=left+i*step,level=value===true ? high : low;
      let end=i+1;
      while(end<row.values.length&&row.values[end]===value)end++;
      const right=left+end*step;
      levels.push((value===null?'unknown':value?'ON':'OFF')+(end-i>1?' ×'+(end-i):''));
      i=end;
      if(value===null) {
        out.push(`<path data-unknown="true" d="M${x+4} ${y+20}H${right-4}" stroke="#8292a3" stroke-dasharray="4 5"/><text x="${(x+right)/2}" y="${y+16}" text-anchor="middle" fill="#9daaba" font-family="monospace" font-size="11">?</text>`);
        previous=null;continue;
      }
      path+=previous===null?`M${x} ${level}`:`V${level}`;
      path+=`H${right}`;previous=value;
    }
    out.push(`<path data-waveform="true" d="${path}" fill="none" stroke="#81dec7" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="miter"/>`,
      `<title>${escapeXml(row.label)}: ${levels.join(' → ')}</title></g>`);
  }
  if(snapshot?.cursor !== undefined) {
    const retained=snapshot.trace.slice(-500);
    const index=retained.findIndex(event=>event.dispatchIndex===snapshot.cursor);
    const column=index>=0 ? index+1 : snapshot.cursor===0 && data.omitted===0 ? 0 : -1;
    if(column>=0) out.push(`<path pointer-events="none" data-playback-cursor="${snapshot.cursor}" d="M${left+column*step} ${top-12}V${top+lanes.length*rowHeight}" stroke="#3b9eff" stroke-width="2" vector-effect="non-scaling-stroke"/><text x="${left+column*step+6}" y="131" fill="#3b9eff" font-size="11">▼</text>`);
  }
  out.push(`<text x="28" y="${height-29}" fill="#8a9bb5" font-family="sans-serif" font-size="12">${data.columns.length-1} ${tr('events /')} ${lanes.length} ${tr('signals')} · ${outside} ${tr('events outside this view')}</text>`);
  if(!snapshot) out.push(`<text x="28" y="${height-51}" fill="#bdc7a9" font-family="sans-serif" font-size="12">${tr('Initial states only')}</text>`);
  if(lanes.length===0) out.push(`<text x="28" y="158" fill="#8a9bb5" font-family="sans-serif" font-size="14">${tr('No digital signals in this circuit.')}</text>`);
  out.push('</svg>');return out.join('\n');
}
