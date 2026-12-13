/** @fileoverview VectorCraft stroke icons for the application chrome. */
import {paths} from '../src/visual/InterfacePaths.js';

const tools={
 'group-selection':'circuit','move-selection':'arrange','layer-adjacent':'layers','native-expand':'expand',
 'probe-pin':'star','edge-prev':'prev','edge-next':'next','signal-cause':'cause','signal-freeze':'record','trace-review':'signal',
 'add':'plus','select-circuit':'circuit','select-all':'select','clear-selection':'clear',
 'auto-layout':'layout','arrange-selection':'arrange','lock-symbols':'lock','align-row':'row',
 'align-column':'column','space-x':'spaceX','space-y':'spaceY','copy-selection':'copy','paste-selection':'pages','duplicate-selection':'copy',
 'remove':'trash','problems':'warning','nav-back':'left','nav-forward':'right',
 'bookmarks':'bookmark','toggle-map':'map','wire-mode':'eye','find-block':'search',
 'focus-selection':'focus','zoom-out':'minus','zoom-in':'plus','fit':'fit','toggle-panels':'panels',
 'drawing':'drawing','scenarios':'test','save-template':'cube','svg':'vector','blocks-csv':'table',
 'links-csv':'link','build-dossier':'pages','sim-export':'signal','save-project':'save',
 'undo':'undo','redo':'redo','workspace-settings':'settings'
};

export function icon(doc,name){
 const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','ui-icon');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 svg.dataset.vectorcraft=name;
 const path=doc.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d',paths[name]);
 svg.append(path);
 return svg;
}

export function commandIcon(doc,id){
 return icon(doc,tools[id]??'file');
}

export function installIcons(doc){
 for(const el of doc.querySelectorAll('[data-tool-icon]'))el.prepend(icon(doc,el.dataset.toolIcon));
}
