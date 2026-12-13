/** @fileoverview Human circuit references, independent of immutable block and connection identities. */
const prefixes=new Map([
  [405,'SW'],[993,'SW'],[666,'SW'],[399,'SW'],[407,'CLK'],[406,'CLK'],
  [408,'AND'],[409,'OR'],[410,'NOT'],[667,'FF'],[668,'RX'],[979,'RNG'],
  [412,'SEN'],[670,'RC'],[479,'DISP'],[662,'RL'],[663,'RL'],[664,'RL'],
  [665,'RL'],[669,'RL'],[671,'RL'],[672,'SPD'],[938,'RL'],[939,'RL'],[1104,'RL'],[1105,'RL'],
]);
export function referencePrefix(type){return prefixes.get(type)??'U';}
/** @param {{id:string,type:number,label?:string}} block Stable model record. @returns {string} Editable label or stable family reference. */
export function blockReference(block){
  const label=block.label?.trim();
  if(label&&label!==block.id)return label;
  return `${referencePrefix(block.type)}${block.id.replace(/^n(?=\d+$)/,'')}`;
}
