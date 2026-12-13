/**
 * @fileoverview
 * Deterministic construction schedules and smooth-symbol SVG schematics.
 * Diagrams describe connections, not gate semantics or simulated state. Every wire
 * points from a controller to a controlled target. External endpoints remain
 * explicit. Text is XML-escaped and CSV strings are protected against formulas.
 * The VectorCraft paths are embedded; no raster images or fonts are bundled.
 *
 * @module ConstructionPlan
 * @author InitSysRev
 * @version 0.1.0-alpha.1
 */
'use strict';
import {groupTree} from '../model/GroupTree.js';
import { LogicDocument } from '../model/LogicDocument.js';
import { requireCondition } from '../core/LogicError.js';
import { positionKey } from '../core/validation.js';
import { resolveBlockVisual } from '../visual/BlockVisualRegistry.js';
import { schematicSymbol, schematicContacts, schematicBodyContacts } from '../visual/SchematicSymbols.js';
import {schematicWireColour} from '../visual/SchematicAppearance.js';
import {blockReference} from '../visual/BlockReference.js';
import { routeSchematicWires } from '../visual/SchematicRouting.js';
import {paths as interfacePaths} from '../visual/InterfacePaths.js';
import {connectionDirection} from '../visual/SchematicDirection.js';

/** Schematic node width in viewBox units. */
export const NODE_WIDTH = 120;
/** Schematic node height in viewBox units. */
export const NODE_HEIGHT = 72;
/**
 * Build the physical placement schedule without including diagram coordinates.
 * @param {LogicDocument} document Authoring document.
 * @returns {{id:string,label:string,type:number,x:number,y:number,z:number,orientation:number,active:boolean,text:string|null}[]} Construction rows.
 */
export function constructionRows(document) {
  requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'Construction plans require a LogicDocument.');
  const data = document.readOnly();
  const texts = new Map(data.texts.map(entry => [positionKey(entry.position), entry.initial]));
  return data.blocks.map(block => ({id:block.id,label:block.label,type:block.type,
    ...block.position,orientation:block.orientation,active:block.active,text:texts.get(positionKey(block.position)) ?? null}));
}

/**
 * Export a UTF-8 CSV placement schedule, with explicit text-record presence.
 * @param {LogicDocument} document Authoring document.
 * @returns {string} BOM-prefixed CSV with CRLF record separators.
 */
export function exportBlocksCsv(document) {
  return csv([['BlockId','Label','BlockType','X','Y','Z','Orientation','InitialActive','HasText','InitialText','Reference'],
    ...constructionRows(document).map(row => [row.id,row.label,row.type,row.x,row.y,row.z,row.orientation,row.active,row.text !== null,row.text ?? '',blockReference(row)])]);
}

/**
 * Export one row per directed connection, including external endpoint coordinates.
 * @param {LogicDocument} document Authoring document.
 * @returns {string} BOM-prefixed CSV.
 */
export function exportConnectionsCsv(document) {
  requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'Connection plans require a LogicDocument.');
  const references=new Map(document.readOnly().blocks.map(block=>[block.id,blockReference(block)]));
  return csv([['Edge','Controller','ControllerX','ControllerY','ControllerZ','Target','TargetX','TargetY','TargetZ','ControllerReference','TargetReference'],
    ...document.getEdges().map(edge => [edge.id,edge.controllerId ?? 'EXTERNAL',edge.controller.x,edge.controller.y,edge.controller.z,
      edge.targetId ?? 'EXTERNAL',edge.target.x,edge.target.y,edge.target.z,references.get(edge.controllerId)??'EXTERNAL',references.get(edge.targetId)??'EXTERNAL'])]);
}

// A folded pin still belongs to the underlying block. Build a disposable
// layout for routing, leaving the model and saved coordinates untouched.
function moduleLayout(groups,footprints,document){
  const occupied=footprints.filter(b=>!groups.has(b.id)).map(b=>({
    x:b.layout.x,y:b.layout.y-12,bottom:b.layout.y+84+b.extraHeight
  }));
  const placed=new Map(footprints.map(b=>[b.id,b])),modules=new Map();
  for(const group of new Set(groups.values())){
    const rows=group.members.map(id=>placed.get(id)).filter(Boolean)
      .sort((a,b)=>a.layout.y-b.layout.y||a.layout.x-b.layout.x);
    const origin=rows[0]??document.block(group.members[0]);
    const x=origin.layout.x;
    let y=origin.layout.y;
    const height=rows.reduce((h,b)=>h+84+b.extraHeight,0)||40;
    // Sweep down the anchor column until the entire module has clearance.
    const neighbours=occupied.filter(box=>Math.abs(box.x-x)<156).sort((a,b)=>a.y-b.y);
    for(const box of neighbours){
      if(y+height>box.y&&y-40<box.bottom)y=box.bottom+40;
    }
    modules.set(group,{x,y,height});
    occupied.push({x,y:y-40,bottom:y+height});
    for(const b of rows){
      b.layout={x,y};
      b.contact={input:14,output:106,y:41};
      y+=84+b.extraHeight;
    }
  }
  return modules;
}

export function modulePin(block,incoming,outgoing,colour){
  const label=blockReference(block),ref=escapeXml(label),id=escapeXml(block.id);
  const pin=(side,x)=>`<g data-port="${side}" transform="translate(${x},41)" tabindex="0" role="button" aria-label="${side} ${ref}">
    <circle data-port-hit="" r="10" fill="transparent"/>
    <circle data-contact="" r="3.5" stroke="${colour}" stroke-width="2" fill="#0e1117"/>
    <path d="M7 -3L11 0L7 3" transform="translate(${x===14?0:-18},0)" stroke="${colour}" stroke-width="1.5" fill="none" pointer-events="none"/></g>`;
  return `<g data-block-id="${id}" data-interface="${id}" class="${block.active?'sim-on':'sim-off'}" transform="translate(${block.layout.x},${block.layout.y})" tabindex="0" role="button" aria-label="${ref}">
    <title>${ref} · #${block.type}</title><rect data-node-frame="" x="15" y="24" width="90" height="34" fill="transparent"/>
    <text data-reference="" x="60" y="45" font-family="monospace" font-size="11" text-anchor="middle" fill="#e2e8f0">${label.length>9?escapeXml(label.slice(0,8))+'…':ref}</text>
    ${incoming?pin('input',14):''}${outgoing?pin('output',106):''}</g>`;
}

/** Shared note geometry in sheet coordinates.
 * @param {number} index Original annotation identity.
 * @param {string} text Plain text.
 * @param {number} x Left edge.
 * @param {number} y Top edge.
 * @param {{id:string,type:number,label?:string}} [owner] Pinned component.
 */
export function annotationGraphic(index,text,x,y,owner){
    const lines=text.split(/\r?\n/).flatMap(line=>line.match(/.{1,32}/gsu)??['']);
    if(owner)lines.unshift(blockReference(owner));
    const width=18+Math.max(...lines.map(line=>Array.from(line).length))*7.5,height=lines.length*16+12;
    const markup=`<g data-annotation="${index}" tabindex="0" role="button" aria-label="${escapeXml(lines.join(' '))}" transform="translate(${x} ${y})" font-family="monospace" font-size="12">
      <rect width="${width}" height="${height}" rx="3" fill="#141921" stroke="#647890"/>
      <path d="M1 3V${height-3}" stroke="#edbb78" stroke-width="2"/>
      ${lines.map((line,i)=>`<text x="9" y="${18+i*16}" fill="${owner&&i===0?'#edbb78':'#e2e8f0'}">${escapeXml(line)}</text>`).join('')}</g>`;
    return {x,y,width,height,markup};
}

/** Shared collapsed membership and native boundary pairs for both schematic renderers.
 * @param {LogicDocument} document Project.
 * @param {ReturnType<LogicDocument['getEdges']>} links Native links.
 */
export function schematicGroups(document,links){
  const data=document.readOnly();
  const groups=data.groups??[],membership=new Map(),boundary=new Set();
  const {order,children}=groupTree(groups),hidden=new Set();
  for(const index of order){
    const group=groups[index];
    if(hidden.has(index)||group.collapsed)for(const child of children[index])hidden.add(child);
    if(!hidden.has(index))for(const id of group.members)membership.set(id,group);
  }
  const edges=links.filter(edge=>{
    const from=membership.get(edge.controllerId),to=membership.get(edge.targetId);
    if(from?.collapsed&&from===to)return false;
    boundary.add(edge.controllerId);boundary.add(edge.targetId);
    return true;
  });
  const visible=data.blocks.filter(b=>!membership.get(b.id)?.collapsed||boundary.has(b.id));
  return {groups,membership,order,children,hidden,edges,visible};
}

/**
 * Create a standalone smooth-symbol schematic with selectable block identities.
 * @param {LogicDocument} document Authoring document.
 * @param {any} [session] Editor routing context.
 * @param {boolean} [preview] Draw current symbols without routing during background work.
 * @returns {string} Safe standalone SVG markup.
 * @throws {import('../core/LogicError.js').LogicError} When the export exceeds the explicit drawing budget.
 * @remarks Detailed routing supports up to 300 connections. Larger documents
 * receive an explicit summary instead of an incomplete drawing. A hard budget
 * of 5000 blocks / 20000 edges bounds SVG generation; other exports remain available.
 */
export function exportSchematicSvg(document,session,preview=false) {
  requireCondition(document instanceof LogicDocument, 'E_FORMAT', 'SVG export requires a LogicDocument.');
  const data = document.readOnly();
  const {groups,membership,order,children,hidden,edges,visible}=schematicGroups(document,document.getEdges());
  const edgeById=new Map(edges.map(edge=>[edge.id,edge]));
  requireCondition(data.blocks.length <= 5000 && edges.length <= 20000, 'E_LIMIT', 'SVG drawing budget exceeded (5000 blocks / 20000 edges).');
  if(edges.length>300){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 180" role="img" aria-label="${escapeXml(data.name)}" data-schematic="true" data-routing-detail="summary"><title>${escapeXml(data.name)} — schematic summary</title><rect width="760" height="180" fill="#0e1117"/><text x="28" y="44" fill="#e2e8f0" font-family="sans-serif" font-size="20">${escapeXml(data.name)}</text><text x="28" y="86" fill="#8a9bb5" font-family="sans-serif" font-size="15">${data.blocks.length} blocks · ${edges.length} connections</text><text x="28" y="118" fill="#edbb78" font-family="sans-serif" font-size="14">Detailed schematic is limited to 300 connections on this sheet. Open Detailed schematic in Logic.</text></svg>`;
  }
  // Keep the pairing local to this sheet. Native endpoint ids remain untouched.
  const callouts=new Map();
  let serial=0;
  for(const edge of edges){
    if(!edge.crossReference||!edge.controllerId||!edge.targetId)continue;
    const tag='X'+(++serial);
    for(const outgoing of [true,false]){
      const owner=outgoing?edge.controllerId:edge.targetId;
      if(!callouts.has(owner))callouts.set(owner,{incoming:[],outgoing:[]});
      const group=callouts.get(owner);
      (outgoing?group.outgoing:group.incoming).push({edge,tag,outgoing});
    }
  }
  const footprints=visible.map(block=>{
    const group=callouts.get(block.id);
    return {...block,extraHeight:group?22*Math.max(group.incoming.length,group.outgoing.length):0};
  });
  const folded=new Map([...membership].filter(([,group])=>group.collapsed));
  const modules=moduleLayout(folded,footprints,document);
  const incoming=new Set(edges.map(e=>e.targetId)),outgoing=new Set(edges.map(e=>e.controllerId));
  const headers=[];
  let minX=-45,minY=-95,maxX=300,maxY=200;
  for(const block of footprints){minX=Math.min(minX,block.layout.x-28);minY=Math.min(minY,block.layout.y-34);maxX=Math.max(maxX,block.layout.x+NODE_WIDTH+28);maxY=Math.max(maxY,block.layout.y+NODE_HEIGHT+block.extraHeight+34);}
  const placed=new Map(footprints.map(b=>[b.id,b]));
  const boxes=new Map();
  // Compute children first so the outer border includes their headers and margins.
  const frames=order.filter(i=>!hidden.has(i)).reverse().map(index=>{
    const group=groups[index];
    const shown=group.members.map(id=>placed.get(id)).filter(Boolean);
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    if(group.collapsed){
      const {x,y,height}=modules.get(group);
      boxes.set(index,{left:x-8,top:y-36,right:x+128,bottom:y+height});
      minX=Math.min(minX,x-32);minY=Math.min(minY,y-60);
      maxX=Math.max(maxX,x+152);maxY=Math.max(maxY,y+height+28);
      headers.push({id:'@frame'+index,left:x-8,right:x+128,top:y-36,bottom:y-6});
      if(!shown.length)headers.push({id:'@body'+index,left:x+14,right:x+106,top:y-6,bottom:y+height});
      const title=group.name+' · '+group.members.length;
      const caption=group.name.length>14?group.name.slice(0,13)+'…':group.name;
      return `<g transform="translate(${x-8} ${y-36})" data-module="${index}" data-group-frame="${index}" data-group-folded="true" font-family="monospace" font-size="11" fill="${group.colour}">
        <title>${escapeXml(title+' · '+group.note)}</title>
        <rect width="136" height="${height+36}" fill="none" pointer-events="none"/>
        <rect x="22" y="28" width="92" height="${height+8}" fill="#141921" stroke="${group.colour}" stroke-width="2" rx="3"/>
        <g data-group-title="${index}" role="button" tabindex="0" aria-label="${escapeXml(title)}"><rect width="136" height="30" rx="4" fill="#141921" stroke="${group.colour}"/>
        <path d="M7 15h8M11 11v8" stroke="${group.colour}"/><text x="21" y="19">${escapeXml(caption)}</text></g>
        <text x="68" y="49" text-anchor="middle" font-size="10">${group.members.length} ×</text></g>`;
    }
    for(const block of shown){
      left=Math.min(left,block.layout.x);top=Math.min(top,block.layout.y);
      right=Math.max(right,block.layout.x+NODE_WIDTH);bottom=Math.max(bottom,block.layout.y+NODE_HEIGHT+block.extraHeight);
    }
    for(const child of children[index]){
      const box=boxes.get(child);
      left=Math.min(left,box.left-6);top=Math.min(top,box.top-10);
      right=Math.max(right,box.right+6);bottom=Math.max(bottom,box.bottom+6);
    }
    let width=Math.max(174,right-left+20),height=bottom-top+50;
    if(group.padding){
      const p=group.padding;
      left-=p.left;top-=p.top;bottom+=p.bottom;
      width+=p.left+p.right;height+=p.top+p.bottom;
    }
    boxes.set(index,{left:left-10,top:top-36,right:left-10+width,bottom:top-36+height});
    minX=Math.min(minX,left-28);minY=Math.min(minY,top-60);
    maxX=Math.max(maxX,left+width+28);maxY=Math.max(maxY,bottom+36);
    headers.push({id:'@frame'+index,left:left-10,right:left-10+width,top:top-36,bottom:top-5});
    const title=group.name+' · '+group.members.length;
    const fit=Math.floor((width-38)/7);
    const caption=title.length>fit?title.slice(0,fit-1)+'…':title;
    const note=group.note.replace(/\s+/g,' ');
    const line=note.length>fit?note.slice(0,fit-1)+'…':note;
    const stroke=group.colour;
    return `<g transform="translate(${left-10} ${top-36})" data-group-frame="${index}" data-group-folded="${group.collapsed}" font-family="monospace" font-size="11" fill="${stroke}">
      <title>${escapeXml(title+' · '+note)}</title>
      <rect width="${width}" height="${height}" rx="7" stroke="${stroke}" stroke-opacity=".65" stroke-dasharray="6 4" fill="${stroke}" fill-opacity=".034" pointer-events="none"/>
      <g data-group-title="${index}" role="button" tabindex="0" aria-label="${escapeXml(title)}"><rect width="${width}" height="31" rx="5" fill="#141921"/><text x="9" y="13">▾ ${escapeXml(caption)}</text><text x="21" y="26" fill="#8a9bb5">${escapeXml(line)}</text></g>
      </g>`;
  });
  const routing=preview?{routes:[]}:routeSchematicWires(footprints,edges,NODE_WIDTH,NODE_HEIGHT,session,headers);
  for(const route of routing.routes)for(const p of route.points){minX=Math.min(minX,p.x-28);minY=Math.min(minY,p.y-28);maxX=Math.max(maxX,p.x+28);maxY=Math.max(maxY,p.y+28);}
  // Attached notes use the block origin even after relayout. Hide them with their module.
  const annotations=[];
  for(const [index,note] of (data.annotations??[]).entries()){
    if(folded.has(note.block))continue;
    const owner=placed.get(note.block);
    const x=note.point.x+(owner?.layout.x??0),y=note.point.y+(owner?.layout.y??0);
    const {width,height,markup}=annotationGraphic(index,note.text,x,y,owner);
    minX=Math.min(minX,x-28);maxX=Math.max(maxX,x+width+28);
    minY=Math.min(minY,y-28);maxY=Math.max(maxY,y+height+28);
    annotations.push(markup);
  }
  minY-=80;
  const footerY=maxY+35;
  const externalCount = edges.filter(edge => edge.controllerId === null && edge.targetId === null).length;
  const missing=routing.routes.filter(r=>r.unrouted);
  const columns=Math.max(1,Math.floor((maxX-minX-40)/240));
  const tableY=footerY+externalCount*20+(missing.length?24:0);
  maxY=tableY+Math.ceil(missing.length/columns)*21+30;
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${maxX-minX} ${maxY-minY}" role="img" aria-label="${escapeXml(data.name)}" data-schematic="true" data-routing-detail="${preview?'preview':'full'}" data-reused-count="${session?.reused.length??0}">`,
    `<title>${escapeXml(data.name)} — logic schematic</title>`,
    `<rect x="${minX}" y="${minY}" width="${maxX-minX}" height="${maxY-minY}" fill="#0e1117"/>`,
    `<text x="${minX+28}" y="${minY+35}" fill="#e2e8f0" font-family="sans-serif" font-size="19">${escapeXml(data.name)}</text>`,
    `<text x="${minX+28}" y="${minY+60}" fill="#8a9bb5" font-family="sans-serif" font-size="12" data-diagram-caption="true">Controller → target · Arrows show direction · Crossings do not connect</text>`];
  parts.push(...frames.reverse());
  let externalRow = 0;
  for (const edge of edges) {
    if (edge.controllerId === null && edge.targetId === null) {
      const y = footerY - 25 + externalRow++ * 20;
      parts.push(`<text x="${minX+20}" y="${y}" fill="#edbb78" font-family="sans-serif" font-size="12">External connection ${escapeXml(edge.id)} (inspect connections for endpoints)</text>`);
    }
  }
  if(missing.length){
    parts.push(`<text x="${minX+20}" y="${tableY-22}" fill="#edbb78" font-size="13" font-family="sans-serif">Unrouted connections · ${missing.length}</text>`);
  }
  const symbolBoxes=footprints.map(block=>({x:block.layout.x,y:block.layout.y,width:NODE_WIDTH,height:NODE_HEIGHT}));
  for(const route of routing.routes){
    const edge=edgeById.get(route.edgeId),colour=edge.colour??schematicWireColour(route.net);
    if(route.unrouted){
      const index=missing.indexOf(route),x=minX+20+(index%columns)*240,y=tableY+Math.floor(index/columns)*21;
      const label=id=>id?blockReference(document.block(id)):'EXTERNAL';
      const pair=escapeXml(label(edge.controllerId)+' → '+label(edge.targetId));
      parts.push(`<g data-routing-error="${escapeXml(route.edgeId)}" data-controller-id="${escapeXml(edge.controllerId??'')}" data-target-id="${escapeXml(edge.targetId??'')}"><title>${edge.route?'Locked route blocked':'Unrouted connection'} · ${pair}</title><path d="${interfacePaths.warning}" transform="translate(${x} ${y-12}) scale(.6)" fill="none" stroke="#edbb78" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><text x="${x+17}" y="${y}" fill="#edbb78" font-family="monospace" font-size="12">${pair.length>28?escapeXml(label(edge.controllerId).slice(0,11)+'… → '+label(edge.targetId).slice(0,11)+'…'):pair}</text></g>`);
      continue;
    }
    for(const pin of edge.waypoints??[])parts.push(`<circle data-waypoint="${escapeXml(edge.id)}" cx="${pin.x}" cy="${pin.y}" r="5" stroke="${colour}" fill="#0e1117" pointer-events="none"/>`);
    parts.push(`<path data-wire-halo="true" data-edge-id="${escapeXml(route.edgeId)}" data-net="${escapeXml(route.net)}" d="${route.path}" fill="none" stroke="#0e1117" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`,
      `<path data-wire="true" data-net="${escapeXml(route.net)}" data-edge-id="${escapeXml(route.edgeId)}" data-controller-id="${escapeXml(edge.controllerId??'')}" data-target-id="${escapeXml(edge.targetId??'')}" data-cells="${escapeXml(JSON.stringify(route.cells))}"${edge.route?' data-route-locked="true"':''} data-bridge-count="${route.bridges}" d="${route.path}" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><title>${escapeXml(edge.controllerId?blockReference(document.block(edge.controllerId)):'EXTERNAL')} → ${escapeXml(edge.targetId?blockReference(document.block(edge.targetId)):'EXTERNAL')}</title></path>`);
  }
  // Use the physical lanes for arrows. The short fan leads are reserved for the contact.
  const strokes=routing.routes.map(route=>({...route,points:route.cells}));
  for(const route of strokes){
    if(route.unrouted)continue;
    const direction=connectionDirection(route,strokes,symbolBoxes),colour=edgeById.get(route.edgeId).colour??schematicWireColour(route.net);
    parts.push(`<path data-wire-arrow="true" data-edge-id="${escapeXml(route.edgeId)}" transform="translate(${direction.x},${direction.y}) rotate(${direction.angle})" d="M-5 -4L1 0L-5 4" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`);
  }
  for (const block of footprints) {
    if(folded.has(block.id)){
      parts.push(modulePin(block,incoming.has(block.id),outgoing.has(block.id),folded.get(block.id).colour));
      continue;
    }
    const label = blockReference(block);
    const visual = resolveBlockVisual(block);
    const member=membership.get(block.id);
    const symbol=schematicSymbol(block.type),contact=schematicContacts(block.type);
    const body=schematicBodyContacts(block.type);
    
    parts.push(`<g data-block-id="${escapeXml(block.id)}"${block.locked?' data-locked="true"':''} class="${block.active?'sim-on':'sim-off'}" transform="translate(${block.layout.x},${block.layout.y})" tabindex="0" role="button" aria-label="${escapeXml(label)}">`,
      `<rect data-node-frame="true" width="${NODE_WIDTH}" height="${NODE_HEIGHT}" fill="transparent" stroke="none"/>`,
      member?`<path d="M19 16H100" stroke="${member.colour}" opacity=".65" pointer-events="none"/>`:'',
      block.locked?'<path d="M5 6V4a3 3 0 0 1 6 0v2M3 6h10v7H3Z" stroke="#efc66f" fill="none" stroke-width="1.5"><title>Locked position</title></path>':'',
      `<text data-reference="true" x="20" y="12" fill="#e2e8f0" font-family="monospace" font-size="11">${escapeXml(label)}</text>`,
      `<g data-schematic-symbol="true" data-symbol-kind="${symbol.kind}" transform="translate(20,20)" fill="none" stroke="#3b9eff" color="#3b9eff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${symbol.markup}</g>`,
      `<path data-port-lead="true" d="M${contact.input} ${contact.y}H${body[0]}" fill="none" stroke="#3b9eff" stroke-width="2" pointer-events="none"/><g data-port="input" transform="translate(${contact.input},${contact.y})" tabindex="0" role="button" aria-label="Input ${escapeXml(block.id)}"><circle data-port-hit="true" r="10" fill="transparent" stroke="none"/><circle data-contact="true" r="3.5" fill="#0e1117" stroke="#3b9eff" stroke-width="2" pointer-events="none"/><title>Logical input · multiple connections</title></g>`,
      `<path data-port-lead="true" d="M${body[1]} ${contact.y}H${contact.output}" fill="none" stroke="#3b9eff" stroke-width="2" pointer-events="none"/><g data-port="output" transform="translate(${contact.output},${contact.y})" tabindex="0" role="button" aria-label="Output ${escapeXml(block.id)}"><circle data-port-hit="true" r="10" fill="transparent" stroke="none"/><circle data-contact="true" r="3.5" fill="#3b9eff" stroke="#0e1117" stroke-width="1.5" pointer-events="none"/><title>Logical output · multiple connections</title></g>`,
      `<title>${escapeXml(label)}; ${escapeXml(visual.name)}</title></g>`);
  }
  for(const [owner,group] of callouts){
    const {x,y}=placed.get(owner).layout;
    for(const list of [group.incoming,group.outgoing])list.forEach(({edge,tag,outgoing},row)=>{
      const peer=outgoing?edge.targetId:edge.controllerId,colour=edge.colour??schematicWireColour(edge.controllerId);
      const pair=escapeXml(blockReference(document.block(edge.controllerId))+' → '+blockReference(document.block(edge.targetId)));
      const label=outgoing?tag+' →':'→ '+tag;
      parts.push(`<g data-cross-reference="${tag}" data-peer="${escapeXml(peer)}" data-edge-id="${escapeXml(edge.id)}" data-controller-id="${escapeXml(edge.controllerId)}" data-target-id="${escapeXml(edge.targetId)}" transform="translate(${x+(outgoing?62:14)},${y+70+22*row})" tabindex="0" role="link" aria-label="${tag} · ${pair} · Go to ${escapeXml(blockReference(document.block(peer)))}"><title>${tag} · ${pair}</title><path d="M0 0H36L43 9L36 18H0L6 9Z" stroke="${colour}" fill="#0e1117"/><text x="22" y="12.5" text-anchor="middle" fill="${colour}" font-family="monospace" font-size="10">${label}</text></g>`);
    });
  }
  parts.push(...annotations,'</svg>');
  return parts.join('\n');
}

/**
 * @param {unknown} value Untrusted plain text.
 * @returns {string} XML attribute/text-safe content.
 */
export function escapeXml(value) {
  return String(value).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '\uFFFD').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\uFFFE\uFFFF]/g, '\uFFFD').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[character]));
}

/**
 * @param {unknown[][]} rows Spreadsheet rows.
 * @returns {string} Quoted CSV with formula-safe string cells.
 */
function csv(rows) {
  return '\uFEFF' + rows.map(row => row.map(value => {
    let content = String(value);
    if (typeof value === 'string' && /^[\s]*[=+\-@]|^[\t\r\n]/.test(content)) content = `'${content}`;
    return `"${content.replace(/"/g, '""')}"`;
  }).join(',')).join('\r\n') + '\r\n';
}
