/** @fileoverview Test-only path resolution; no application source rewriting or coverage filtering. */
const root=new URL('../../',import.meta.url);
export function resolve(specifier,context,next){
 if(context.parentURL?.endsWith('/web/native/runtime.js')){
  if(specifier==='three')return next(new URL('test/support/gpu-three.mjs',root).href,context);
  if(specifier.endsWith('/shaders/cubeShaderMaterial.js'))return next(new URL('test/support/gpu-material.mjs',root).href,context);
 }
 if(specifier==='three')return next(new URL('vendor/sdk/three/build/three.module.js',root).href,context);
 if(/^\/(src|web)\//.test(specifier))return next(new URL(specifier.slice(1),root).href,context);
 return next(specifier,context);
}
