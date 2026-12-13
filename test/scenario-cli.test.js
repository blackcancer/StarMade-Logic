/**
 * @fileoverview Executed example, command-line exit codes and real worker-thread
 * protocol tests. Synthetic scenarios are not native StarMade recordings.
 * @module scenario-cli-tests
 * @author InitSysRev
 */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,writeFileSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { once } from 'node:events';
import { simulationDemo,LogicDocument,readProject,readScenario,runScenario } from '../src/index.js';
const root = fileURLToPath(new URL('../',import.meta.url));
const projectPath = join(root,'examples/display-simulation.smlogic.json');
const scenarioPath = join(root,'examples/display-simulation.smscenario.json');
const overlapPath = join(root,'examples/transient-overlap.smscenario.json');
/** @param {string[]} args Explicit CLI arguments. @returns {import('node:child_process').SpawnSyncReturns<string>} Result. */
function cli(args) { return spawnSync(process.execPath,['scripts/simulate.mjs',...args],{cwd:root,encoding:'utf8',timeout:10000}); }

test('delivered demo project matches its generator and all positive checks pass',() => {
  const doc = readProject(readFileSync(projectPath,'utf8'));
  assert.deepEqual(doc.snapshot(),simulationDemo().snapshot());
  const result = runScenario(doc,readScenario(readFileSync(scenarioPath,'utf8')));
  assert.equal(result.status,'pass'); assert.equal(result.assertions.length,9);
  assert.equal(result.invariants[0].status,'pass'); assert.equal(result.final.time,44);
  assert.equal(result.nativeGameQualified,false);
});

test('negative demo exposes transient overlap despite nine passing final-state assertions',() => {
  const result = runScenario(simulationDemo(),readScenario(readFileSync(overlapPath,'utf8')));
  assert.equal(result.status,'fail'); assert.equal(result.assertions.filter(item=>item.status==='pass').length,9);
  assert.equal(result.invariants[0].status,'fail'); assert.equal(result.invariants[0].at,0);
});

test('CLI returns 0, 1 and 2 distinctly, persists JSON and refuses to replace inputs',t => {
  const directory = mkdtempSync(join(tmpdir(),'logic-cli-')); t.after(()=>rmSync(directory,{recursive:true,force:true}));
  const out = join(directory,'result.json');
  let result = cli(['--project',projectPath,'--scenario',scenarioPath,'--output',out]);
  assert.equal(result.status,0,result.stderr); assert.match(result.stdout,/PASS:/);
  assert.equal(JSON.parse(readFileSync(out,'utf8')).status,'pass');
  result = cli(['--project',projectPath,'--scenario',overlapPath,'--output',out]);
  assert.equal(result.status,1,result.stderr); assert.match(result.stdout,/Invariant .*FAIL at 0 ticks/);
  assert.equal(JSON.parse(readFileSync(out,'utf8')).status,'fail');
  const invalidProfile = simulationDemo().snapshot(); invalidProfile.profile = 'unqualified-profile';
  const badProject = join(directory,'unsupported.json'); writeFileSync(badProject,JSON.stringify(invalidProfile));
  result = cli(['--project',badProject,'--scenario',scenarioPath,'--output',out]);
  assert.equal(result.status,2); assert.equal(JSON.parse(readFileSync(out,'utf8')).status,'blocked');
  const before = readFileSync(badProject,'utf8');
  result = cli(['--project',badProject,'--scenario',scenarioPath,'--output',badProject]);
  assert.equal(result.status,2); assert.equal(readFileSync(badProject,'utf8'),before);
  assert.equal(cli(['--help']).status,0); assert.equal(cli([]).status,2);
  assert.equal(cli(['--unknown']).status,2);
  assert.equal(cli(['--project',join(directory,'absent'),'--scenario',scenarioPath]).status,2);
  const invalid = join(directory,'invalid.json'); writeFileSync(invalid,'{');
  assert.equal(cli(['--project',projectPath,'--scenario',invalid]).status,2);
});

test('actual worker entry exchanges cloned messages in a separate thread and yields after 128 events',async t => {
  const worker = new Worker(new URL('./worker-host.mjs',import.meta.url));
  t.after(()=>worker.terminate());
  let request = 0;
  /** @param {object} command Worker request. @returns {Promise<object>} Echoed response. */
  async function send(command) {
    const response = once(worker,'message'); const requestId = ++request;
    worker.postMessage({...command,epoch:7,requestId});
    const [value] = await response;
    assert.equal(value.epoch,7); assert.equal(value.requestId,requestId); return value;
  }
  let result = await send({op:'snapshot'}); assert.equal(result.error.code,'E_STATE');
  let doc = LogicDocument.create().addBlock({x:0,y:0,z:0},410); doc = doc.connect('n1','n1');
  result = await send({op:'load',project:doc.snapshot()}); assert.equal(result.snapshot.status,'idle');
  await send({op:'send',blockId:'n1',active:false});
  result = await send({op:'batch'}); assert.equal(result.progress.processed,128); assert.equal(result.progress.reason,'budget');
  result = await send({op:'snapshot'}); assert.equal(result.snapshot.processed,128); assert.ok(result.snapshot.pending>0);
  result = await send({op:'reset'}); assert.equal(result.snapshot.processed,0); assert.equal(result.snapshot.pending,0);
  result = await send({op:'unknown'}); assert.equal(result.error.code,'E_FORMAT');
  result = await send({op:'snapshot'}); assert.equal(result.snapshot.status,'idle');
});
