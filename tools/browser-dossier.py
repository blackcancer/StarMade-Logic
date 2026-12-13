"""Exercise the actual portable-editor dossier export and print it to a sample PDF.

The PDF comes from the application's exported HTML, not an independently invented
report. No game resources or fonts are distributed. This campaign deliberately
works in a browser document without SubtleCrypto; its SHA-256 is compared with
Python hashlib on the exact downloaded authoring JSON bytes.
"""
from pathlib import Path
import hashlib,json,os,shutil,traceback
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence/alpha7';OUT.mkdir(parents=True,exist_ok=True)
report={'release':'0.1.0-alpha.7','status':'NOT_RUN','checks':[]}
errors=[];requests=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
  report['browserVersion']=browser.version
  page=browser.new_page(viewport={'width':1440,'height':960});page.set_default_timeout(15000)
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.on('request',lambda req:requests.append(req.url) if req.url.startswith(('https:','http:')) else None)
  page.evaluate("""()=>{window.__exports=[];const make=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{if(b.type!=='text/javascript')window.__exports.push(b);return make(b);};}""")
  page.set_content((ROOT/'offline/StarMade-Logic.html').read_text(),wait_until='load')
  page.locator('#file-menu > summary').click();page.locator('#demo').click()
  page.locator('[data-inspector="runtime"]').click();page.locator('#sim-reset').click()
  page.wait_for_function("!document.querySelector('#sim-on').disabled");page.locator('#sim-on').click()
  page.wait_for_function("!document.querySelector('#sim-run').disabled");page.locator('#sim-run').click()
  page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  page.locator('#save-project').click();saved=page.evaluate('async()=>await window.__exports.at(-1).text()')
  expected=hashlib.sha256(saved.encode('utf-8')).hexdigest()
  count=page.evaluate('window.__exports.length');page.locator('#export-menu > summary').click();page.locator('#build-dossier').click()
  page.wait_for_function('window.__exports.length>'+str(count))
  html=page.evaluate('async()=>await window.__exports.at(-1).text()')
  assert 'data-snapshot-sha256="'+expected+'"' in html
  assert 'Status: READY' not in html and '&quot;Status:&quot;' in html
  report['checks'].append('Actual browser export hashes exact saved JSON with Python-independent verification; live text is not exported')
  report['subtleCryptoAvailable']=page.evaluate('!!globalThis.crypto?.subtle')
  (OUT/'example-construction.html').write_text(html,encoding='utf-8')
  (OUT/'dossier-source.smlogic.json').write_text(saved,encoding='utf-8')
  sheet=browser.new_page(viewport={'width':1280,'height':960})
  sheet.on('pageerror',lambda error:errors.append(str(error)))
  sheet.on('request',lambda req:requests.append(req.url) if req.url.startswith(('https:','http:')) else None)
  sheet.set_content(html,wait_until='load')
  assert sheet.locator('section.sheet').count()==8
  assert sheet.locator('.paper-svg > svg').count()==3
  assert sheet.locator('script,image,img,iframe,object').count()==0
  assert sheet.locator('body').get_attribute('data-snapshot-sha256')==expected
  assert sheet.locator('[data-block-id="n1"]').count()>=2
  ids=sheet.locator('[id]').evaluate_all('(items)=>items.map(item=>item.id)');assert len(set(ids))==len(ids)
  report['checks'].append('All eight dossier sections and three inline SVG diagrams load without script, raster resource, external font or duplicate IDs')
  sheet.screenshot(path=str(OUT/'screenshots/04-construction-dossier.png'),full_page=False)
  sheet.emulate_media(media='print')
  clipped=sheet.locator('td,th,dd').evaluate_all('(items)=>items.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)')
  assert not clipped,clipped
  sheet.pdf(path=str(OUT/'example-construction.pdf'),print_background=True,prefer_css_page_size=True,display_header_footer=True,
    header_template='<span></span>',footer_template='<div style="width:100%;text-align:center;font:8px Arial;color:#576673">StarMade-Logic · Authoring construction dossier · <span class="pageNumber"></span> / <span class="totalPages"></span></div>')
  report['checks'].append('Browser print layout has no overflowing table cells; actual exported HTML printed to PDF')
  report['sourceSha256']=expected;browser.close()
 # Verify textual completeness and physical PDF dimensions independently.
 import fitz
 with fitz.open(OUT/'example-construction.pdf') as pdf:
  all_text='\n'.join(page.get_text() for page in pdf)
  assert len(pdf)==8,'Expected eight printable pages, got '+str(len(pdf))
  assert all(page.rect.width>page.rect.height for page in pdf)
  for required in ['Construction overview','Connection schematic','Physical layer Y = 0','Physical layer Y = 3','Placement schedule','Directed connection schedule','Display text and retained metadata','Diagnostics and commissioning','Status:','NOT RUN']:
   assert required in all_text,required
  assert 'Status: READY' not in all_text
  report['pdfPages']=len(pdf);report['pdfPageSizePoints']=[pdf[0].rect.width,pdf[0].rect.height]
  for i,page in enumerate(pdf):page.get_pixmap(matrix=fitz.Matrix(1.1,1.1)).save(OUT/f'dossier-page-{i+1}.png')
 report['checks'].append('Independent PDF read confirms eight landscape pages, required schedules, initial text and unexecuted commissioning status')
 assert not errors,errors;assert not requests,requests
 report['checks'].append('No JavaScript errors or HTTP/CDN requests during application export and dossier reading')
 report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['error']=str(error);report['traceback']=traceback.format_exc()
report['javascriptErrors']=errors;report['httpRequests']=requests
(OUT/'browser-dossier.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2));raise SystemExit(0 if report['status']=='PASS' else 1)
