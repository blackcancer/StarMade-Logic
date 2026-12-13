/** @fileoverview Shader material SDK boundary; compilation is tested separately in Chromium. */
import {ShaderMaterial} from '../../vendor/sdk/three/build/three.module.js';
export const calls=[];
export function createStarMadeCubeShaderMaterial(options){calls.push(['create',options]);return new ShaderMaterial();}
export function updateStarMadeCubeShaderTime(...args){calls.push(['time',...args]);}
export function updateStarMadeCubeShaderMVP(...args){calls.push(['mvp',...args]);}
export function updateStarMadeCubeShaderClipPlanes(...args){calls.push(['clip',...args]);}
export function updateStarMadeSceneSunViewSpace(...args){calls.push(['sun',...args]);}

export function setStarMadeCubeShaderAllLight(...args){calls.push(['allLight',...args]);}
