/** @fileoverview Validate construction tool settings before committing a native brush change. */
/** @param {string} mode Tool identity. @param {object} current Existing brush. @param {string} orientation Form value. @param {string} layer Form value. @returns {object} Validated detached settings. */
export function constructionToolSettings(mode,current,orientation,layer){
  if(!['select','place','connect','disconnect'].includes(mode))throw new Error('Unknown construction tool.');
  const next=mode==='place'?{type:current.type,orientation:Number(orientation),layer:Number(layer)}:{...current};
  if(mode==='place'&&(!Number.isInteger(next.type)||next.type<1||next.type>8191||!orientation||!Number.isInteger(next.orientation)||next.orientation<0||next.orientation>23||!layer||!Number.isInteger(next.layer)||next.layer<-32768||next.layer>32767))throw new Error('Orientation must be 0–23 and the Y plane −32768–32767. Previous settings are retained.');
  return next;
}
