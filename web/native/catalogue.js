/**
 * @fileoverview Read-only browser projection of native BlockConfig rendering fields.
 * This is not a replacement for Decoder configuration editing or serialization.
 * Native type IDs come from the supplied BlockTypes file; labels are never keys.
 * @module native-render-catalogue
 */
/**
 * @param {string} xml Native BlockConfig text.
 * @param {string} properties Native BlockTypes text.
 * @returns {Map<number,object>} Render-only records for StarMade-3D.
 * @throws {Error} For XML errors, DOCTYPE, duplicate identities or missing textures.
 */
export function nativeRenderCatalogue(xml,properties){
  if(/<!DOCTYPE/i.test(xml))throw new Error('DOCTYPE is not accepted in rendering configuration');
  const dom=new DOMParser().parseFromString(xml,'application/xml');
  if(dom.querySelector('parsererror'))throw new Error('Malformed native BlockConfig XML');
  const ids=new Map();
  for(const line of properties.split(/\r?\n/)){const match=line.trim().match(/^([^#!\s=]+)\s*=\s*(\d+)\s*$/);if(match)ids.set(match[1],Number(match[2]));}
  const result=new Map();
  for(const block of dom.getElementsByTagName('Block')){
    const type=block.getAttribute('type');const id=ids.get(type)??(/^\d+$/.test(type)?Number(type):undefined);
    if(!id)continue;
    if(result.has(id))throw new Error('Duplicate native block type '+id);
    const fields=new Map([...block.children].map(node=>[node.tagName,node.textContent.trim()]));
    const num=(key,fallback=0)=>{const value=fields.get(key);const n=value===undefined?fallback:Number(value);if(!Number.isFinite(n))throw new Error('Invalid native numeric field '+key);return n;};
    const bool=key=>fields.get(key)==='true';
    const textures=(block.getAttribute('textureId')??'').split(',').map(t=>Number(t.trim()));
    if(!textures.length||!textures.every(Number.isInteger))throw new Error('Invalid native textures for '+id);
    const rawIcon=block.getAttribute('icon'),iconIndex=rawIcon!==null&&/^\d+$/.test(rawIcon)?Number(rawIcon):null;
    result.set(id,{id,name:block.getAttribute('name')??String(id),typeName:type,category:block.parentNode.nodeName,textureIds:textures,
      iconIndex:Number.isSafeInteger(iconIndex)&&iconIndex>=0&&iconIndex<8192?iconIndex:null,
      placable:fields.get('Placable')!=='false',door:bool('Door'),
      hp:num('Hitpoints',100),blockStyle:num('BlockStyle'),individualSides:num('IndividualSides',1),slab:num('Slab'),
      transparent:bool('Transparency'),animated:bool('Animated'),canActivate:bool('CanActivate'),
      hasActivationTexture:bool('HasActivationTexture'),sideTexturesPointToOrientation:bool('SideTexturesPointToOrientation'),
      drawOnlyInBuildMode:bool('OnlyDrawnInBuildMode'),extendedTexture:bool('ExtendedTexture4x4'),
      drawLogicConnection:bool('DrawLogicConnection'),logicBlock:bool('LogicBlock'),lightSource:bool('LightSource'),
      lightSourceColor:(fields.get('LightSourceColor')??'1,1,1,1').split(',').map(Number),
      lodShape:fields.get('LodShape')??'',lodShapeActive:fields.get('LodShapeActive')??'',lodShapeStyle:num('LodShapeFromFar')});
  }
  if(!result.size)throw new Error('No native block identities resolved');
  return result;
}
