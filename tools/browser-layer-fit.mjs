/** @fileoverview Native palette, physical textures and two-axis signal Fit acceptance. */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const out=new URL('../evidence/layer-fit/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(String(e)));
const check=s=>{checks.push(s);console.log('PASS:',s);};
try{
  await page.goto(process.env.STARMADE_LOGIC_URL??'http://127.0.0.1:39055/',{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#block-list small')?.textContent.includes('Rail'));
  assert.equal(await page.evaluate(()=>globalThis.SML_NATIVE_VIEW_DIAGNOSTICS().ready),false);
  const labels=await page.locator('#block-list .block-words').allTextContents();
  assert(labels.every(s=>/^[A-Z]+\d+.+#\d+$/.test(s)));assert(labels.every(s=>!/^n\d/.test(s)));
  check('Native names and single references load before opening 3D');
  await page.locator('[data-library="palette"]').click();await page.locator('[data-category="outputs"]').click();
  for(const query of ['RAIL_BASIC','RAIL_ROTATOR','PLEX_DOOR','FORCEFIELD_BLUE']){
    await page.locator('#palette-search').fill(query);
    assert(await page.locator('#component-palette [data-component-type]').count()>0,query);
  }
  await page.locator('[data-category="logic"]').click();await page.locator('#palette-search').fill('CONSOLE');
  assert.equal(await page.locator('#component-palette [data-component-type]').count(),0);
  await page.locator('[data-category="all"]').click();assert(await page.locator('#component-palette [data-component-type]').count()>0);
  check('Rails, doors and forcefields appear in Outputs; consoles remain available outside Logic');
  await page.locator('[data-view="layer"]').click();
  const node=page.locator('#diagram [data-block-id="n6"]'),tile=node.locator('image');
  await tile.waitFor();
  const railImages=await Promise.all(['n6','n7','n12','n13'].map(id=>page.locator(`#diagram [data-block-id="${id}"] image`).getAttribute('href')));
  assert.equal(new Set(railImages).size,4,'Four native rail orientations must have four rotated textures');
  const rotationErrors=await page.evaluate(async urls=>{
    const images=await Promise.all(urls.map(async src=>{const image=new Image();image.src=src;await image.decode();return image;}));
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');
    return [[0,90],[1,180],[3,270]].map(([index,degrees])=>{
      ctx.resetTransform();ctx.clearRect(0,0,128,128);ctx.translate(64,64);ctx.rotate(degrees*Math.PI/180);ctx.drawImage(images[2],-64,-64);
      const expected=ctx.getImageData(0,0,128,128).data;
      ctx.resetTransform();ctx.clearRect(0,0,128,128);ctx.drawImage(images[index],0,0);const actual=ctx.getImageData(0,0,128,128).data;
      return actual.reduce((sum,value,i)=>sum+Math.abs(value-expected[i]),0)/actual.length;
    });
  },railImages);
  assert(rotationErrors.every(error=>error<2),`Rail rotation pixel differences: ${rotationErrors}`);
  check('Rail arrows follow the physical loop: right, down, left, up');
  const off=await tile.getAttribute('href'),offId=Number(await tile.getAttribute('data-block-texture'));
  assert(off.startsWith('data:image/png;base64,'));assert.equal(await page.locator('#diagram [data-symbol]').count(),0);
  assert.match(await node.getAttribute('aria-label'),/^RL6 · .+ #\d+$/);
  await page.locator('#sim-step').click();await page.waitForFunction(()=>document.querySelector('#sim-cursor').value==='1');
  const on=await tile.getAttribute('href'),onId=Number(await tile.getAttribute('data-block-texture'));
  assert.equal(offId,onId);assert.equal(off,on);assert.equal(await node.getAttribute('data-active'),'true');
  await page.locator('#sim-prev').click();assert.equal(await tile.getAttribute('href'),off);
  await page.locator('#sim-step').click();assert.equal(await tile.getAttribute('href'),on);
  check('Rail contact playback keeps its native unpaired texture and updates activation state');
  const tiles=()=>page.locator('#diagram [data-block-id]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.dataset.blockId,{active:n.dataset.active,id:Number(n.querySelector('image').dataset.blockTexture),image:n.querySelector('image').getAttribute('href')}])));
  let previous=await tiles(),changed=false;
  for(let step=2;step<=40&&!changed;step++){
    await page.locator('#sim-step').click();await page.waitForFunction(n=>Number(document.querySelector('#sim-cursor').value)===n,step);
    const current=await tiles(),id=Object.keys(current).find(id=>current[id].image!==previous[id].image);
    if(id){
      assert.notEqual(current[id].active,previous[id].active);
      assert.equal(Math.abs(current[id].id-previous[id].id),1);
      await page.locator('#sim-prev').click();assert.deepEqual((await tiles())[id],previous[id]);
      await page.locator('#sim-step').click();assert.deepEqual((await tiles())[id],current[id]);changed=true;
    }
    previous=current;
  }
  assert(changed,'Clock must activate a block with paired native textures');
  check('Paired native OFF/ON textures follow Previous/Next without changing authoring state');
  await page.screenshot({path:new URL('layer.png',out).pathname});
  await page.locator('#export-menu > summary').click();const downloadPromise=page.waitForEvent('download');await page.locator('#svg').click();
  const download=await downloadPromise;const stream=await download.createReadStream();let svg='';for await(const chunk of stream)svg+=chunk;
  assert(svg.includes(off));assert(svg.includes('data:image/png;base64,'));assert(!svg.includes('blob:'));
  check('Layer SVG export embeds initial-state textures and remains portable');
  await page.locator('[data-view="timeline"]').click();
  const fitted=async()=>{
    await page.locator('#fit').click();
    const sizes=await page.locator('#diagram').evaluate(panel=>{const r=panel.firstElementChild.getBoundingClientRect();return {w:r.width,h:r.height,pw:panel.clientWidth,ph:panel.clientHeight,sw:panel.scrollWidth,sh:panel.scrollHeight,left:panel.scrollLeft,top:panel.scrollTop};});
    assert(sizes.w<=sizes.pw+1&&sizes.h<=sizes.ph+1,JSON.stringify(sizes));
    assert(sizes.sw<=sizes.pw+1&&sizes.sh<=sizes.ph+1,JSON.stringify(sizes));assert.equal(sizes.left,0);assert.equal(sizes.top,0);
  };
  await fitted();await page.locator('#zoom-in').click();await fitted();
  for(let i=Number(await page.locator('#sim-cursor').inputValue())+1;i<=22;i++){await page.locator('#sim-step').click();await page.waitForFunction(n=>Number(document.querySelector('#sim-cursor').value)===n,i);}
  await fitted();await page.setViewportSize({width:1100,height:800});await fitted();
  await page.locator('#toggle-panels').click();await fitted();
  await page.screenshot({path:new URL('signals-fit.png',out).pathname});
  check('Signals Fit contains every row and column after zoom, playback and panel resize');
  assert.deepEqual(errors,[]);await writeFile(new URL('browser.json',out),JSON.stringify({url:page.url(),checks,errors},null,2)+'\n');
}catch(error){await page.screenshot({path:new URL('failure.png',out).pathname});throw error;}finally{await browser.close();}
