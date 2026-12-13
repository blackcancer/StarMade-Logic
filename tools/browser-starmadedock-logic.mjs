/** @fileoverview Browser import and signal-render checks for public StarMade Dock Logic templates. */
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'evidence/starmadedock-logic');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];page.on('pageerror',error=>errors.push(String(error)));
page.on('console',message=>{if(message.type()==='error')console.log('PAGE ERROR',message.text());});
const checks=[];
try {
  await page.setContent(await readFile(path.join(root,'offline/StarMade-Logic.html'),'utf8'),{waitUntil:'load'});
  for(const [name,count] of [['1-bit-memory.smtpl',1871],['7-segment-decoder.smtpl',71],['airlock-controller.smtpl',70]]){
    const started=Date.now();console.log('Importing',name);
    await page.locator('#template-file').setInputFiles(path.join(root,'test/fixtures/starmadedock',name));
    console.log('File assigned after',Date.now()-started,'ms');
    await page.waitForFunction(expected=>document.querySelector('#block-count')?.textContent===String(expected),count,{timeout:30000});
    console.log('Count reached after',Date.now()-started,'ms');
    assert.equal(await page.locator('#block-count').innerText(),String(count));checks.push({name,blocks:count});
  }
  await page.locator('[data-view="timeline"]').click();
  assert.equal(await page.locator('[data-signal-lane="true"]').count(),69);
  await page.locator('[data-inspector="runtime"]').click();
  await page.locator('#sim-reset').click();
  await page.waitForFunction(()=>document.querySelector('#sim-status')?.textContent==='idle');
  await page.locator('#sim-on').click();
  await page.waitForFunction(()=>!document.querySelector('#sim-step')?.disabled);
  await page.locator('#sim-step').click();
  await page.waitForFunction(()=>document.querySelector('#sim-time')?.textContent?.startsWith('Step 1 ·'));
  assert.match(await page.locator('#diagram [data-block-id="n1"] title').textContent(),/ON/);
  await page.locator('[data-view="native"]').click();
  await page.locator('#native-files').setInputFiles(process.env.STARMADE_DIR);
  await page.waitForFunction(()=>globalThis.SML_NATIVE_VIEW_DIAGNOSTICS()?.rendered>4,{timeout:60000});
  const diagnostics=await page.evaluate(()=>globalThis.SML_NATIVE_VIEW_DIAGNOSTICS());
  assert.equal(diagnostics.nativeBlocks,70);
  assert.equal(diagnostics.shaderErrors.length,0);
  await page.screenshot({path:path.join(output,'airlock-signals-3d.png')});
  assert.deepEqual(errors,[]);
  await writeFile(path.join(output,'browser.json'),JSON.stringify({status:'PASS',checks,diagnostics:{nativeBlocks:diagnostics.nativeBlocks,connections:diagnostics.connections,shaderErrors:diagnostics.shaderErrors},errors},null,2)+'\n');
  console.log('PASS: three public Logic SMTPL files import; airlock signal and native 3D render.');
} catch(error){
  await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});
  await writeFile(path.join(output,'browser.json'),JSON.stringify({status:'FAIL',checks,error:String(error),errors},null,2)+'\n');
  throw error;
} finally {await browser.close();}
