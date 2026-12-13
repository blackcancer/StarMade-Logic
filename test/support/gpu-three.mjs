/** @fileoverview GPU/texture I/O boundary doubles; all Three geometry, math and raycasting remain real. */
export * from '../../vendor/sdk/three/build/three.module.js';
import {Texture} from '../../vendor/sdk/three/build/three.module.js';
export const gpu={renderer:null,renderError:null,textureError:null,textures:[]};
export class WebGLRenderer{
 constructor(){this.domElement=document.createElement('canvas');this.debug={};gpu.renderer=this;this.domElement.getBoundingClientRect=()=>({left:0,top:0,right:800,bottom:600,width:800,height:600});}
 setPixelRatio(value){this.ratio=value;}
 setSize(w,h){this.size=[w,h];}
 render(scene,camera){if(gpu.renderError)throw gpu.renderError;this.scene=scene;this.camera=camera;scene.updateMatrixWorld();camera.updateMatrixWorld();}
 dispose(){this.disposed=true;}
 forceContextLoss(){this.contextLost=true;}
}
export class TextureLoader{
 async loadAsync(url){if(gpu.textureError)throw gpu.textureError;const texture=new Texture();texture.image={width:2048,height:2048};gpu.textures.push({url,texture});return texture;}
}
