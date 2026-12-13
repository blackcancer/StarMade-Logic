/** @fileoverview Regression tests for the blocking per-file gate and complete source inventory. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {coverageViolations} from '../tools/coverage-policy.mjs';
import {applicationFiles,generated} from './support/coverage-scope.mjs';
test('gate rejects uncovered lines, branches and rounded 100 percentages per file',()=>{
 const metric=(total,covered)=>({total,covered,pct:100}),pass={file:'pass',lines:metric(10,10),branches:metric(5,5)};
 const rows=[pass,{...pass,file:'line',lines:metric(100000,99999)},{...pass,file:'branch',branches:metric(100000,99999)},{...pass,file:'missing',branches:undefined},{...pass,file:'negative',lines:metric(-1,-1)},{...pass,file:'fractional',lines:metric(.5,.5)}];
 assert.deepEqual(coverageViolations(rows).map(r=>r.file),['line','branch','missing','negative','fractional']);assert.deepEqual(coverageViolations([{lines:metric(0,0),branches:metric(0,0)}]),[]);
});
test('all maintained browser/server/runtime sources are inventoried independently of test imports',async()=>{
 const files=await applicationFiles();assert.equal(files.length,new Set(files).size);
 for(const file of ['web/app.js','web/schematic-worker.js','web/simulation-worker.js','web/native/runtime.js','web/native-controller.js','src/server/NativeAssetHost.js','scripts/start.mjs','scripts/browser-zlib.js','src/interaction/ConstructionTool.js'])assert(files.includes(file),file);
 assert.deepEqual(Object.keys(generated).sort(),['web/native/bundle.js','web/native/decoder.js']);for(const source of ['web/native/runtime.js','scripts/browser-decoder-entry.js'])assert(files.includes(source));
});
