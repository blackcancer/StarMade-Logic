/** @fileoverview Reproducible complete application coverage with a strict per-file gate. */
import {rm,mkdir,readdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),raw=root+'evidence/full-coverage/raw';
await rm(raw,{recursive:true,force:true});await mkdir(raw,{recursive:true});
const tests=(await readdir(root+'test')).filter(n=>n.endsWith('.test.js')).map(n=>'test/'+n);
const result=spawnSync(process.execPath,['--import','./test/support/register.mjs','--test',...tests],{cwd:root,stdio:'inherit',env:{...process.env,NODE_V8_COVERAGE:raw}});
const report=spawnSync(process.execPath,['tools/coverage-report.mjs'],{cwd:root,stdio:'inherit'});
const passed=result.status===0&&report.status===0;
await writeFile(root+'evidence/full-coverage/run.json',JSON.stringify({passed,testsExit:result.status,coverageExit:report.status,node:process.version},null,2)+'\n');
process.exitCode=passed?0:1;
