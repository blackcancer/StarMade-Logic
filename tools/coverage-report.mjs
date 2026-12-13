/** @fileoverview Fail per-file coverage on every owned application source, even never loaded files. */
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {mergeScriptCovs} from '@bcoe/v8-coverage';
import v8ToIstanbul from 'v8-to-istanbul';
import coverage from 'istanbul-lib-coverage';
import report from 'istanbul-lib-report';
import reports from 'istanbul-reports';
import {coverageViolations} from './coverage-policy.mjs';
import {applicationFiles,root,generated} from '../test/support/coverage-scope.mjs';
const base=fileURLToPath(root),out=path.join(base,'evidence/full-coverage'),raw=path.join(out,'raw');
const files=await applicationFiles(),records=new Map(files.map(name=>[name,[]]));
for(const entry of await readdir(raw)){
 if(!entry.endsWith('.json'))continue;
 const data=JSON.parse(await readFile(path.join(raw,entry),'utf8'));
 for(const script of data.result??[]){
  let name;try{name=script.url.startsWith('file:')?path.relative(base,fileURLToPath(script.url)):new URL(script.url).pathname.slice(1);}catch{continue;}
  if(records.has(name))records.get(name).push(script);
 }
}
const map=coverage.createCoverageMap({});
for(const [name,runs] of records){
 const source=await readFile(path.join(base,name),'utf8');
 if(/(?:istanbul|c8|v8) ignore|node:coverage (?:disable|ignore)/.test(source))throw new Error('Coverage suppression is forbidden in application source: '+name);
 if(!runs.length)runs.push({functions:[{functionName:'(never loaded)',isBlockCoverage:true,ranges:[{startOffset:0,endOffset:source.length,count:0}]}]});
 for(const script of [mergeScriptCovs(runs)]){const converter=v8ToIstanbul(path.join(base,name),0,{source});await converter.load();converter.applyCoverage(script.functions);map.merge(converter.toIstanbul());}
}
await mkdir(out,{recursive:true});const context=report.createContext({dir:out,coverageMap:map});
for(const format of ['text','html','json','json-summary'])reports.create(format).execute(context);
const failing=coverageViolations(map.files().map(file=>({file:path.relative(base,file),...map.fileCoverageFor(file).toSummary().data}))); 
await writeFile(path.join(out,'gate.json'),JSON.stringify({passed:failing.length===0,threshold:{lines:100,branches:100,perFile:true},files,generated,failing},null,2)+'\n');
if(failing.length){console.error(`NON CONFORME: ${failing.length}/${files.length} files below 100% lines/branches.`);process.exitCode=1;}
