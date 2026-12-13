/** @fileoverview Capture a clean local workbench with numbered callouts. Usage: node scripts/manual-captures.cjs http://127.0.0.1:PORT */
const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:800}});
  const captures={};
  await page.goto(process.argv[2]);
  await page.waitForSelector('#diagram [data-wire]');
  const click=selector=>page.click(selector);
  async function shot(id,...selectors){
   await page.mouse.move(2,2);
   await page.waitForTimeout(430);
   const coords=[];
   for(const selector of selectors){
    const box=await page.locator(selector).first().boundingBox();
    if(!box||box.y+box.height<0||box.y>798)throw Error(id+' '+selector+' '+JSON.stringify(box));
    coords.push(box);
   }
   const image=await page.screenshot();
   captures[id]=await page.evaluate(async({data,coords})=>{
    const canvas=document.createElement('canvas'),img=new Image();
    img.src='data:image/png;base64,'+data;await img.decode();
    canvas.width=img.width;canvas.height=img.height;
    const c=canvas.getContext('2d');c.drawImage(img,0,0);
    c.fillStyle='#06101b60';c.fillRect(0,0,img.width,img.height);
    coords.forEach(({x,y,width:w,height:h},i)=>{
     c.drawImage(img,x,y,w,h,x,y,w,h);
     c.strokeStyle='#ffcb70';c.lineWidth=3;c.strokeRect(x-3,y-3,w+6,h+6);
     const left=x+w+48>img.width||w>300||coords.some((other,j)=>i!==j&&Math.abs(other.x-x-w)<60&&Math.abs(other.y-y)<65);
     const cx=Math.max(24,Math.min(img.width-24,left?x-25:x+w+25));
     const cy=Math.max(24,Math.min(img.height-24,y+Math.min(32,h/2)+(i&&Math.abs(coords[0].y-y)<48&&Math.abs(coords[0].x+coords[0].width-x-w)<60?16:0)));
     c.beginPath();c.arc(cx,cy,20,0,Math.PI*2);c.fillStyle='#ffcb70';c.fill();c.strokeStyle='#091421';c.stroke();
     c.fillStyle='#091421';c.font='bold 26px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),cx,cy);
    });
    return canvas.toDataURL('image/webp',0.88);
   },{data:image.toString('base64'),coords});
   console.log(id,captures[id].length);
  }
  await click('[data-library=placed]');
  await shot('schematic','#diagram [data-block-id=n1]','[data-inspector=links]');
  await click('#project-home');await shot('project','#home-blank','#project-query');await click('#projects-close');
  await click('#patterns summary');await shot('groups','#pattern-title','[data-save-stage]');await click('#patterns summary');
  await click('#block-list [data-block-id=n18]');await click('[data-inspector=links]');
  await shot('wire','#diagram [data-block-id=n18]','[data-panel=links] [data-peer]');
  await click('[data-inspector=runtime]');await shot('playback','#sim-step','#sim-breakpoint-label');
  await click('[data-view=layer]');await click('#position-tab');await shot('layer','#layer-control','#physical-position');
  await click('[data-view=timeline]');await shot('timeline','#probe-pin','#signal-cause');
  await click('[data-view=native]');await page.waitForFunction(()=>window.SML_NATIVE_VIEW_DIAGNOSTICS?.().rendered>2);
  await click('#native-section summary');await shot('native','#native-cube','#section-mode');
  await click('[data-view=schematic]');await click('#problem-status');
  await shot('problems','#problem-query','#problem-list button');await click('#problem-close');
  await click('#file-menu summary');await click('#drawing');await page.waitForSelector('#drawing-preview [data-wire]');
  await shot('drawing','#drawing-number','#drawing-save');await click('#drawing-close');
  await click('#file-menu summary');await click('#demo');await click('[data-library=placed]');await click('#block-list [data-block-id=n2]');await click('#terminal-tab');await click('#display-expand');
  await shot('display','#display-source','#display-result');
  fs.mkdirSync('web/manual',{recursive:true});
  for(const [id,pic] of Object.entries(captures)){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1366 800"><image width="1366" height="800" href="'+pic+'"/></svg>';
   fs.writeFileSync('web/manual/'+id+'.svg',svg);
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
