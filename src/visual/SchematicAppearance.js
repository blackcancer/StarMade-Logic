/** @fileoverview Stable network colours: identity only, independent of activation and editable references. */
const colours=['#72d6ec','#efc66f','#b6a1f2','#ef9583','#87baff','#efa4ce','#bfdb79','#6dd8b6','#c1bcff','#efa95f','#f08fbd','#9acdb9'];
/** @param {string} net Immutable controller identity. @returns {string} Readable colour on the schematic background. */
export function schematicWireColour(net){
  let hash=0;for(const character of net)hash=(hash*31+character.charCodeAt(0))|0;
  return colours[(hash>>>0)%colours.length];
}
