/**
 * @fileoverview Parse every delivered JS module; validate the native-reference lock.
 * @module check
 * @author InitSysRev
 */
'use strict';
import { readdir,readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = new URL('../',import.meta.url);
/**
 * @param {URL} directory Source directory.
 * @returns {Promise<void>} Resolves after recursive syntax validation.
 */
async function walk(directory) {
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''),directory);
    if (entry.isDirectory()) await walk(url);
    else if (/\.(?:mjs|js)$/.test(entry.name)) {
      const source = await readFile(url,'utf8');
      if (!source.includes('@fileoverview')) throw new Error(`Missing fileoverview: ${url.pathname}`);
      const result = spawnSync(process.execPath,['--check',fileURLToPath(url)],{stdio:'inherit'});
      if (result.status !== 0) throw new Error(`Invalid JavaScript: ${url.pathname}`);
    }
  }
}
for (const directory of ['src/','web/','scripts/','test/','integration/']) await walk(new URL(directory,root));
const lock = JSON.parse(await readFile(new URL('references.lock.json',root),'utf8'));
for (const entry of Object.values(lock.references)) if (!/^[0-9a-f]{40}$/.test(entry.commit)) throw new Error('Every source reference must pin a full commit SHA.');
console.log('All JS modules parse and all source references are pinned.');
