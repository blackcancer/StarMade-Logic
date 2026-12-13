/** @fileoverview Run scenarios and truth tables with independent, bounded model sessions. */
import {runScenario} from '../src/simulation/ScenarioRunner.js';
import {manualActivation} from '../src/simulation/BehaviorRegistry.js';

export function truthTable(document,inputs,output,until){
  if(!inputs.length||inputs.length>8||inputs.some(id=>manualActivation(document.block(id).type)!=='toggle'))
    throw new Error('Choose one to eight toggle inputs.');
  const rows=[];
  for(let mask=0;mask<2**inputs.length;mask++){
    const stimuli=inputs.map((blockId,i)=>({at:0,blockId,active:!!(mask&(1<<(inputs.length-i-1)))}));
    const result=runScenario(document,{format:'starmade-logic-scenario',schemaVersion:2,timeUnit:'server-tick',name:'Truth table',until,stimuli,
      assertions:[{id:'sample',at:until,blockId:output,active:true}],invariants:[]});
    if(result.status==='blocked')throw new Error(result.blockedReason);
    rows.push({inputs:stimuli.map(s=>s.active),output:result.assertions[0].actual.active});
  }
  return rows;
}

export function evaluate(document,task){
  if(task.kind==='table')return {rows:truthTable(document,task.inputs,task.output,task.until)};
  const result=runScenario(document,task.scenario);
  return {name:result.name,status:result.status,blockedReason:result.blockedReason,assertions:result.assertions,invariants:result.invariants};
}
