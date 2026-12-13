#!/usr/bin/env node
/**
 * @fileoverview Run a deterministic scenario without a browser or native SDKs.
 * Exit codes: 0=model checks pass, 1=assertion/invariant failure, 2=blocked or invalid.
 * @module simulate-cli
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { readFile,writeFile,stat } from 'node:fs/promises';
import { readProject,readScenario,runScenario } from '../src/index.js';
/** @param {string} path Explicit caller-selected file. @param {number} limit Byte budget. @returns {Promise<string>} UTF-8 content. */
async function readBounded(path,limit) {
  if ((await stat(path)).size > limit) throw new Error(`Input exceeds byte budget: ${path}`);
  return readFile(path,'utf8');
}
try {
  const {values} = parseArgs({options:{project:{type:'string'},scenario:{type:'string'},output:{type:'string'},help:{type:'boolean'}}});
  if (values.help) console.log('Usage: npm run simulate -- --project circuit.smlogic.json --scenario test.smscenario.json [--output result.json]');
  else {
    if (!values.project || !values.scenario) throw new Error('Both --project and --scenario are required.');
    if (values.output && [values.project,values.scenario].some(path => resolve(path) === resolve(values.output))) throw new Error('Output must not overwrite a project or scenario input.');
    const project = readProject(await readBounded(values.project,64*1024*1024));
    const scenario = readScenario(await readBounded(values.scenario,2*1024*1024));
    const result = runScenario(project,scenario);
    const json = JSON.stringify(result,null,2)+'\n';
    if (values.output) await writeFile(values.output,json,'utf8');
    console.log(`${result.status.toUpperCase()}: ${result.name}; ${result.assertions.filter(item => item.status === 'pass').length}/${result.assertions.length} assertions passed.`);
    console.log(`Model: ${result.model}. Native-game qualification: NOT RUN.`);
    for (const invariant of result.invariants) console.log(`Invariant ${invariant.id}: ${invariant.status.toUpperCase()}${invariant.status === 'fail' ? ` at ${invariant.at} ticks, event ${invariant.event}` : ''}.`);
    if (result.blockedReason) console.error(result.blockedReason);
    process.exitCode = result.status === 'pass' ? 0 : result.status === 'fail' ? 1 : 2;
  }
} catch (error) { console.error(`${error.code ?? 'E_CLI'}: ${error.message}`); process.exitCode = 2; }
