/** @fileoverview Browser acceptance for a retained playback cursor beyond the former 512-frame limit. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:900}});
const errors=[];page.on('pageerror',error=>errors.push(String(error)));
try {
  await page.setContent(await readFile(path.join(root,'offline/StarMade-Logic.html'),'utf8'),{waitUntil:'load'});
  await page.locator('[data-view="timeline"]').click();
  await page.locator('#sim-reset').click();
  await page.waitForFunction(()=>document.querySelector('#sim-status')?.textContent==='Rail contact preview');
  const cursorPosition=()=>page.locator('#sim-cursor').evaluate(element=>{const rect=element.getBoundingClientRect();return {x:rect.x,y:rect.y,right:rect.right};});
  const fixedPosition=await cursorPosition();
  const toolbarRight=await page.locator('.simulation-toolbar').evaluate(element=>element.getBoundingClientRect().right);
  assert.ok(toolbarRight-fixedPosition.right<20);
  await page.evaluate(async()=>{
    const next=document.querySelector('#sim-step');
    const cursor=document.querySelector('#sim-cursor');
    for(let index=1;index<=520;index++){
      if(next.disabled)throw new Error(`Next disabled before step ${index}`);
      next.click();
      const deadline=performance.now()+10000;
      while(Number(cursor.max)!==index){
        if(performance.now()>deadline)throw new Error(`Step ${index} was not retained`);
        await new Promise(resolve=>setTimeout(resolve,0));
      }
    }
  });
  assert.deepEqual(await cursorPosition(),fixedPosition);
  assert.equal(await page.locator('#sim-cursor').getAttribute('max'),'520');
  await page.locator('#sim-time').evaluate(element=>{element.textContent='Long signal status '.repeat(30);});
  assert.deepEqual(await cursorPosition(),fixedPosition);
  await page.setViewportSize({width:900,height:900});
  const narrowPosition=await cursorPosition();
  const narrowToolbarRight=await page.locator('.simulation-toolbar').evaluate(element=>element.getBoundingClientRect().right);
  assert.ok(narrowToolbarRight-narrowPosition.right<20);
  await page.setViewportSize({width:1280,height:900});
  await page.locator('#sim-cursor').evaluate(element=>{element.value='0';element.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('#sim-cursor').inputValue(),'0');
  assert.match(await page.locator('#sim-time').innerText(),/^Step 0 · 520 recorded/);
  await page.locator('#activity-panel > summary').click();
  assert.match(await page.locator('#sim-trace-info').innerText(),/all playback steps retained/);
  assert.equal(await page.locator('#sim-prev').isDisabled(),true);
  await page.locator('#sim-step').click();
  assert.equal(await page.locator('#sim-cursor').inputValue(),'1');
  assert.equal(await page.locator('#sim-cursor').getAttribute('max'),'520');
  await page.locator('#sim-run').click();
  await page.waitForFunction(()=>Number(document.querySelector('#sim-cursor')?.value)>=2);
  await page.locator('#sim-pause').click();
  assert.equal(await page.locator('#sim-cursor').getAttribute('max'),'520');
  await page.locator('#sim-cursor').evaluate(element=>{element.value='1';element.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('#sim-prev').click();
  assert.equal(await page.locator('#sim-cursor').inputValue(),'0');
  const download=page.waitForEvent('download');
  await page.locator('#sim-export').click();
  await download;
  await page.waitForFunction(()=>document.querySelector('#sim-status')?.textContent==='Replay');
  assert.equal(await page.locator('#sim-cursor').inputValue(),'0');
  assert.equal(await page.locator('#sim-cursor').getAttribute('max'),'520');
  await page.locator('#sim-cursor').evaluate(element=>{element.value='520';element.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('#sim-cursor').inputValue(),'520');
  await page.locator('#sim-prev').click();
  assert.equal(await page.locator('#sim-cursor').inputValue(),'519');
  await page.locator('#sim-step').click();
  assert.equal(await page.locator('#sim-cursor').inputValue(),'520');
  assert.equal(await page.locator('#sim-cursor').getAttribute('max'),'520');
  assert.deepEqual(errors,[]);
  console.log('PASS: 520 steps retained; Previous, Next and range cursor only move playback position.');
} finally {await browser.close();}
