/** @fileoverview Load native catalogue and atlas faces for 2D views without creating a GPU scene. */
import {nativeRenderCatalogue} from './catalogue.js';
import {buildIconCell} from '../../src/visual/BuildIcons.js';
import {blockDefinitionFromConfig,resolveStarMadeBlockTextureId} from '../../vendor/sdk/starmade-3d/dist/starmade/blockConfig.js';
import {STARMADE_CUBE_UV_INSET} from '../../vendor/sdk/starmade-3d/dist/starmade/atlas.js';
import {createStarMadeEncodedGeometryBuffers,appendStarMadeEncodedCubeGeometryData} from '../../vendor/sdk/starmade-3d/dist/geometry/starmadeEncodedCube.js';

/** @param {object} manifest Selected installation resources. @returns {Promise<object>} Read-only catalogue and cached embedded face resolver. */
export async function loadLayerAssets(manifest){
  const read=async url=>{const response=await fetch(url);if(!response.ok)throw new Error(`Game resource HTTP ${response.status}`);return response.text();};
  const [xml,types]=await Promise.all([read(manifest.config),read(manifest.types)]);
  const catalogue=nativeRenderCatalogue(xml,types),sheets=[],atlases=new Map(),warnings=[];
  const load=async item=>{const image=new Image();image.src=item.url;await image.decode();buildIconCell(item.layer*256,image.naturalWidth,image.naturalHeight);return image;};
  await Promise.all((manifest.iconSheets??[]).map(async item=>{
    try{const image=await load(item);sheets.push({...item,width:image.naturalWidth,height:image.naturalHeight});}
    catch(error){warnings.push(`Inventory sheet ${item.layer}: ${error.message}`);}
  }));
  await Promise.all(manifest.textures.map(async item=>{
    try{atlases.set(item.layer,await load(item));}catch(error){warnings.push(`Block atlas ${item.layer}: ${error.message}`);}
  }));
  const definitions=new Map([...catalogue].map(([id,entry])=>[id,blockDefinitionFromConfig(entry)])),tiles=new Map();
  function layerAppearance(block,active){
    const definition=definitions.get(block.type);if(!definition)return null;
    // TOP = +Y (native side 2). Use exactly the SDK's orientation and activation mapping.
    const textureId=resolveStarMadeBlockTextureId(definition,2,block.orientation,active);
    const atlas=atlases.get(Math.floor(textureId/256));
    if(!atlas)return {name:definition.name,textureId,image:null};
    const key=`${block.type}:${block.orientation}:${textureId}`;
    if(!tiles.has(key)){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
      const context=canvas.getContext('2d'),size=atlas.naturalWidth/16,inset=atlas.naturalWidth*STARMADE_CUBE_UV_INSET;
      if((definition.blockStyle===0||definition.blockStyle===6)&&block.orientation<24){
        // Decode the SDK's top-face UV corner permutation, including normal24 rails.
        // cube-3rd.vsh: quad=(tex >> 1 & 1, tex & 1); encodeFace stores tex at bit 21.
        const buffers=createStarMadeEncodedGeometryBuffers();
        appendStarMadeEncodedCubeGeometryData(buffers,{block:{...definition,textureIds:[0],hasActivationTexture:false},orientation:block.orientation,visibleSides:[false,false,true,false,false,false]});
        const corners=new Map();
        for(let i=0;i<4;i++)corners.set((buffers.starMadeVertices[i*4+1]>>>21)&3,[buffers.positions[i*3]+.5,buffers.positions[i*3+2]+.5]);
        const origin=corners.get(0),right=corners.get(2),down=corners.get(1);
        context.setTransform(right[0]-origin[0],right[1]-origin[1],down[0]-origin[0],down[1]-origin[1],origin[0]*128,origin[1]*128);
      }
      context.drawImage(atlas,(textureId%16)*size+inset,Math.floor(textureId%256/16)*size+inset,size-2*inset,size-2*inset,0,0,128,128);
      tiles.set(key,canvas.toDataURL('image/png'));
    }
    return {name:definition.name,textureId,image:tiles.get(key)};
  }
  return {entries:[...catalogue.values()],sheets,warnings,layerAppearance};
}
globalThis.SML_LOAD_LAYER_ASSETS=loadLayerAssets;
