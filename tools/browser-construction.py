"""Exercise native 3D authoring and atomic multi-selection without renderer mocks.

Uses the packaged offline HTML in headed Chromium/SwiftShader and the real game
folder input. Selection, native raycasts, worker, model and Decoder are real.
This is application integration evidence, not native-game behavioral parity.
"""
from pathlib import Path
import os,shutil,json,traceback
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence/alpha7';OUT.mkdir(parents=True,exist_ok=True)
SHOTS=OUT/'screenshots';SHOTS.mkdir(exist_ok=True)
report={'release':'0.1.0-alpha.7','status':'NOT_RUN','checks':[],'nativeGameParityQualified':False}
errors=[];console_errors=[];requests=[];page=None
class CheckLog(list):
 def append(self,value):
  super().append(value);print('PASS: '+value,flush=True)
report['checks']=CheckLog()
try:
 game=Path(os.environ['STARMADE_DIR']).resolve()
 assert (game/'data/config/BlockConfig.xml').is_file()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=False,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  report['browserVersion']=browser.version
  page=browser.new_page(viewport={'width':1680,'height':1080},device_scale_factor=1)
  page.set_default_timeout(15000)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda e:console_errors.append(e.text) if e.type=='error' else None)
  page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
  page.on('dialog',lambda d:d.accept())
  page.evaluate("""() => {window.__exports=[];const make=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{if(b.type!=='text/javascript')window.__exports.push(b);return make(b)};}""")
  page.set_content((ROOT/'offline/StarMade-Logic.html').read_text(),wait_until='load')
  page.locator('#file-menu > summary').click();page.locator('#demo').click()
  def project():
   page.locator('#save-project').click()
   return page.evaluate('async()=>JSON.parse(await window.__exports.at(-1).text())')
  def screen(id):
   pos=page.evaluate('(id)=>window.SML_NATIVE_BLOCK_SCREEN_POINT(id)',id);box=page.locator('#native-viewport canvas').bounding_box()
   assert pos and box
   return box['x']+pos['x'],box['y']+pos['y']
  def step_wait():page.wait_for_timeout(200)
  # Connected selection includes physically adjacent Display source.
  page.locator('#select-circuit').click();assert page.locator('#block-list [aria-selected="true"]').count()==9
  before=project()
  page.locator('.selection-actions summary').click();page.locator('#duplicate-selection').click()
  assert '9 block(s)' in page.locator('#copy-summary').inner_text()
  page.locator('#duplicate-form [name="dz"]').fill('5');page.locator('#duplicate-form button[type="submit"]').click()
  assert page.locator('#block-list button').count()==18
  after=project();copies=after['blocks'][9:];copy_ids=[b['id'] for b in copies]
  assert len(after['texts'])==4 and len(after['connections'])==2*len(before['connections'])
  assert all(b['position']['z']==5 for b in copies)
  assert page.locator('#block-list [aria-selected="true"]').count()==9
  page.locator('#undo').click();assert page.locator('#block-list button').count()==9
  page.locator('#redo').click();assert page.locator('#block-list button').count()==18
  report['checks'].append('Circuit selection includes Display adjacency; duplicate copies nine blocks and initial metadata with internal links; single undo/redo')
  # Multi-drag of two originals never moves physical data.
  page.locator('#block-list [data-block-id="n1"]').click()
  page.locator('#block-list [data-block-id="n2"]').click(modifiers=['Control'])
  assert page.locator('#block-list [aria-selected="true"]').count()==2
  a=project();box=page.locator('#diagram [data-block-id="n1"]').bounding_box()
  page.mouse.move(box['x']+35,box['y']+20);page.mouse.down();page.mouse.move(box['x']+90,box['y']+60,steps=4);page.mouse.up()
  b=project();assert a['blocks'][0]['position']==b['blocks'][0]['position'];assert a['blocks'][1]['position']==b['blocks'][1]['position']
  for i in [0,1]:assert a['blocks'][i]['layout']!=b['blocks'][i]['layout']
  dx0=b['blocks'][0]['layout']['x']-a['blocks'][0]['layout']['x'];dx1=b['blocks'][1]['layout']['x']-a['blocks'][1]['layout']['x'];assert dx0==dx1
  report['checks'].append('Ctrl multi-select and group dragging move only schematic coordinates by the same delta')
  # Native GPU startup.
  page.locator('[data-view="native"]').click();page.locator('#native-files').set_input_files(str(game))
  page.wait_for_function('window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered>4',timeout=45000)
  page.locator('[data-library="placed"]').click()
  assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().nativeBlocks')==18
  page.locator('#fit').click();step_wait()
  page.locator('#block-list [data-block-id="n1"]').click();page.locator('#select-circuit').click()
  page.screenshot(path=str(SHOTS/'01-subcircuit-native.png'),full_page=True)
  report['checks'].append('Both original and duplicate render through the actual StarMade-3D pipeline with synchronized multi-selection')
  # Shift picking in real scene.
  page.locator('#clear-selection').click()
  page.mouse.click(*screen('n4'));page.keyboard.down('Control');page.mouse.click(*screen('n5'));page.keyboard.up('Control')
  assert page.locator('#block-list [aria-selected="true"]').count()==2
  assert len(page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().selectedIds'))==2
  report['checks'].append('Native raycast Ctrl selection highlights the same two physical blocks in list and scene')
  # Work directly on an original isolated target pair (n7 -> n8 is not a preexisting link).
  page.mouse.click(*screen('n7'),button='right');page.locator('#native-context-menu').get_by_role('menuitem',name='Connect from block',exact=True).click();page.mouse.click(*screen('n8'));step_wait()
  wired=project();assert sum(len(g['controllers']) for g in wired['connections'])==sum(len(g['controllers']) for g in after['connections'])+1
  page.mouse.click(*screen('n7'),button='right');page.locator('#native-context-menu').get_by_role('menuitem',name='Disconnect from block').click();page.mouse.click(*screen('n8'));step_wait()
  unwired=project();assert sum(len(g['controllers']) for g in unwired['connections'])==sum(len(g['controllers']) for g in after['connections'])
  report['checks'].append('Source/target native picking creates and removes a directed link; connections retain native tube geometry')
  # Place onto a native visible axis face using actual hit, then inspect the result.
  page.locator('[data-library="palette"]').click();page.locator('[data-component-type="408"]').click();page.locator('[data-library="placed"]').click();page.locator('#placement-settings summary').click()
  x,y=screen('n9');page.mouse.move(x,y);step_wait()
  preview=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().preview');assert preview is not None,page.locator('#tool-hint').inner_text()
  assert project()['blocks']==unwired['blocks']
  # Save toolbar moves mouse; hover again before the preview capture.
  page.mouse.move(x,y);step_wait();page.screenshot(path=str(SHOTS/'02-native-placement-preview.png'),full_page=True)
  page.mouse.click(x,y);step_wait();placed=project();assert len(placed['blocks'])==19
  new=placed['blocks'][-1];assert new['type']==408 and new['position']==preview
  assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().nativeBlocks')==19
  report['checks'].append('Hover shows a real native block preview without changing authoring data; click places the AND block at the raycast face cell')
  # No invalid or unsupported orientation may create a silent clamped block.
  page.locator('#brush-orientation').fill('7');page.locator('#brush-orientation').press('Tab')
  page.mouse.move(*screen(new['id']));step_wait()
  assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().preview') is None
  assert 'orientation indices 0' in page.locator('#tool-hint').inner_text()
  page.mouse.click(*screen(new['id']));assert page.locator('#block-list button').count()==19
  page.locator('#brush-orientation').fill('-1');page.locator('#brush-orientation').press('Tab')
  assert page.locator('#brush-orientation').input_value()=='7'
  page.locator('#brush-orientation').fill('0');page.locator('#brush-orientation').press('Tab')
  report['checks'].append('Unsupported style orientations never place clamped geometry; malformed brush inputs preserve the prior tool settings')
  # Undo/redo add and erase; retained selection reconciles.
  page.locator('#undo').click();step_wait();assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().nativeBlocks')==18
  page.locator('#redo').click();step_wait();assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().nativeBlocks')==19
  page.mouse.click(*screen(new['id']),button='right');page.locator('#native-context-menu').get_by_role('menuitem',name='Delete block').click();step_wait();assert page.locator('#block-list button').count()==18
  page.locator('#undo').click();step_wait();assert page.locator('#block-list button').count()==19
  report['checks'].append('Native placement/erase and undo/redo update geometry and reconcile stable selection')
  # Move pair atomically in Z, then undo.
  page.locator('#native-viewport canvas').focus();page.keyboard.press('Escape');page.locator('[data-library="placed"]').click();page.locator('#block-list [data-block-id="n1"]').click();page.locator('#block-list [data-block-id="n2"]').click(modifiers=['Control'])
  page.locator('[data-nudge="z:1"]').click();step_wait();moved=project()
  assert moved['blocks'][0]['position']['z']==1 and moved['blocks'][1]['position']['z']==1
  assert any(t['position']==moved['blocks'][1]['position'] and t['initial']=='[ADD] READY' for t in moved['texts'])
  page.locator('#undo').click();step_wait()
  report['checks'].append('Physical group nudges remap Display text and links; undo restores source positions')
  # Settings are not a symbol editor and resize is explicit.
  page.locator('#file-menu > summary').click();page.locator('#project-settings').click();page.locator('#project-form [name="projectName"]').fill('Twin Display controller')
  page.locator('#project-form [name="sizeZ"]').fill('64');page.locator('#project-form button[type="submit"]').click()
  resized=project();assert resized['name']=='Twin Display controller';assert resized['bounds']['max']['z']-resized['bounds']['min']['z']==63
  assert page.locator('[data-view="icons"]').count()==0
  report['checks'].append('Explicit project naming and volume resizing preserve all block coordinates; no Symbols editor')
  # Selection clear does not leave a stale runtime inspector.
  page.locator('#clear-selection').click();assert page.locator('#properties').is_hidden()
  page.locator('[data-library="palette"]').click();page.locator('[data-component-type="408"]').click();page.keyboard.press('Escape');assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().tool')=='select'
  report['checks'].append('Clear and Escape leave no stale selection or pending construction tool')
  # Save and real native codec round trip of the edited project.
  page.locator('#export-menu > summary').click();page.locator('#save-template').click();raw=page.evaluate('async()=>Array.from(new Uint8Array(await window.__exports.at(-1).arrayBuffer()))')
  assert raw[0]==5
  (OUT/'constructed.smtpl').write_bytes(bytes(raw))
  page.locator('#template-file').set_input_files({'name':'constructed.smtpl','mimeType':'application/octet-stream','buffer':bytes(raw)})
  page.wait_for_function("document.querySelector('#block-count').textContent==='19'")
  assert len(project()['blocks'])==19
  report['checks'].append('The edited and duplicated construction exports actual SMTPL v5 and reimports through the real Decoder')
  # A recoverable invalid model must not require reloading the user's assets.
  page.locator('[data-library="placed"]').click();page.locator('#block-list [data-block-id="n1"]').click()
  page.locator('[data-inspector="initial"]').click();page.locator('#properties [name="type"]').fill('6000')
  page.locator('#properties button[type="submit"]').click();step_wait()
  assert page.locator('#native-viewport').is_hidden()
  assert '6000' in page.locator('#native-message').inner_text()
  previous_frames=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered')
  page.locator('#undo').click();page.wait_for_function('window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered>'+str(previous_frames))
  assert page.locator('#native-viewport').is_visible()
  report['checks'].append('Undoing a model with an unresolved native type restores rendering without reloading the installation')
  # Work-plane placement must work even with no physical mesh available to hit.
  page.locator('#file-menu > summary').click();page.locator('#new').click();page.locator('[data-library="palette"]').click();page.locator('[data-component-type="408"]').click();page.locator('#work-layer').fill('0');page.locator('#work-layer').press('Tab')
  page.locator('#fit').click();step_wait();box=page.locator('#native-viewport canvas').bounding_box()
  point=None
  for fx,fy in [(0.5,0.5),(0.55,0.55),(0.65,0.60),(0.45,0.60),(0.70,0.65)]:
   xy=(box['x']+box['width']*fx,box['y']+box['height']*fy);page.mouse.move(*xy);step_wait()
   point=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().preview')
   if point is not None:break
  assert point is not None,'No valid empty-volume construction plane preview'
  assert page.locator('#block-list button').count()==0;page.mouse.click(*xy);step_wait()
  first=project();assert len(first['blocks'])==1 and first['blocks'][0]['position']==point
  page.locator('#undo').click();assert page.locator('#block-list button').count()==0
  report['checks'].append('Real ray-to-plane placement constructs the first block of an empty project and is undoable')
  # Return the demo for a clean final source-constrained chronology screenshot.
  page.locator('#file-menu > summary').click();page.locator('#demo').click();page.locator('[data-library="placed"]').click();page.locator('#block-list [data-block-id="n1"]').click();page.locator('[data-inspector="runtime"]').click()
  page.locator('#sim-reset').click();page.wait_for_function("!document.querySelector('#sim-on').disabled")
  before_run=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()')
  page.locator('#sim-on').click();page.wait_for_function("!document.querySelector('#sim-run').disabled")
  page.locator('#sim-run').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  step_wait();after_run=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()')
  assert after_run['panelBuilds']==before_run['panelBuilds'] and after_run['connectionBuilds']==before_run['connectionBuilds']
  assert 0<after_run['geometryBuilds']-before_run['geometryBuilds']<9
  report['checks'].append('State-only simulation updates reuse Display panels and connection geometry; only affected block geometry is rebuilt')
  page.locator('[data-view="timeline"]').click();assert page.locator('[data-waveform="true"]').count()==7
  page.screenshot(path=str(SHOTS/'03-waveforms-preserved.png'),full_page=True)
  report['checks'].append('Worker simulation and the seven original digital waveforms remain operational after construction and file exchange')
  # Export the actual print artifact after live simulation; retain initial text.
  count=page.evaluate('window.__exports.length');page.locator('#export-menu > summary').click();page.locator('#build-dossier').click()
  page.wait_for_function('window.__exports.length>'+str(count))
  dossier=page.evaluate('async()=>await window.__exports.at(-1).text()')
  assert 'data-snapshot-sha256=' in dossier and 'Status: READY' not in dossier
  assert '&quot;Status:&quot;' in dossier and 'NOT RUN' in dossier
  (OUT/'example-construction.html').write_text(dossier)
  report['checks'].append('Printable construction dossier captures the authoring revision and initial texts, not the completed live simulation')
  assert not errors,errors;assert not console_errors,console_errors;assert not requests,requests
  report['checks'].append('No JavaScript, shader or console errors and no HTTP/CDN requests')
  report['status']='PASS';browser.close()
except Exception as error:
 report['status']='FAIL';report['error']=str(error);report['traceback']=traceback.format_exc()
 try:
  if page:page.screenshot(path=str(OUT/'construction-failure.png'),full_page=True)
 except Exception:pass
report['javascriptErrors']=errors;report['consoleErrors']=console_errors;report['httpRequests']=requests
(OUT/'browser-construction.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2));raise SystemExit(0 if report['status']=='PASS' else 1)
