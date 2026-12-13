/**
 * @fileoverview Reversible grid-snapped block drag; model writes occur at release.
 * Projection and occupancy checks are injected so the interaction has no renderer
 * or document ownership. Switching Shift rebases the drag without a position jump.
 * @module BlockMoveGesture
 */
export class BlockMoveGesture{
  /** @param {object} block Block identity and physical position.
   * @param {object} pointer Primary pointerdown event.
   * @param {Function} project Pointer-to-plane projection, or null for parallel ray.
   * @param {Function} validate Position reservation check excluding this block.
   */
  constructor(block,pointer,project,validate){
    this.blockId=block.id;this.pointerId=pointer.pointerId;this.original={...block.position};
    this.base={...block.position};this.position={...block.position};this.vertical=Boolean(pointer.shiftKey);
    this.start={x:pointer.clientX,y:pointer.clientY};this.project=project;this.validate=validate;
    this.anchor=project(pointer,this.vertical,this.base);this.moved=false;this.valid=true;
  }
  /** @param {object} pointer Current pointer event. @returns {boolean} Preview changed. */
  move(pointer){
    if(pointer.pointerId!==this.pointerId||!Number.isFinite(pointer.clientX)||!Number.isFinite(pointer.clientY))return false;
    if(Math.hypot(pointer.clientX-this.start.x,pointer.clientY-this.start.y)>5)this.moved=true;
    if(!this.moved)return false;
    if(Boolean(pointer.shiftKey)!==this.vertical){
      this.vertical=Boolean(pointer.shiftKey);this.base={...this.position};
      this.anchor=this.project(pointer,this.vertical,this.base);return false;
    }
    const point=this.project(pointer,this.vertical,this.base);
    if(!point){this.valid=false;return true;}
    if(!this.anchor){this.anchor=point;return false;}
    this.position=this.vertical?{x:this.base.x,y:this.base.y+Math.round(point.y-this.anchor.y),z:this.base.z}:
      {x:this.base.x+Math.round(point.x-this.anchor.x),y:this.base.y,z:this.base.z+Math.round(point.z-this.anchor.z)};
    this.valid=Object.values(this.position).every(Number.isSafeInteger)&&this.validate(this.position);
    return true;
  }
  /** @param {object} pointer Release event. @returns {object|null} Single host move action. */
  finish(pointer){
    if(pointer.pointerId!==this.pointerId||pointer.button!==0)return null;
    this.move(pointer);
    if(!this.moved||!this.valid||['x','y','z'].every(axis=>this.position[axis]===this.original[axis]))return null;
    return {mode:'move',blockId:this.blockId,position:{...this.position}};
  }
}
