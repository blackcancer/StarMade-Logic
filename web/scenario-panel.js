import {technical,translate} from './language.js';
import {icon} from './interface-icons.js';
/** @fileoverview Scenario authoring shares the CLI format and executes in a cancellable worker. */
import {readScenario,simulationFingerprint} from '/src/index.js';
import {manualActivation} from '/src/simulation/BehaviorRegistry.js';
import {blockReference} from '/src/visual/BlockReference.js';

export function scenarioPanel(doc,host){
 const $=id=>doc.getElementById(id),tr=key=>translate(doc,key);
 const dialog=$('scenario-dialog'),list=$('scenario-list'),message=$('scenario-result');
 const mode=$('scenario-mode'),block=$('scenario-block'),value=$('scenario-value'),text=$('scenario-text');
 let data,recording,report,worker,epoch=0;
 function stop(){
   epoch++;worker?.terminate();worker=null;$('scenario-cancel').hidden=true;
 }
 function reset(state){
   stop();
   data=state?.data??{format:'starmade-logic-scenario',schemaVersion:2,timeUnit:'server-tick',name:'Circuit test',until:14,stimuli:[],assertions:[],invariants:[]};
   report=state?.report;recording=!!state?.recording;message.textContent='';
   $('scenario-name').value=data.name;$('scenario-end').value=data.until;
   $('scenarios').replaceChildren(icon(doc,recording?'record':'test'),recording?'Recording':'Tests');
 }
 reset();
 function save(){
   data.name=$('scenario-name').value;
   data.until=$('scenario-end').valueAsNumber;
   return {data,recording,report};
 }
 const reference=id=>blockReference(host.document().block(id));
 const labelFor=id=>{try{return reference(id);}catch{return 'Missing block '+id;}};
 const contents=()=>readScenario(JSON.stringify(save().data));
 function changed(){report=null;stop();message.textContent='';}
 $('scenario-name').oninput=$('scenario-end').oninput=changed;
 function render(){
   stop();message.textContent='';list.replaceChildren();
   for(const [key,type] of [['stimuli','Set'],['assertions','Assert'],['invariants','Exclude']]){
     data[key].forEach((item,i)=>{
       const row=doc.createElement('div'),remove=doc.createElement('button');
       const label=item.blockIds?item.blockIds.map(labelFor).join(' + '):item.at+' '+tr('ticks')+' · '+labelFor(item.blockId)+' · '+(Object.hasOwn(item,'text')?JSON.stringify(item.text):tr(item.active?'ON':'OFF'));
       row.textContent=tr(type)+' · '+label;
       remove.append(icon(doc,'close'));remove.setAttribute('aria-label',tr('Remove')+' '+label);
       remove.onclick=()=>{data[key].splice(i,1);changed();render();};row.append(remove);list.append(row);
     });
   }
   $('scenario-record').textContent=translate(doc,recording?'Stop recording':'Record inputs');
 }
 function options(){
   const selected=host.document().readOnly().blocks.find(b=>b.id===block.value);
   const display=selected?.type===479;
   value.querySelector('[value=off]').disabled=mode.value==='input'&&manualActivation(selected?.type)==='pulse';
   value.querySelector('[value=text]').disabled=!display;
   value.value=display?'text':'on';text.hidden=!display;
   value.disabled=display;$('scenario-add').disabled=!selected;
 }
 function blocks(){
   block.replaceChildren();
   for(const item of host.document().readOnly().blocks){
     if(mode.value==='check'||item.type===479||manualActivation(item.type))block.add(new window.Option(blockReference(item),item.id));
   }
   options();
 }
 mode.onchange=blocks;block.onchange=options;
 async function attempt(action){
   try{await action();}catch(error){stop();message.textContent=technical(doc,error);}
 }
 $('scenarios').onclick=()=>{
   const inputs=$('table-inputs'),output=$('table-output');inputs.replaceChildren();output.replaceChildren();
   for(const item of host.document().readOnly().blocks){
     if(item.type!==479)output.add(new window.Option(blockReference(item),item.id));
     if(manualActivation(item.type)==='toggle'){
       const label=doc.createElement('label'),input=doc.createElement('input');
       input.type='checkbox';input.value=item.id;label.append(input,blockReference(item));inputs.append(label);
     }
   }
   blocks();dialog.showModal();render();
 };
 $('scenario-new').onclick=()=>{reset();render();};
 $('scenario-close').onclick=()=>{stop();dialog.close();};
 dialog.oncancel=stop;
 $('scenario-add').onclick=()=>attempt(()=>{
   const at=$('scenario-tick').valueAsNumber;
   if(!Number.isSafeInteger(at)||at<0)throw new Error('Choose a non-negative tick.');
   changed();
   const item={at,blockId:block.value,...(value.value==='text'?{text:text.value}:{active:value.value==='on'})};
   if(mode.value==='input')data.stimuli.push(item);
   else{
     const ids=new Set([...data.assertions,...data.invariants].map(check=>check.id));
     let i=1;while(ids.has('check-'+i))i++;
     data.assertions.push({...item,id:'check-'+i});
   }
   $('scenario-end').value=Math.max(at,$('scenario-end').valueAsNumber);render();
 });
 $('scenario-save').onclick=()=>attempt(()=>host.download(JSON.stringify(contents(),null,2),'test.smscenario.json','application/json'));
 $('scenario-record').onclick=()=>{recording=!recording;reset(save());render();if(recording)dialog.close();};
 function record(input,at){
   if(!recording)return;
   report=null;data.stimuli.push({...input,at});$('scenario-end').value=Math.max(at,$('scenario-end').valueAsNumber);
 }
 function run(tasks){
   stop();const current=epoch;
   const source=host.document(),results=[];
   if(!tasks[0].kind)report=null;
   worker=new Worker(globalThis.STARMADE_LOGIC_HOST?.workerUrl??'/web/simulation-worker.js',{type:globalThis.STARMADE_LOGIC_HOST?.workerType??'module'});
   message.textContent='';$('scenario-cancel').hidden=false;
   worker.addEventListener('error',e=>{if(current!==epoch)return;stop();message.textContent=technical(doc,e,'E_WORKER');});
   worker.addEventListener('message',e=>{
     if(current!==epoch)return;
     const {error,result}=e.data;
     if(error){results.push({name:tasks[0].scenario?.name,error:error.message});message.textContent+=technical(doc,error,'E_WORKER')+'\n';}
     else if(result.rows){
       const task=tasks[0];
       message.textContent=[...task.inputs,task.output].map(reference).join(' | ')+'\n'+result.rows.map(row=>[...row.inputs,row.output].map(Number).join(' | ')).join('\n');
     }else{
       results.push(result);
       message.textContent+=result.name+' · '+tr(result.status)+'\n';
       if(result.blockedReason)message.textContent+=technical(doc,{message:result.blockedReason},'E_SIMULATION')+'\n';
       for(const entry of result.assertions){
         const actual=entry.actual;
         const detail=entry.status==='fail'?' · '+tr('expected')+' '+JSON.stringify(entry.expected)+' · '+tr('got')+' '+JSON.stringify({active:actual.active,text:actual.text}):'';
         message.textContent+=entry.id+' · '+reference(entry.blockId)+' · '+entry.at+' '+tr('ticks')+' · '+tr(entry.status)+detail+'\n';
       }
       for(const entry of result.invariants)message.textContent+=entry.id+' · '+tr(entry.status)+'\n';
     }
     const {scenario}=tasks.shift();
     if(tasks.length)send();
     else{
       if(scenario)report={identity:simulationFingerprint(source),results};
       stop();
     }
   });
   function send(){worker.postMessage({op:'scenario',project:source.readOnly(),task:tasks[0]});}
   send();
 }
 $('scenario-run').onclick=()=>attempt(()=>run([{scenario:contents()}]));
 $('scenario-cancel').onclick=()=>{stop();message.textContent=translate(doc,'Stopped');};
 $('table-run').onclick=()=>attempt(()=>run([{kind:'table',inputs:[...$('table-inputs').querySelectorAll('input:checked')].map(e=>e.value),output:$('table-output').value,until:$('scenario-end').valueAsNumber}]));
 $('scenario-load').onclick=()=>$('scenario-file').click();
 $('scenario-batch').onclick=()=>$('scenario-files').click();
 for(const input of [$('scenario-file'),$('scenario-files')])input.onchange=()=>attempt(async()=>{
   const files=[...input.files];input.value='';if(!files.length)return;
   stop();const current=epoch,tasks=[];
   for(const file of files){
     if(file.size>2097152)throw new Error('Scenario exceeds 2 MiB.');
     const scenario=readScenario(await file.text());
     for(const item of [...scenario.stimuli,...scenario.assertions])reference(item.blockId);
     for(const item of scenario.invariants)item.blockIds.forEach(reference);
     tasks.push({scenario});
   }
   if(current!==epoch)return;
   if(input.multiple)run(tasks);
   else{reset({data:tasks[0].scenario});render();}
 });
 function results(){
   return report?.identity===simulationFingerprint(host.document())?report.results:[];
 }
 return {reset,save,record,results};
}
