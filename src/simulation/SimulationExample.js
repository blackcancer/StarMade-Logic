/**
 * @fileoverview Executable authoring example, not an in-game captured fixture.
 * Demonstrates a correctly adjacent source Display, two edge-based logic paths,
 * flip-flop memory and a coalescing delay. Exported initial state is independent
 * from every simulation run.
 * @module SimulationExample
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { LogicDocument } from '../model/LogicDocument.js';

/** @returns {LogicDocument} Source-derived simulation demonstration circuit. */
export function simulationDemo() {
  let doc = LogicDocument.create('Display writes and delayed logic');
  const entries = [
    [405,{x:0,y:0,z:0},'Write trigger',{x:0,y:120}],
    [479,{x:1,y:0,z:0},'Command Display',{x:0,y:0}],
    [479,{x:6,y:0,z:0},'Status Display',{x:260,y:0}],
    [410,{x:0,y:3,z:0},'Inverter',{x:260,y:120}],
    [667,{x:2,y:3,z:0},'Memory',{x:260,y:240}],
    [407,{x:4,y:3,z:0},'Delay 14 ticks',{x:260,y:360}],
    [405,{x:6,y:3,z:0},'Inverted output',{x:520,y:120}],
    [405,{x:8,y:3,z:0},'Memory output',{x:520,y:240}],
    [405,{x:10,y:3,z:0},'Delayed output',{x:520,y:360}],
  ];
  for (const [type,position,label,layout] of entries) {
    doc = doc.addBlock(/** @type {import('../core/validation.js').Position} */ (position),/** @type {number} */ (type));
    const id = doc.snapshot().blocks.at(-1).id;
    doc = doc.updateBlock(id,{label:/** @type {string} */ (label),layout:/** @type {{x:number,y:number}} */ (layout)});
  }
  doc = doc.updateBlock('n4',{active:true}).updateBlock('n7',{active:true});
  return doc.connect('n1','n3').connect('n1','n4').connect('n1','n5').connect('n1','n6')
    .connect('n4','n7').connect('n5','n8').connect('n6','n9')
    .setInitialText('n2','[ADD] READY').setInitialText('n3','Status:');
}
