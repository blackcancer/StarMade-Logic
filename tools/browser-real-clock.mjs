/** @fileoverview Offline-browser acceptance of the supplied Arkahys SMTPL fixture. */
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'evidence/real-clock');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];
page.on('pageerror',error=>errors.push(String(error)));
try {
  await page.setContent(await readFile(path.join(root,'offline/StarMade-Logic.html'),'utf8'),{waitUntil:'load'});
  await page.locator('#template-file').setInputFiles(path.join(root,'test/fixtures/arkahys-10hz-clock.smtpl'));
  await page.waitForFunction(()=>document.querySelector('#block-count')?.textContent?.trim()==='22');
  await page.locator('#sim-reset').click();
  await page.waitForFunction(()=>document.querySelector('#sim-status')?.textContent?.trim()==='Rail contact preview');
  const diagnostics=await page.locator('#sim-diagnostics').innerText();
  assert.match(diagnostics,/W_RAIL_PREVIEW: n1/);
  assert.match(diagnostics,/W_RAIL_PREVIEW: n6/);
  assert.match(diagnostics,/n6 → n7 → n13 → n12 → n6/);
  assert.match(diagnostics,/0\/1 activation modules active initially/);
  assert.equal(await page.locator('#sim-on').isDisabled(),true);
  await page.locator('#sim-step').click();
  await page.waitForFunction(()=>document.querySelector('#sim-time')?.textContent?.startsWith('Step 1 ·'));
  assert.match(await page.locator('#sim-time').innerText(),/rail n6/);
  assert.deepEqual(errors,[]);
  await page.screenshot({path:path.join(output,'clock-import.png')});
  await writeFile(path.join(output,'browser.json'),JSON.stringify({status:'PASS',blocks:22,simulation:'manual rail-contact preview',diagnostics,errors},null,2)+'\n');
  console.log('PASS: SMTPL imports and manual rail-contact preview starts without a physical timing claim.');
} catch (error) {
  await page.screenshot({path:path.join(output,'clock-import-failure.png')}).catch(()=>{});
  await writeFile(path.join(output,'browser.json'),JSON.stringify({status:'FAIL',error:String(error),errors},null,2)+'\n');
  throw error;
} finally { await browser.close(); }
