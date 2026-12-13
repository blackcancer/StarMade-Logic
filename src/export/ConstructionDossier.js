/**
 * @fileoverview
 * Self-contained, printable construction dossiers from immutable authoring data.
 *
 * Includes a SHA-256 snapshot identity, bill of materials, schematic, occupied Y
 * layers, exact coordinates/orientations, directed links, Display dependencies,
 * exact JSON text literals and inventory metadata. It neither imports a runtime
 * snapshot nor invents successful commissioning tests. All content is escaped;
 * the exported HTML contains no scripts, network assets or native font files.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.6
 * @module ConstructionDossier
 */
'use strict';
import {LogicDocument} from '../model/LogicDocument.js';
import {requireCondition} from '../core/LogicError.js';
import {positionKey} from '../core/validation.js';
import {snapshotSha256} from '../core/SnapshotHash.js';
import {writeProject} from '../adapters/ProjectFile.js';
import {escapeXml,exportSchematicSvg,constructionRows} from './ConstructionPlan.js';
import {exportLayerSvg,physicalLayers} from '../visual/AnalysisViews.js';
import {blockReference} from '../visual/BlockReference.js';
import {resolveBlockVisual} from '../visual/BlockVisualRegistry.js';
import {analyzeCircuit} from '../simulation/CircuitAnalysis.js';

/**
 * Recolor generated diagram chrome for printing, with isolated internal SVG IDs.
 * @param {string} svg Generated, already escaped SVG.
 * @param {string} prefix Trusted unique sheet prefix.
 * @returns {string} Printable SVG; source master symbols remain unchanged on disk.
 */
function paperSvg(svg,prefix){
  const colors={'#141921':'#f0f4f7','#2a3d55':'#cbd8e1','#0e1117':'#ffffff','#e2e8f0':'#183447','#8a9bb5':'#40596d','#3b9eff':'#346a83','#101a27':'#ffffff','#1d2d40':'#f0f4f7','#182332':'#f0f4f7','#e6edf3':'#183447','#edf3fa':'#183447','#a5b4c6':'#40596d','#91a8bd':'#486579','#acbccb':'#486579','#52667d':'#72879a','#66b5cd':'#346a83','#2e4154':'#cbd8e1','#edbb78':'#805124'};
  return svg.replace(/(fill|stroke)="(#[0-9a-f]{6})"/g,(_,attribute,color)=>`${attribute}="${colors[color]??color}"`)
    .replace(/(\s)id="([A-Za-z0-9_-]+)"/g,`$1id="${prefix}-$2"`).replace(/url\(#([A-Za-z0-9_-]+)\)/g,`url(#${prefix}-$1)`);
}
/** @param {string[]} headings Table headings. @param {unknown[][]} rows Raw values. @returns {string} Escaped table. */
function table(headings,rows){
  return `<table><thead><tr>${headings.map(h=>`<th>${escapeXml(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(row=>`<tr>${row.map(value=>`<td>${escapeXml(value)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headings.length}">None.</td></tr>`}</tbody></table>`;
}

/**
 * Build a deterministic dossier; an optional timestamp must be supplied explicitly.
 * @param {LogicDocument} document Authoring snapshot, never transient runtime state.
 * @param {{generatedAt?:string,appearance?:Parameters<typeof exportLayerSvg>[1]['appearance']}} [options={}] Optional ISO timestamp for provenance.
 * @returns {Promise<string>} Standalone HTML, ready for browser printing to PDF.
 * @throws {import('../core/LogicError.js').LogicError} Invalid document, budgets, or timestamp.
 * @example
 * const html = await exportConstructionDossier(document);
 * // Save as UTF-8 .html, then open in a browser and choose Print / Save as PDF.
 * @remarks Layout-only changes legitimately change this complete authoring hash.
 * Maximum: 1000 blocks, 5000 edges, 64 occupied layers and 4 MiB of text/metadata.
 */
export async function exportConstructionDossier(document,{generatedAt,appearance}={}){
  requireCondition(document instanceof LogicDocument,'E_FORMAT','Dossier export requires a LogicDocument.');
  const data=document.readOnly(),edges=document.getEdges(),layers=physicalLayers(document),content=writeProject(document);
  requireCondition(data.blocks.length<=1000&&edges.length<=5000&&layers.length<=64,'E_LIMIT','Dossier limit: 1000 blocks, 5000 links, 64 layers. No partial dossier was exported.');
  const bytes=new TextEncoder().encode(content);
  requireCondition(bytes.byteLength<=4*1024*1024,'E_LIMIT','Dossier metadata exceeds 4 MiB; export the project or CSV instead.');
  if(generatedAt!==undefined)requireCondition(typeof generatedAt==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(generatedAt)&&Number.isFinite(Date.parse(generatedAt)),'E_FORMAT','generatedAt must be an ISO UTC timestamp.');
  const revision=snapshotSha256(bytes);
  const byPos=new Map(data.blocks.map(block=>[positionKey(block.position),block]));
  const bom=new Map();for(const block of data.blocks){const row=bom.get(block.type)??{type:block.type,name:resolveBlockVisual(block).name,count:0};row.count++;bom.set(block.type,row);}
  const analysis=analyzeCircuit(document),findings=[...document.diagnostics(),...analysis.diagnostics];
  const sections=[];
  const section=(title,body,kind='')=>sections.push(`<section class="sheet ${kind}"><h2>${escapeXml(title)}</h2>${body}</section>`);
  section('Construction overview',`<p class="eyebrow">STARMADE-LOGIC / CONSTRUCTION DOSSIER</p><h1>${escapeXml(data.name)}</h1><p class="lead">Initial authoring state. Dimensions are in blocks. Diagrams are not to scale.</p>
    <dl><dt>Snapshot SHA-256</dt><dd class="hash">${revision}</dd><dt>Compatibility profile</dt><dd>${escapeXml(data.profile)}</dd><dt>Native export format</dt><dd>SMTPL version ${data.templateVersion}</dd><dt>Contents</dt><dd>${data.blocks.length} blocks / ${edges.length} directed links / ${layers.length} occupied Y layers</dd><dt>Selection bounds</dt><dd>min (${positionKey(data.bounds.min)}) / max (${positionKey(data.bounds.max)})</dd>${generatedAt?`<dt>Generated (UTC)</dt><dd>${escapeXml(generatedAt)}</dd>`:''}</dl>
    <p class="notice">The hash identifies the complete UTF-8 JSON returned by writeProject(). This document is not a native-game acceptance or simulation certificate. Build and configure from the tables, then perform the commissioning checks below.</p>
    <h3>Bill of materials</h3>${table(['Block type','Catalogue name','Quantity'],[...bom.values()].sort((a,b)=>a.type-b.type).map(row=>[row.type,row.name,row.count]))}`,'overview');
  section('Connection schematic',`<p>Arrows run from controller to target. Layout is independent from physical coordinates. Use the exact connection schedule for reconstruction.</p><div class="paper-svg">${paperSvg(exportSchematicSvg(document),'schematic')}</div>`);
  for(const layer of layers)section(`Physical layer Y = ${layer}`,`<p>Axes: X to the right, Z down. Textures show the initial state. Coordinates and native orientation indices are listed in the placement table.</p><div class="paper-svg">${paperSvg(exportLayerSvg(document,{layer,appearance}),`layer-${layer<0?'m'+Math.abs(layer):layer}`)}</div>`);
  section('Placement schedule',table(['Internal ID','Reference','Type','X','Y','Z','Orientation','Initial state'],constructionRows(document).sort((a,b)=>a.y-b.y||a.z-b.z||a.x-b.x).map(row=>[row.id,blockReference(row),row.type,row.x,row.y,row.z,row.orientation,row.active?'ON':'OFF'])));
  section('Directed connection schedule',table(['Edge','Controller','Controller XYZ','Target','Target XYZ'],edges.map(edge=>[edge.id,edge.controllerId??'EXTERNAL',positionKey(edge.controller),edge.targetId??'EXTERNAL',positionKey(edge.target)]))
    +'<h3>Resolved Display source adjacency</h3><p>These are derived physical dependencies in the current simulation subset, not additional native wires. Preserve face adjacency when building.</p>'
    +table(['Trigger','Adjacent source Display','Target Display','Recorded edge'],analysis.displayLinks.map(link=>[link.triggerId,link.sourceId,link.targetId,link.edgeId])));
  section('Display text and retained metadata',`<p>JSON literals below are the exact initial text, including escapes for control characters, quotes and line endings. Decode the JSON string before entering it in the game; do not type the surrounding quotes. A missing record differs from an empty string.</p>`
    +table(['Block','XYZ','Text record / exact JSON literal'],data.blocks.filter(block=>block.type===479||data.texts.some(text=>positionKey(text.position)===positionKey(block.position))).map(block=>[block.id,positionKey(block.position),document.initialText(block.id)===null?'NO RECORD':JSON.stringify(document.initialText(block.id))]))
    +'<h3>Orphan text records (preserved)</h3>'+table(['XYZ','Exact JSON literal'],data.texts.filter(text=>!byPos.has(positionKey(text.position))).map(text=>[positionKey(text.position),JSON.stringify(text.initial)]))
    +'<h3>Inventory and production metadata</h3>'+table(['Section','XYZ','Exact JSON record'],['filters','fillUpFilters','production','productionLimits'].flatMap(key=>data[key].map(entry=>[key,positionKey(entry.position),JSON.stringify(entry)]))));
  section('Diagnostics and commissioning',table(['Code','Reference','Finding'],findings.map(finding=>[finding.code,('blockId' in finding?finding.blockId:'edgeId' in finding?finding.edgeId:'recordId' in finding?finding.recordId:'')??'',finding.message]))
    +'<h3>Commissioning checklist — results not yet recorded</h3>'+table(['Check','Required action','Result'],[
      ['1','Verify block quantities, coordinates and orientation indices against the placement schedule.','NOT RUN'],
      ['2','Create every directed controller-to-target link. Review external endpoints explicitly.','NOT RUN'],
      ['3','Enter exact initial Display texts and confirm source adjacency and saved activation states.','NOT RUN'],
      ['4','Run a documented scenario, including transient invariants; retain its independent report.','NOT RUN'],
      ['5','Import the exported template into the matching StarMade build and compare the observed behavior.','NOT RUN']])
    +'<p class="notice">The authoring file and native template are separate artifacts. This dossier does not prove that the template was accepted by the game. Missing glyphs retain their numeric block identifiers.</p>');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><title>${escapeXml(data.name)} — Construction dossier</title><style>
    *{box-sizing:border-box}body{margin:0;background:#e8edf1;color:#1a3243;font:14px Arial,sans-serif;line-height:1.45}.sheet{background:white;padding:32px;margin:24px auto;max-width:1120px;border:1px solid #ccd7df;break-before:page}.sheet:first-child{break-before:auto}.eyebrow{font-size:11px;letter-spacing:2px;color:#446b7e}h1{font-size:32px;line-height:1.2;margin:20px 0}h2{font-size:18px;border-bottom:2px solid #244e64;padding-bottom:9px}h3{font-size:14px;margin-top:22px}.lead{font-size:16px}.notice{border-left:3px solid #c79652;background:#f8f4ed;padding:12px}dl{display:grid;grid-template-columns:170px 1fr;gap:8px}dt{font-weight:bold}dd{margin:0;overflow-wrap:anywhere}.hash{font:12px monospace;word-break:break-all}table{width:100%;border-collapse:collapse;font-size:12px}thead{display:table-header-group}th{background:#e8eff4;text-align:left}th,td{border:1px solid #c3d1dc;padding:7px;vertical-align:top;overflow-wrap:anywhere}tr{break-inside:avoid}.paper-svg>svg{display:block;width:100%;max-height:570px}.paper-svg [data-block-icon]{color:#193c50!important}.paper-svg{margin:16px 0} @page{size:A4 landscape;margin:12mm}@media print{body{background:white;font-size:10pt}.sheet{border:0;margin:0;padding:0;max-width:none;break-after:page}.sheet:last-child{break-after:auto}.paper-svg>svg{max-height:150mm}h1{font-size:25pt}h2{margin-top:0}table{font-size:8.5pt}th,td{padding:5px}.notice{padding:8px}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
    </style></head><body data-snapshot-sha256="${revision}">${sections.join('\n')}</body></html>`;
}
