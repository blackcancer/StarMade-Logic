import {technical,translate,localize} from './language.js';
/**
 * @fileoverview Lazy native 3D view lifecycle and user-facing availability errors.
 * Keeps the asset-dependent GPU renderer outside the portable 2D offline bundle.
 * @module native-view-controller
 */
/**
 * @param {object} options Immutable model access and explicit authoring callbacks.
 * @param {()=>object} options.getDocument Current authoring document.
 * @param {()=>object|null} options.getSnapshot Detached runtime snapshot.
 * @param {()=>string|null} options.getSelection Primary selected block.
 * @param {()=>string[]} [options.getSelectionIds] Full ordered selection.
 * @param {(id:string|null,options?:{toggle?:boolean})=>void} options.onSelect Selection callback.
 * @param {(action:object)=>void} [options.onAction] Construction command callback.
 * @param {(message:string)=>void} [options.onHover] Read-only preview diagnostic.
 * @param {(position:object)=>{valid:boolean,message:string}} [options.onInspectPlacement] Host-side reservation validation.
 * @param {(catalogue:object)=>void} [options.onCatalogue] Installed block types and inventory sprite metadata.
 * @returns {object} Native view lifecycle and camera commands.
 */
export function createNativeViewController({getDocument,getSnapshot,getSelection,getSelectionIds=()=>[],onSelect,onAction=()=>{},onHover=()=>{},onInspectPlacement,onCatalogue=()=>{}}){
  const document=globalThis.document;
  const panel=document.getElementById('native-panel'),mount=document.getElementById('native-viewport'),message=document.getElementById('native-message');
  let engine=null,loading=null,visible=false,failed=false,localAssets=null;let toolState={mode:'select',type:405,orientation:0,layer:0};
  const note=document.getElementById('native-info');
  let bundleLoading=null,assetLoading=null,assetKey=null,assetSequence=0;
  async function loadBundle(){
    if(globalThis.SML_NATIVE3D_FACTORY)return;
    if(!bundleLoading)bundleLoading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='/web/native/bundle.js';
      script.onload=()=>{script.remove();resolve();};script.onerror=()=>{script.remove();reject(new Error('Native renderer bundle could not be loaded'));};document.head.append(script);
    }).finally(()=>{bundleLoading=null;});
    await bundleLoading;
  }
  async function loadAssets(override=null){
    if(!override&&globalThis.STARMADE_LOGIC_HOST?.offline)return;
    const sequence=++assetSequence;
    const response=override?null:await fetch('/api/native/status'),manifest=override??await response.json();
    if(sequence!==assetSequence)return;
    if((response&&!response.ok)||!manifest.ready)throw new Error(manifest.message??'Game resources unavailable');
    await loadBundle();
    if(assetKey!==manifest.config){assetKey=manifest.config;assetLoading=globalThis.SML_LOAD_LAYER_ASSETS(manifest).catch(error=>{assetKey=null;throw error;});}
    const payload=await assetLoading;
    if(sequence===assetSequence)onCatalogue(payload);
  }
  /** @param {Error} error Report a missing resource or GPU failure without a visual substitute. @returns {void} */
  function fail(error){failed=true;engine?.setVisible(false);message.classList.remove('hidden');message.textContent=technical(document,error);mount.classList.add('hidden');note.textContent=translate(document,'Native view unavailable; no replacement geometry is shown.');}
  /** @returns {Promise<void>} Load the actual bundled renderer and local game assets. */
  async function initialize(override=null){
    if(!override&&globalThis.STARMADE_LOGIC_HOST?.offline)throw new Error('Select your StarMade folder using Choose game folder. Textures, shaders and fonts are read locally; no file is uploaded.');
    const response=override?null:await fetch('/api/native/status'),manifest=override??await response.json();
    if((response&&!response.ok)||!manifest.ready)throw new Error(manifest.message??'Select a StarMade installation when starting the application.');
    await loadBundle();await loadAssets(manifest);
    if(!globalThis.SML_NATIVE3D_FACTORY)throw new Error('Native bundle did not expose its renderer factory');
    engine=await globalThis.SML_NATIVE3D_FACTORY({mount,manifest,onSelect,onAction,onHover,onInspectPlacement,onCatalogue,onInfo:value=>{note.textContent=technical(document,{message:value});localize(document.getElementById('sdk-status'),'Decoder 2.5.0 ready · SMTPL enabled · Native 3D loaded');},onError:fail});
    failed=false;mount.classList.remove('hidden');message.classList.add('hidden');sync();engine.setVisible(visible&&!failed);engine.connections(document.getElementById('native-links').checked);engine.setTool(toolState);applySection();resumeCamera();
  }
  /** @returns {void} Refresh geometry and runtime overlays without editing the project. */
  function sync(){if(!engine)return;try{engine.update(getDocument(),getSnapshot());engine.select(getSelection(),getSelectionIds());if(failed){failed=false;mount.classList.remove('hidden');message.classList.add('hidden');engine.setVisible(visible);}}catch(error){fail(error);}}
  /** @param {boolean} value Native tab visibility. @returns {void} */
  function show(value){visible=value;panel.classList.toggle('hidden',!value);if(!value){engine?.setVisible(false);return;}
    if(engine){sync();engine.setVisible(!failed);resumeCamera();return;}
    if(!loading&&!failed){message.textContent=translate(document,'Loading native StarMade assets and shaders…');loading=initialize(localAssets?.manifest??null).catch(fail).finally(()=>{loading=null;});}
  }
  document.getElementById('native-choose').addEventListener('click',()=>document.getElementById('native-files').click());
  document.getElementById('native-files').addEventListener('change',async event=>{
    const files=[...event.target.files];event.target.value='';if(!files.length||loading)return;
    engine?.dispose();engine=null;++assetSequence;assetKey=null;assetLoading=null;onCatalogue({entries:[],sheets:[]});localAssets?.dispose();localAssets=null;failed=false;message.classList.remove('hidden');message.textContent=translate(document,'Reading selected game resources locally…');
    loading=(async()=>{
      await loadBundle();
      localAssets=await globalThis.SML_NATIVE_ASSETS_FROM_FILES(files);await initialize(localAssets.manifest);
    })().catch(fail).finally(()=>{loading=null;});
  });
  document.getElementById('native-retry').addEventListener('click',()=>{if(loading)return;engine?.dispose();engine=null;failed=false;show(true);});
  const face=document.getElementById('native-face');
  function orient(value){face.value=value;engine?.orient(value);}
  face.addEventListener('change',()=>orient(face.value));
  for(const button of document.querySelectorAll('#native-cube button'))button.addEventListener('click',()=>orient(button.dataset.face));
  const field=key=>document.getElementById('section-'+key);
  const links=document.getElementById('native-links'),sectionPanel=document.getElementById('native-section');
  let pending=null;
  function sectionSettings(){
    const level=field('level');level.value=String(Math.min(32767,Math.max(-32768,Math.round(Number(level.value)))));
    return {axis:field('axis').value,mode:field('mode').value,level:Number(level.value),ghost:field('ghost').checked,rails:field('rails').checked,logic:field('logic').checked};
  }
  function applySection(){engine?.section(sectionSettings());}
  function location(){
    return pending??{...sectionSettings(),links:links.checked,expanded:sectionPanel.open,face:face.value,camera:engine?.cameraState()??null};
  }
  const defaults=location();
  function resumeCamera(){
    if(!pending||!visible||!engine||failed)return;
    const state=pending;pending=null;
    applySection();engine.connections(state.links);
    if(state.camera)engine.restoreCamera(state.camera);
    else engine.orient(state.face);
  }
  function restore(state=defaults){
    pending=state;face.value=state.face;
    for(const key of ['axis','mode','level'])field(key).value=String(state[key]);
    for(const key of ['ghost','rails','logic'])field(key).checked=state[key];
    links.checked=state.links;sectionPanel.open=state.expanded;
    resumeCamera();
  }
  document.getElementById('native-section').addEventListener('change',applySection);
  document.getElementById('native-focus').addEventListener('click',()=>engine?.focus(getSelectionIds()));
  document.getElementById('native-links').addEventListener('change',event=>engine?.connections(event.target.checked));
  globalThis.SML_NATIVE_VIEW_DIAGNOSTICS=()=>engine?.diagnostics()??{ready:false};
  globalThis.SML_NATIVE_BLOCK_SCREEN_POINT=id=>engine?.screenPoint(id)??null;
  async function displayProof(text,orientation){
    if(!engine&&!loading)loading=initialize(localAssets?.manifest??null).finally(()=>{loading=null;});
    await loading;
    if(!engine)throw Error(message.textContent);
    return engine.displayProof(text,orientation);
  }
  return {displayProof,show,sync,loadAssets,location,restore,getCatalogue:()=>engine?.catalogue()??null,setTool:value=>{const next={...toolState,...value};engine?.setTool(next);toolState=next;},select:(id,ids)=>engine?.select(id,ids),fit:id=>engine?.focus(id),zoom:factor=>engine?.zoom(factor),capture:()=>{if(!engine||failed)throw new Error('No valid native frame available');return engine.capture();}};
}
