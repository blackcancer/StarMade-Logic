/**
 * @fileoverview Native StarMade-3D workbench renderer, using the real SDK pipeline.
 *
 * The native encoded geometry and shader corpus render blocks. Display panels
 * use the SDK face frames, font metrics and scanline material. Logic connections
 * use a source-derived ConnectionDrawer tube port, not schematic graph curves.
 * All authoring data is read-only here; picking reports stable document IDs.
 *
 * @module native-runtime
 * @author Blackcancer <init-sys-rev@hotmail.com>
 */
import {matchesBuildCategory} from '../../src/visual/BuildIcons.js';
import {dragValidator} from '../../src/commands/CircuitEdits.js';
import {railDirection} from '../../src/simulation/RailAnalysis.js';
import './local-assets.js';
import './layer-assets.js';
import {createEditingGrid} from './editing-grid.js';
import {BlockMoveGesture} from '../../src/interaction/BlockMoveGesture.js';
import {profiles} from '../vision.js';
import {selectionRelations,SELECTION_COLORS} from '../../src/interaction/SelectionRelations.js';
import {ViewportGesture} from '../../src/interaction/ViewportGesture.js';
import {buildIconCell} from '../../src/visual/BuildIcons.js';
import * as THREE from 'three';
import {OrbitControls} from '../../vendor/sdk/three/addons/controls/OrbitControls.js';
import {TGALoader} from '../../vendor/sdk/three/addons/loaders/TGALoader.js';
import {loadStarMadeCubeTexturePack} from '../../vendor/sdk/starmade-3d/dist/textures/cubeAtlas.js';
import {starMadeBlockUsesTextureAnimation,blockDefinitionFromConfig,resolveStarMadeBlockTextureId,starMadeHitPointsCodeFromByteHp} from '../../vendor/sdk/starmade-3d/dist/starmade/blockConfig.js';
import {createStarMadeEncodedCubeGeometry} from '../../vendor/sdk/starmade-3d/dist/geometry/starmadeEncodedCube.js';
import {setStarMadeShaderSources} from '../../vendor/sdk/starmade-3d/dist/shaders/sources.js';
import {createStarMadeCubeShaderMaterial,setStarMadeCubeShaderAllLight,updateStarMadeCubeShaderTime,updateStarMadeCubeShaderMVP,updateStarMadeCubeShaderClipPlanes,updateStarMadeSceneSunViewSpace} from '../../vendor/sdk/starmade-3d/dist/shaders/cubeShaderMaterial.js';
import {createStarMadeDisplayPanel} from '../../vendor/sdk/starmade-3d/dist/viewer/createStarMadeDisplayPanel.js';
import {nativeConnectionTube,drawsNativeConnection} from '../../src/visual/NativeConnectionGeometry.js';
import {nativeRenderCatalogue} from './catalogue.js';

/** @param {string} url Same-origin resource. @returns {Promise<Response>} Valid HTTP response. */
async function request(url){const response=await fetch(url);if(!response.ok)throw new Error(`Native resource HTTP ${response.status}: ${url}`);return response;}
/**
 * Mount a native SDK scene in the supplied viewport.
 * @param {object} options Host resources and callbacks; no model writes during rendering.
 * @param {HTMLElement} options.mount Viewport container.
 * @param {object} options.manifest Validated native resource URLs.
 * @param {(id:string|null,options?:{toggle?:boolean})=>void} options.onSelect Selection callback.
 * @param {(value:string)=>void} options.onInfo Renderer status callback.
 * @param {(error:Error)=>void} options.onError Explicit native availability error.
 * @param {(action:object)=>void} [options.onAction] Raycast action, committed by the host only.
 * @param {(message:string)=>void} [options.onHover] Read-only placement preview status.
 * @param {(position:object)=>{valid:boolean,message:string}} [options.onInspectPlacement] Host reservation validator.
 * @param {(catalogue:object)=>void} [options.onCatalogue] Read-only inventory pictures and block definitions.
 * @returns {Promise<object>} Scene controller; caller must dispose it on shutdown.
 * @throws {Error} For missing assets, fonts, WebGL2 or shader errors.
 */
export async function createNativeWorkbench({mount,manifest,onSelect,onInfo,onError,onAction=()=>{},onHover=()=>{},onInspectPlacement=()=>({valid:false,message:'Placement validation is unavailable.'}),onCatalogue=()=>{}}){
  const resources=new Set(),fonts=[];let renderer=null,disposed=false,raf=0,observer=null,controls=null;
  let animated=false,settling=0;
  let visible=false,last=0,sceneDocument=null,sceneBlocks=[],sceneEdges=[],selected=null,doc=null,snapshot=null,linksVisible=true;
  const frames={rendered:0,shaderErrors:[],nativeBlocks:0,connections:0,displays:0,geometryBuilds:0,connectionBuilds:0,panelBuilds:0};
  const geometryPool=new Map(),geometryKeys=new Map(),panelKeys=new Map();let linkSignature='';
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x0e1117);
  let camera=new THREE.PerspectiveCamera(45,1,.05,2000);
  camera.position.set(.55,.38,1);
  let cut={mode:'all',rails:false,ghost:false},span=5;
  const guides=new THREE.Group(),delta=document.createElement('output');
  delta.className='move-delta';scene.add(guides);
  function clearGuides(){
    for(const helper of guides.children)helper.dispose();
    guides.clear();
  }
  const meshes=new Map(),panels=new Map();let connectionRoot=new THREE.Group();scene.add(connectionRoot);
  let keyCell=null;
  let tool='select',brushType=405,brushOrientation=0,workLayer=0,ghost=null,ghostOutline=null,workGrid=null,lastCandidateKey='';
  let selectionColours=SELECTION_COLORS,selectedIds=[],moveGesture=null;const selectionOutlines=new Map();
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let catalog,materials,layout,backgrounds;const iconSheets=[],iconWarnings=[];
  const gesture=new ViewportGesture(5);let gestureEpoch=0,gestureSerial=0,startHit=null,lastPointer=null,previewDirty=false;
  const cancelGesture=()=>{keyCell=null;gesture.cancel();startHit=null;previewDirty=false;endMove();clearPreview();};
  const onWindowBlur=()=>{lastPointer=null;cancelGesture();};
  /** @param {object} resource Disposable resource. @returns {object} Same resource. */
  const own=resource=>{resources.add(resource);return resource;};
  /** @returns {void} Release GPU and DOM resources, including partial startup allocations. */
  function dispose(){
    if(disposed)return;disposed=true;visible=false;window.removeEventListener('blur',onWindowBlur);cancelAnimationFrame(raf);observer?.disconnect();controls?.dispose();
    clearScene();clearPreview();if(workGrid){workGrid.geometry.dispose();workGrid.material.dispose();}for(const resource of resources)resource.dispose?.();resources.clear();for(const font of fonts)document.fonts.delete(font);
    endMove();renderer?.dispose();renderer?.forceContextLoss();mount.replaceChildren();
  }
  /** @returns {void} Dispose view-owned geometry; textures/materials remain shared. */
  function clearScene(){
    clearGuides();sceneDocument=null;sceneBlocks=[];sceneEdges=[];
    for(const panel of panels.values())panel.dispose();panels.clear();panelKeys.clear();geometryKeys.clear();linkSignature='';
    for(const mesh of meshes.values())mesh.removeFromParent();
    meshes.clear();
    for(const geometry of geometryPool.values())geometry.dispose();
    geometryPool.clear();
    for(const mesh of [...connectionRoot.children]){mesh.removeFromParent();mesh.geometry.dispose();}
    for(const helper of selectionOutlines.values()){helper.removeFromParent();helper.geometry.dispose();helper.material.dispose();}selectionOutlines.clear();
  }
    /** @returns {void} Release the temporary native placement mesh. */
    function clearPreview(){
      settling=3;
      if(ghost){ghost.removeFromParent();ghost.geometry.dispose();ghost=null;}
      if(ghostOutline){ghostOutline.removeFromParent();ghostOutline.geometry.dispose();ghostOutline.material.dispose();ghostOutline=null;}
      lastCandidateKey='';
    }
  /** @returns {void} Restore scene-only preview state without writing the document. */
  function endMove(){
    if(!moveGesture)return;
    for(const member of moveGesture.members){
      member.mesh.position.copy(member.origin);
      if(member.panel)member.panel.root.visible=true;
    }
    guides.visible=true;
    for(const helper of selectionOutlines.values())helper.visible=helper.userData.shown;
    delta.textContent="";moveGesture=null;controls.enabled=true;connectionRoot.visible=linksVisible;
    renderer.domElement.style.cursor=tool==='select'?'grab':'crosshair';
  }
  try{
    const [xml,properties,shaders]=await Promise.all([
      request(manifest.config).then(r=>r.text()),request(manifest.types).then(r=>r.text()),request(manifest.shaders).then(r=>r.json())]);
    catalog=nativeRenderCatalogue(xml,properties);setStarMadeShaderSources(shaders);
    // Decode dimensions before exposing sprite slots; missing pictures are not SVG substitutes.
    for(const item of (manifest.iconSheets??[]).slice(0,32)){
      try{
        if(!Number.isInteger(item.layer)||item.layer<0||item.layer>31||iconSheets.some(s=>s.layer===item.layer))throw new Error('Invalid or duplicate icon sheet');
        const image=new Image();image.src=item.url;await image.decode();
        buildIconCell(item.layer*256,image.naturalWidth,image.naturalHeight);
        iconSheets.push({...item,width:image.naturalWidth,height:image.naturalHeight});
      }catch(error){iconWarnings.push(`Inventory sheet ${item.layer}: ${error.message}`);}
    }
    onCatalogue({entries:[...catalog.values()],sheets:iconSheets,warnings:iconWarnings});
    const textureLoader=new THREE.TextureLoader(),tgaLoader=new TGALoader();
    const loadTexture=async (url,format=null)=>{
      const texture=own(await ((format==='tga'||url.endsWith('.tga'))?tgaLoader:textureLoader).loadAsync(url));
      texture.colorSpace=THREE.NoColorSpace;texture.flipY=false;texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;
      texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.needsUpdate=true;return texture;
    };
    // Resolve SDK pack names against both local blob URLs and server manifests.
    const files=new Map([['overlays.png',[manifest.overlay]]]);
    for(const item of manifest.textures){
      const name='t'+String(item.layer).padStart(3,'0');
      files.set(name+'.png',[item.url]);
      if(item.normal)files.set(name+'_NRM.png',[item.normal,item.normalFormat]);
    }
    const pending=[];
    const loader={load(path,resolve,progress,reject){
      const file=files.get(path.split('/').pop());
      if(!file){reject(new Error('Missing texture '+path));return;}
      const request=loadTexture(...file);
      pending.push(request);
      request.then(resolve,reject);
    }};
    // Wait for outstanding allocations even on failure. Missing optional normals
    // are fine, but a declared normal that failed to decode must be reported.
    const pack=loadStarMadeCubeTexturePack({baseUrl:'',tileSize:manifest.tileSize,textureLoader:loader,
      parallel:true,includeNormals:true,includeCustom:false});
    backgrounds={};
    for(const [key,url] of Object.entries(manifest.backgrounds))pending.push(loadTexture(url).then(texture=>{backgrounds[key]=texture;}));
    const results=await Promise.allSettled([pack,...pending]);
    for(const result of results)if(result.status==='rejected')throw result.reason;
    const {layers,normalLayers,overlay,layout:atlasLayout}=await pack;
    layout=atlasLayout;
    for(const [weight,url] of [[400,manifest.fonts.regular],[700,manifest.fonts.bold]]){
      const font=new FontFace(manifest.fontFamily,`url("${url}")`,{weight:String(weight)});await font.load();document.fonts.add(font);fonts.push(font);
    }
    await document.fonts.ready;
    renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
    renderer.debug.onShaderError=(gl,program,vs,fs)=>{
      const message=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].filter(Boolean).join('\n');
      frames.shaderErrors.push(message);visible=false;cancelGesture();onError(new Error('Native shader compilation failed: '+message));
    };
    renderer.domElement.setAttribute('aria-label','Native StarMade physical circuit');renderer.domElement.dataset.renderer='StarMade-3D';mount.replaceChildren(renderer.domElement,delta);
    controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=.8;controls.maxDistance=1000;
    materials=[false,true].map(blended=>own(createStarMadeCubeShaderMaterial({textureLayers:layers,normalTextureLayers:normalLayers,overlayMap:overlay,blended,lightPosition:new THREE.Vector3(450,900,350),zNear:camera.near,zFar:camera.far})));
    // SegmentDrawer.java:1547–1558: lighten (2) + build trigger overlays (1).
    for(const material of materials)setStarMadeCubeShaderAllLight(material,3);
    const linkMaterial=own(new THREE.MeshPhongMaterial({color:0xffffff,shininess:64,specular:new THREE.Color(.9,.9,.9)}));
    scene.add(new THREE.AmbientLight(0xffffff,.6));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(450,900,350);scene.add(sun);
    /** @returns {void} Match canvas and camera to the actual panel dimensions. */
    function resize(){if(disposed||!renderer)return;const w=Math.max(1,mount.clientWidth),h=Math.max(1,mount.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;
      if(camera.isOrthographicCamera){
        camera.top=span;camera.bottom=-span;camera.right=span*camera.aspect;camera.left=-camera.right;
      }
      camera.updateProjectionMatrix();previewDirty=true;}
    observer=new ResizeObserver(resize);observer.observe(mount);
    const canvas=renderer.domElement;canvas.tabIndex=0;
    controls.addEventListener('change',()=>{previewDirty=true;syncWorkGrid();});
    window.addEventListener('blur',onWindowBlur);
    /** @param {PointerEvent} event Pointer position. @returns {object|null} Native hit or work-plane point. */
    function pick(event,mode=tool){
      const box=renderer.domElement.getBoundingClientRect();
      if(!doc||!box.width||!box.height||event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)return null;
      pointer.set((event.clientX-box.left)/box.width*2-1,-(event.clientY-box.top)/box.height*2+1);
      scene.updateMatrixWorld(true);camera.updateMatrixWorld();raycaster.setFromCamera(pointer,camera);
      const targets=mode==='place'?[...meshes.values()]:[...meshes.values(),...[...panels.values()].map(p=>p.root)];
      const hit=raycaster.intersectObjects(targets.filter(target=>target.visible),true).find(item=>item.object.userData.blockId);
      if(hit){
        const blockId=hit.object.userData.blockId,block=doc.block(blockId);
        if(mode!=='place')return {blockId,position:block.position};
        const normal=hit.face?.normal?.clone().transformDirection(hit.object.matrixWorld);
        // Do not invent a placement direction for a sloped native face.
        if(!normal||Math.max(Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z))<.999)return null;
        return {blockId,position:{x:block.position.x+Math.round(normal.x),y:block.position.y+Math.round(normal.y),z:block.position.z+Math.round(normal.z)}};
      }
      if(mode!=='place')return null;
      const point=raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-(workLayer-.5)),new THREE.Vector3());
      return point?{blockId:null,position:{x:Math.floor(point.x+.5),y:workLayer,z:Math.floor(point.z+.5)}}:null;
    }
    /** @param {PointerEvent} event User pointer event. @returns {void} Preview only, never an authoring write. */
    function hover(event){
      if(!doc||tool!=='place'){clearPreview();return;}
      showCandidate(pick(event));
    }
    function showCandidate(candidate){
      const key=JSON.stringify([candidate?.position,brushType,brushOrientation]);
      if(key===lastCandidateKey)return;
      clearPreview();lastCandidateKey=key;if(!candidate){onHover('Aim at an axis-aligned block face or the construction plane.');return;}
      const verdict=onInspectPlacement(candidate.position),raw=catalog.get(brushType);
      if(!verdict.valid){onHover(verdict.message);return;}
      if(!raw){onHover('The selected type is absent from the installed BlockConfig.');return;}
      if(raw.blockStyle<0||raw.blockStyle>6||![raw.lodShape,raw.lodShapeActive].every(v=>!v||/^[012]$/.test(v))){onHover('This native model is outside the current renderer profile.');return;}
      const orientationCount=[6,12,24,6,8,8,24][raw.blockStyle];
      if(brushOrientation>=orientationCount){onHover(`This block style accepts orientation indices 0–${orientationCount-1}. Nothing was placed.`);return;}
      try{
        const definition=blockDefinitionFromConfig(raw);
        const geometry=createStarMadeEncodedCubeGeometry({block:definition,starMadeAtlasLayout:layout,orientation:brushOrientation,active:false,light:[0,0,0],hitPoints:0});
        ghost=new THREE.Mesh(geometry,materials[definition.transparent?1:0]);ghost.position.set(candidate.position.x,candidate.position.y,candidate.position.z);scene.add(ghost);
        ghostOutline=new THREE.Box3Helper(new THREE.Box3(ghost.position.clone().addScalar(-.54),ghost.position.clone().addScalar(.54)),0xeec080);scene.add(ghostOutline);
        onHover(`Place #${brushType} at (${candidate.position.x}, ${candidate.position.y}, ${candidate.position.z}) — ${keyCell?'Enter':'click'} to commit`);
      }catch(error){clearPreview();onHover(error.message);}
    }
    /** Project on the X/Z plane, or a camera-facing vertical plane through the block. */
    function projectMove(event,vertical,origin){
      const box=canvas.getBoundingClientRect();
      pointer.set((event.clientX-box.left)/box.width*2-1,-(event.clientY-box.top)/box.height*2+1);
      camera.updateMatrixWorld();raycaster.setFromCamera(pointer,camera);
      const normal=vertical?new THREE.Vector3(camera.position.x-controls.target.x,0,camera.position.z-controls.target.z).normalize():new THREE.Vector3(0,1,0);
      const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,new THREE.Vector3(origin.x,origin.y,origin.z));
      return raycaster.ray.intersectPlane(plane,new THREE.Vector3());
    }
    /** @returns {void} Show candidate native geometry and a green/red reservation outline. */
    function previewMove(){
      settling=3;
      const {position,original,members,valid}=moveGesture;
      const diff=new THREE.Vector3(position.x-original.x,position.y-original.y,position.z-original.z);
      const box=new THREE.Box3();
      for(const member of members){
        member.mesh.position.copy(member.origin).add(diff);
        box.expandByPoint(member.mesh.position);
        if(member.panel)member.panel.root.visible=false;
      }
      guides.visible=false;connectionRoot.visible=false;
      for(const helper of selectionOutlines.values())helper.visible=false;
      if(!ghostOutline){
        ghostOutline=new THREE.Box3Helper(new THREE.Box3());scene.add(ghostOutline);
        ghostOutline.material.depthTest=false;ghostOutline.renderOrder=10;
      }
      ghostOutline.box.copy(box.expandByScalar(.54));
      const profile=profiles[document.body.dataset.vision];
      ghostOutline.material.color.set(profile?(valid?profile.on:profile.off):(valid?0x66d6a1:0xf07878));
      canvas.style.cursor=valid?'grabbing':'not-allowed';
      delta.textContent=`${members.length} selected   ·   Δ XYZ   ${diff.toArray().join('  ·  ')}   |   ${diff.length().toFixed(2)} blocks${valid?'':' · Blocked'}`;
      onHover(`${moveGesture.vertical?'Y':'X/Z'} (${position.x}, ${position.y}, ${position.z}) — ${moveGesture.valid?'release to move · Esc to cancel':'position unavailable'}`);
    }
    const steps=new Map([
      ['ArrowLeft',[-1,0,0]],['ArrowRight',[1,0,0]],['ArrowUp',[0,0,-1]],
      ['ArrowDown',[0,0,1]],['PageUp',[0,1,0]],['PageDown',[0,-1,0]],['Enter',[0,0,0]]
    ]);
    canvas.addEventListener('blur',()=>{if(keyCell)cancelGesture();});
    canvas.addEventListener('keydown',event=>{
      if(event.key==='Escape'){cancelGesture();event.preventDefault();return;}
      if(!visible||!doc||tool!=='place'||gesture.pending||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.isComposing)return;
      const step=steps.get(event.key);
      if(!step)return;
      event.preventDefault();
      lastPointer=null;
      const commit=keyCell&&event.key==='Enter'&&!event.repeat;
      const origin=keyCell??(selected?doc.block(selected).position:{x:0,y:workLayer,z:0});
      keyCell={x:origin.x+step[0],y:origin.y+step[1],z:origin.z+step[2]};
      lastCandidateKey='';
      showCandidate({position:keyCell});
      if(commit&&ghost){
        const position=keyCell;
        keyCell=null;clearPreview();
        onAction({mode:'place',position,type:brushType,orientation:brushOrientation});
      }
    });
    // Release-only commands; block drags own the primary pointer while camera
    // navigation remains available on the background and secondary button.

    canvas.addEventListener('contextmenu',event=>{
      event.preventDefault();
      // Keyboard menu keys have no preceding pointer gesture.
      if(event.detail===0)onAction({mode:'context',blockId:selected,clientX:event.clientX||canvas.getBoundingClientRect().left+24,clientY:event.clientY||canvas.getBoundingClientRect().top+24});
    });
    canvas.addEventListener('auxclick',event=>event.preventDefault());
    canvas.addEventListener('pointerdown',event=>{
      keyCell=null;gestureSerial++;lastPointer=event;clearPreview();
      if(!visible||!doc||event.isPrimary===false){cancelGesture();return;}
      canvas.focus({preventScroll:true});
      startHit=pick(event,'select');
      if(!gesture.begin(event,gestureEpoch)){cancelGesture();event.stopImmediatePropagation();return;}
      if(tool==='select'&&event.button===0&&startHit&&!event.ctrlKey&&!event.metaKey){
        const block=doc.block(startHit.blockId);
        const ids=selectedIds.includes(block.id)?selectedIds.filter(id=>meshes.get(id)?.visible):[block.id];
        moveGesture=new BlockMoveGesture(block,event,projectMove,dragValidator(doc,ids,block.id));
        moveGesture.ids=ids;
        moveGesture.members=ids.map(id=>{
          const mesh=meshes.get(id);
          return {mesh,origin:mesh.position.clone(),panel:panels.get(id)};
        });
        controls.enabled=false;
      }
      // OrbitControls also captures; duplicate capture on the same target is harmless.
      canvas.setPointerCapture(event.pointerId);
    },{capture:true});
    canvas.addEventListener('pointermove',event=>{
      keyCell=null;lastPointer=event;gesture.move(event);
      if(moveGesture&&moveGesture.move(event))previewMove();
      if(!gesture.pending){hover(event);previewDirty=false;}
    });
    canvas.addEventListener('pointerleave',()=>{lastPointer=null;if(!gesture.pending&&!keyCell)clearPreview();});
    canvas.addEventListener('pointercancel',cancelGesture);
    canvas.addEventListener('wheel',cancelGesture,{passive:true});
    canvas.addEventListener('lostpointercapture',()=>{
      // A normal pointerup may release capture before this handler; defer cleanup.
      const serial=gestureSerial;setTimeout(()=>{if(gesture.pending&&serial===gestureSerial)cancelGesture();},0);
    });
    canvas.addEventListener('pointerup',event=>{
      if(moveGesture&&event.pointerId!==moveGesture.pointerId)return;
      const movement=moveGesture?.finish(event),wasDrag=moveGesture?.moved;
      if(movement&&moveGesture.ids.length>1)movement.ids=moveGesture.ids;
      endMove();clearPreview();
      if(wasDrag){gesture.cancel();startHit=null;if(movement)onAction(movement);return;}
      const before=startHit;startHit=null;
      const click=gesture.end(event,gestureEpoch);if(!click||!visible)return;
      const hit=pick(event,'select');
      if(event.button===2){
        onAction({mode:'context',blockId:before?.blockId===hit?.blockId?hit?.blockId:null,clientX:event.clientX,clientY:event.clientY});
      }else if(event.button===1){
        if(before?.blockId&&before.blockId===hit?.blockId)onAction({mode:'sample',blockId:hit.blockId});
      }else if(event.ctrlKey||event.metaKey||event.shiftKey){
        if(hit?.blockId)onSelect(hit.blockId,{toggle:true});
      }else if(tool==='select'){
        if(hit?.blockId)onSelect(hit.blockId);else onSelect(null);
      }else if(tool==='place'){
        const target=pick(event,'place');lastCandidateKey='';hover(event);
        if(ghost&&target){clearPreview();onAction({mode:'place',position:target.position,type:brushType,orientation:brushOrientation});}
      }else if(hit?.blockId){onAction({mode:tool,blockId:hit.blockId});}
      lastCandidateKey='';lastPointer=event;
      if(visible&&tool==='place')hover(event);
    });
    /** @param {object} options Explicit host tool state. @returns {void} */
    function setTool({mode='select',type=405,orientation=0,layer=0}={}){
      if(!['select','place','erase','connect','disconnect'].includes(mode))throw new Error('Unknown construction tool');
      if(!Number.isInteger(type)||type<0||type>8191||!Number.isInteger(orientation)||orientation<0||orientation>23||!Number.isInteger(layer)||layer< -32768||layer>32767)throw new Error('Invalid construction tool settings');
      const keep=mode==='place'&&type===brushType&&layer===workLayer?keyCell:null;
      tool=mode;brushType=type;brushOrientation=orientation;workLayer=layer;gestureEpoch++;cancelGesture();
      if(keep){keyCell=keep;showCandidate({position:keyCell});}
      controls.mouseButtons.LEFT=THREE.MOUSE.ROTATE;
      controls.mouseButtons.RIGHT=THREE.MOUSE.ROTATE;
      controls.mouseButtons.MIDDLE=THREE.MOUSE.PAN;
      renderer.domElement.style.cursor=mode==='select'?'grab':'crosshair';
      previewDirty=true;syncWorkGrid();
    }
    /** @returns {void} Follow the camera with a tiled grid; bounds never limit authoring. */
    function syncWorkGrid(){
      const size=2**Math.ceil(Math.log2(Math.max(128,camera.position.distanceTo(controls.target)*4)));
      if(!workGrid||workGrid.userData.size!==size){
        if(workGrid){workGrid.removeFromParent();workGrid.geometry.dispose();workGrid.material.dispose();}
        workGrid=createEditingGrid(size);workGrid.userData.size=size;scene.add(workGrid);
      }
      const tile=size/4;
      // Keep the construction plane from obscuring the underside.
      workGrid.visible=camera.position.y>=controls.target.y-1e-6;
      workGrid.position.set(Math.round(controls.target.x/tile)*tile,workLayer-.5,Math.round(controls.target.z/tile)*tile);
    }
    /** @returns {void} Render one real frame, with native time/lighting updates. */
    function draw(){
      if(disposed||!visible)return;
      try {
      const now=performance.now(),dt=last?Math.min((now-last)/1000,.1):0;last=now;if(!moveGesture)controls.update();
      // Keep input and orbit damping responsive, but avoid redundant GPU work
      // once a static scene settles. Animated textures and panels stay live.
      if(previewDirty)settling=3;
      if(!settling&&!animated&&!panels.size){
        raf=requestAnimationFrame(draw);
        return;
      }
      settling=Math.max(0,settling-1);
      syncWorkGrid();camera.updateMatrixWorld();
      // Refresh a stationary brush after rotation, camera damping or scene updates.
      if(previewDirty&&!gesture.pending){previewDirty=false;if(lastPointer&&tool==='place')hover(lastPointer);}
      for(const material of materials){updateStarMadeCubeShaderTime(material,dt);updateStarMadeCubeShaderMVP(material,camera.matrixWorldInverse,camera.projectionMatrix);updateStarMadeCubeShaderClipPlanes(material,camera.near,camera.far);updateStarMadeSceneSunViewSpace(material,camera.matrixWorldInverse);}
      for(const [id,panel] of panels){panel.updateTime(dt);panel.updateVisibility(camera);panel.root.visible&&=meshes.get(id).visible;}
      const rotation=new THREE.Matrix4().extractRotation(camera.matrixWorldInverse);
      const flip=new THREE.Matrix4().makeScale(1,-1,1);
      mount.parentElement.style.setProperty('--cube-view','matrix3d('+rotation.premultiply(flip).multiply(flip).elements.join(',')+')');
      renderer.render(scene,camera);frames.rendered++;mount.dataset.frames=String(frames.rendered);
      if(!frames.shaderErrors.length)raf=requestAnimationFrame(draw);
      } catch(error) {visible=false;cancelGesture();onError(error);}
    }
    /** @param {string|null} id Stable block ID. @returns {void} Sync selection without changing authoring data. */
    function select(id,ids=id?[id]:[],force=false){
      const colours=profiles[document.body.dataset.vision]??SELECTION_COLORS;
      if(!force&&colours===selectionColours&&id===selected&&ids.length===selectedIds.length&&ids.every((key,index)=>key===selectedIds[index]))return;
      selectionColours=colours;settling=3;selected=id;selectedIds=[...ids];
      const relations=selectionRelations(sceneEdges,selectedIds);
      for(const [key,helper] of selectionOutlines)if(!relations.has(key)||!meshes.has(key)){
        helper.removeFromParent();helper.geometry.dispose();helper.material.dispose();selectionOutlines.delete(key);
      }
      for(const [key,role] of relations){const mesh=meshes.get(key);if(!mesh)continue;
        let helper=selectionOutlines.get(key);
        if(!helper){helper=new THREE.Box3Helper(new THREE.Box3(),0xeec080);selectionOutlines.set(key,helper);scene.add(helper);}
        helper.box.set(mesh.position.clone().addScalar(-.53),mesh.position.clone().addScalar(.53));
        helper.userData.shown=mesh.visible;helper.visible=mesh.visible;helper.material.color.set(selectionColours[role]);
      }
    }
    /** @param {object} settings View-only section, including optional contextual geometry. */
    function section(settings){
      cancelGesture();cut=settings;clearGuides();
      frames.shown=frames.ghosts=frames.arrows=0;
      for(const block of sceneBlocks){
        const mesh=meshes.get(block.id),distance=block.position[cut.axis]-cut.level;
        const inSection=cut.mode==='all'||distance===0||cut.mode==='below'&&distance<0||cut.mode==='above'&&distance>0;
        mesh.visible=inSection&&(!cut.logic||matchesBuildCategory(catalog.get(block.type),'logic'));
        if(panels.has(block.id))panels.get(block.id).root.visible=mesh.visible;
        if(mesh.visible){
          frames.shown++;
          if(cut.rails&&block.type===662&&block.orientation<24){
            const dir=new THREE.Vector3(...railDirection(block.orientation).vector);
            const arrow=new THREE.ArrowHelper(dir,mesh.position.clone().addScaledVector(dir,-.35),.8,0xffcb76,.3,.22);
            for(const part of arrow.children){part.material.depthTest=false;part.renderOrder=10;}
            guides.add(arrow);frames.arrows++;
          }
        }else if(cut.ghost){
          const helper=new THREE.Box3Helper(new THREE.Box3(mesh.position.clone().addScalar(-.49),mesh.position.clone().addScalar(.49)),0x60b8ff);
          helper.material.transparent=true;helper.material.opacity=.19;helper.material.depthWrite=false;
          guides.add(helper);frames.ghosts++;
        }
      }
      for(const link of connectionRoot.children)link.visible=link.userData.ends.every(id=>meshes.get(id).visible);
      select(selected,selectedIds,true);previewDirty=true;
      mount.dataset.section=cut.mode;mount.dataset.shown=String(frames.shown);
    }
    /** Snapshot the orbit in world coordinates, independent of panel dimensions. */
    function cameraState(){
      return {position:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom,
        orthographic:Boolean(camera.isOrthographicCamera),span};
    }
    function restoreCamera(state){
      orient(state.orthographic?'+z':'iso');
      span=state.span;camera.zoom=state.zoom;
      controls.target.fromArray(state.target);camera.position.fromArray(state.position);
      resize();controls.update();camera.updateMatrixWorld();settling=3;
    }
    /** @param {string} face Signed axis or default perspective. */
    function orient(face){
      cancelGesture();
      // A face change is an orbit around the current work area. Only Fit
      // changes the target to the full extent of the construction.
      controls.enableDamping=false;
      controls.update();
      const distance=camera.position.distanceTo(controls.target);
      const zoom=camera.zoom;
      if(camera.isPerspectiveCamera)span=distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
      if(face==='iso'){
        camera=new THREE.PerspectiveCamera(45,1,.05,2000);
        camera.position.set(.55,.38,1).setLength(distance).add(controls.target);
      }else{
        camera=new THREE.OrthographicCamera(-1,1,1,-1,.05,2000);
        camera.position.copy(controls.target);
        camera.position[face[1]]+=face[0]==='+'?distance:-distance;
        camera.zoom=zoom;
      }
      controls.object=camera;
      resize();controls.update();controls.enableDamping=true;
      camera.updateMatrixWorld();syncWorkGrid();settling=3;
    }
    /** @param {string|string[]|null} [id=null] Frame visible members of a selection or the scene. */
    function focus(id=null){
      const ids=new Set(Array.isArray(id)?id:[id]);
      const shown=[...meshes.values()].filter(m=>m.visible);
      const subset=shown.filter(m=>ids.has(m.userData.blockId));
      const selectedMeshes=subset.length?subset:shown;
      const box=new THREE.Box3();for(const mesh of selectedMeshes){box.expandByPoint(mesh.position.clone().addScalar(-.5));box.expandByPoint(mesh.position.clone().addScalar(.5));}
      const bounds=doc?.snapshot().bounds;
      const center=box.isEmpty()?new THREE.Vector3(Math.min(2,(bounds?.max.x-bounds?.min.x||0)/2),workLayer-.5,Math.min(2,(bounds?.max.z-bounds?.min.z||0)/2)):box.getCenter(new THREE.Vector3());
      const size=box.isEmpty()?new THREE.Vector3(6,1,6):box.getSize(new THREE.Vector3());
      if(camera.isOrthographicCamera){
        const direction=camera.position.clone().sub(controls.target).normalize();
        camera.lookAt(controls.target);
        const projected=new THREE.Box3(size.clone().multiplyScalar(-.5),size.clone().multiplyScalar(.5))
          .applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(camera.quaternion.clone().invert())).getSize(new THREE.Vector3());
        span=.64*Math.max(projected.x/camera.aspect,projected.y);
        camera.zoom=1;resize();controls.target.copy(center);
        camera.position.copy(center).addScaledVector(direction,Math.max(3,projected.z+2));controls.update();camera.updateMatrixWorld();return;
      }
      const radius=Math.max(size.x/Math.max(camera.aspect,.1),size.y,size.z,1)/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*.85;
      const direction=camera.position.clone().sub(controls.target);
      if(direction.lengthSq()<1e-10)direction.set(.55,.38,1);
      controls.target.copy(center);camera.position.copy(center).add(direction.normalize().multiplyScalar(Math.max(3,radius)));
      controls.update();camera.updateMatrixWorld();
    }
    /**
     * Synchronize one document/runtime snapshot into native geometry and panels.
     * @param {import('../../src/model/LogicDocument.js').LogicDocument} documentValue Immutable authoring document.
     * @param {object|null} runtimeValue Optional transient simulation states.
     * @returns {void} No mutation of either input.
     */
    function update(documentValue,runtimeValue){
      if(disposed)throw new Error('Native view is disposed');if(frames.shaderErrors.length)throw new Error('Native shader failure; reload assets before rendering again.');if(doc!==documentValue){gestureEpoch++;cancelGesture();}doc=documentValue;snapshot=runtimeValue;
      // Authoring documents are immutable. Playback may jump to any frame,
      // including a partial snapshot or a return to the initial state.
      const edited=sceneDocument!==doc;
      const blocks=edited?doc.snapshot().blocks:sceneBlocks;
      if(blocks.length>10000)throw new Error('Native view currently supports up to 10,000 blocks per scene');
      const states=new Map((snapshot?.states??[]).map(s=>[s.blockId,s]));
      const activation=block=>states.get(block.id)?.active??block.active;
      const changed=edited?blocks:blocks.filter(block=>meshes.get(block.id).userData.active!==activation(block));
      if(edited||changed.length){
        const definitions=new Map();
        for(const block of changed){
          const raw=catalog.get(block.type);if(!raw)throw new Error('Native BlockConfig has no type '+block.type);
          if(raw.blockStyle<0||raw.blockStyle>6||![raw.lodShape,raw.lodShapeActive].every(v=>!v||/^[012]$/.test(v)))throw new Error(`Block ${block.type} requires a detailed native model not supported by this circuit view; no placeholder was drawn.`);
          const definition=blockDefinitionFromConfig(raw);const active=states.get(block.id)?.active??block.active;
          for(let side=0;side<6;side++)if(!layers.has(Math.floor(resolveStarMadeBlockTextureId(definition,side,block.orientation,active)/256)))throw new Error('Missing native texture sheet for block '+block.type);
          definitions.set(block.id,definition);
        }
        const wasEmpty=meshes.size===0;keyCell=null;clearPreview();
        try{
          if(edited){
            const ids=new Set(blocks.map(block=>block.id));
            for(const [id,mesh] of meshes)if(!ids.has(id)){
              mesh.removeFromParent();meshes.delete(id);geometryKeys.delete(id);
              panels.get(id)?.dispose();panels.delete(id);panelKeys.delete(id);
            }
          }
          for(const block of changed){
            const definition=definitions.get(block.id),state=states.get(block.id);
            const key=JSON.stringify([block.type,block.orientation,block.hp,state?.active??block.active]);
            let mesh=meshes.get(block.id);
            if(geometryKeys.get(block.id)!==key){
              let geometry=geometryPool.get(key);
              if(!geometry){
                geometry=createStarMadeEncodedCubeGeometry({block:definition,starMadeAtlasLayout:layout,orientation:block.orientation,active:state?.active??block.active,light:[0,0,0],hitPoints:starMadeHitPointsCodeFromByteHp(block.hp)});
                geometryPool.set(key,geometry);frames.geometryBuilds++;
              }
              if(mesh){mesh.geometry=geometry;mesh.material=materials[definition.transparent?1:0];}
              else{mesh=new THREE.Mesh(geometry,materials[definition.transparent?1:0]);mesh.userData.blockId=block.id;scene.add(mesh);meshes.set(block.id,mesh);}
              geometryKeys.set(block.id,key);
            }
            mesh.userData.active=activation(block);
            mesh.position.set(block.position.x,block.position.y,block.position.z);
            const panelKey=block.type===479?JSON.stringify([block.position,block.orientation]):null;
            if(panelKeys.get(block.id)!==panelKey){
              panels.get(block.id)?.dispose();panels.delete(block.id);panelKeys.delete(block.id);
              if(block.type===479){
                const panel=createStarMadeDisplayPanel({position:[block.position.x,block.position.y,block.position.z],orientation:block.orientation,text:(state?state.text:doc.initialText(block.id))??undefined,
                  background:backgrounds.blue,backgrounds,fontFamily:manifest.fontFamily,createCanvas:()=>document.createElement('canvas')});
                panel.root.traverse(obj=>{obj.userData.blockId=block.id;});scene.add(panel.root);panels.set(block.id,panel);panelKeys.set(block.id,panelKey);frames.panelBuilds++;
              }
            }
          }
          if(edited){
            // During playback only the active bit varies. Retain both states
            // until the next edit, then release all unreferenced buffers.
            const used=new Set(geometryKeys.values());
            for(const [key,geometry] of geometryPool)if(!used.has(key)){
              geometry.dispose();geometryPool.delete(key);
            }
            const edges=doc.getEdges();
            const nextLinks=JSON.stringify([blocks.map(b=>[b.id,b.type,b.position]),edges]);
            if(nextLinks!==linkSignature){
              const byId=new Map(blocks.map(block=>[block.id,block])),group=new THREE.Group();group.visible=linksVisible;
              try{
                for(const edge of edges){
                  const a=byId.get(edge.controllerId),b=byId.get(edge.targetId);
                  if(!drawsNativeConnection(a,b,definitions.get(a?.id),definitions.get(b?.id)))continue;
                  const data=nativeConnectionTube(a.position,b.position),geometry=new THREE.BufferGeometry();
                  geometry.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(data.normals,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(data.uvs,2));geometry.setIndex(data.indices);
                  const link=new THREE.Mesh(geometry,linkMaterial);link.userData.edgeId=edge.id;link.userData.ends=[a.id,b.id];group.add(link);
                }
              }catch(error){for(const item of group.children)item.geometry.dispose();throw error;}
              for(const item of connectionRoot.children)item.geometry.dispose();connectionRoot.removeFromParent();connectionRoot=group;scene.add(group);linkSignature=nextLinks;frames.connectionBuilds++;
            }
            animated=blocks.some(block=>starMadeBlockUsesTextureAnimation(definitions.get(block.id)));
            sceneDocument=doc;sceneBlocks=blocks;sceneEdges=edges;
            section(cut);resize();if(wasEmpty)focus();
          }
        }catch(error){clearScene();throw error;}
      }
      for(const [id,panel] of panels){const state=states.get(id);panel.update((state?state.text:doc.initialText(id))??undefined);}
      if(moveGesture?.moved)previewMove();
      previewDirty=true;
      frames.nativeBlocks=meshes.size;frames.connections=connectionRoot.children.length;frames.displays=panels.size;
      mount.dataset.nativeBlocks=String(frames.nativeBlocks);mount.dataset.nativeConnections=String(frames.connections);mount.dataset.nativeDisplays=String(frames.displays);
      onInfo(`${meshes.size} native blocks · ${connectionRoot.children.length} native-style connections · ${panels.size} Display panels`);
    }
    /** @param {boolean} value Whether the native tab is visible. @returns {void} */
    function setVisible(value){if(!value){gestureEpoch++;cancelGesture();lastPointer=null;}visible=Boolean(value);cancelAnimationFrame(raf);last=0;if(!visible){clearPreview();gesture.cancel();}if(visible){resize();draw();}}
    // Render a detached native panel in its own camera, sharing the game fonts,
    // textures and WebGL context without changing authoring state or playback.
    function displayProof(text,orientation){
      const panel=createStarMadeDisplayPanel({position:[0,0,0],orientation,text,
        background:backgrounds.blue,backgrounds,fontFamily:manifest.fontFamily,createCanvas:()=>document.createElement('canvas')});
      try{
        const proof=new THREE.Scene();
        proof.background=scene.background;proof.add(panel.root);
        const matrix=panel.root.matrix;
        const center=new THREE.Vector3(128,128,0).applyMatrix4(matrix);
        const normal=new THREE.Vector3(0,0,1).transformDirection(matrix);
        const eye=new THREE.OrthographicCamera(-.53,.53,.53,-.53,.01,10);
        eye.position.copy(center).addScaledVector(normal,2);
        eye.up.set(0,-1,0).transformDirection(matrix);
        eye.lookAt(center);
        renderer.setSize(384,384,false);
        renderer.render(proof,eye);
        return renderer.domElement.toDataURL('image/png');
      }finally{
        panel.dispose();resize();settling=3;
      }
    }
    return {displayProof,update,select,focus,section,orient,cameraState,restoreCamera,setVisible,dispose,setTool,
      zoom(factor){if(camera.isOrthographicCamera){camera.zoom/=factor;resize();return;}camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);controls.update();},
      connections(value){settling=3;linksVisible=Boolean(value);connectionRoot.visible=linksVisible;},
      screenPoint(id){const mesh=meshes.get(id);if(!mesh?.visible)return null;const point=mesh.position.clone().project(camera);return {x:(point.x+1)*mount.clientWidth/2,y:(1-point.y)*mount.clientHeight/2};},
      capture(){if(!renderer||frames.shaderErrors.length)throw new Error('Native frame unavailable');renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');},
      catalogue(){return {entries:[...catalog.values()],sheets:iconSheets,warnings:iconWarnings};},
      diagnostics(){return {...frames,selectionColours:{selected:selectionColours.selected,controlled:selectionColours.controlled},projection:camera.type,iconSheets:iconSheets.length,iconWarnings:[...iconWarnings],brushType,brushOrientation,catalogueBlocks:catalog.size,renderer:'StarMade-3D 1.4.2',three:THREE.REVISION,connectionsVisible:linksVisible,visibleConnectionIds:connectionRoot.children.filter(link=>linksVisible&&link.visible).map(link=>link.userData.edgeId),selected,selectedIds:[...selectedIds],selectionRelations:[...selectionRelations(sceneEdges,selectedIds)].map(([blockId,role])=>({blockId,role})),buildMode:true,grid:workGrid?{visible:workGrid.visible,x:workGrid.position.x,y:workGrid.position.y,z:workGrid.position.z,size:workGrid.userData.size,spacing:workGrid.userData.size/128}:null,movePreview:moveGesture?.moved?{count:moveGesture.ids.length,blockId:moveGesture.blockId,position:{...moveGesture.position},valid:moveGesture.valid}:null,tool,workLayer,preview:ghost?{x:ghost.position.x,y:ghost.position.y,z:ghost.position.z}:null,displayTexts:[...panels.keys()].map(id=>({blockId:id,text:snapshot?.states?.find(state=>state.blockId===id)?.text??doc?.initialText(id)??null}))};}};
  }catch(error){dispose();throw error;}
}
globalThis.SML_NATIVE3D_FACTORY=createNativeWorkbench;
