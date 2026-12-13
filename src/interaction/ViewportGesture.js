/**
 * @fileoverview
 * Pointer click/drag arbitration for the physical StarMade-Logic viewport.
 *
 * A command is emitted only on pointer release. Any excursion beyond the drag
 * threshold cancels that click, even when the cursor returns to its starting
 * point. A second pointer, cancellation, blur, or a changed editing epoch must
 * not turn camera navigation into a construction command.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.7
 * @module ViewportGesture
 */
'use strict';

/**
 * @typedef {object} GesturePoint
 * @property {number} pointerId Device pointer identity.
 * @property {number} button Mouse button: primary 0, middle 1, secondary 2.
 * @property {number} clientX Viewport-independent client coordinate.
 * @property {number} clientY Viewport-independent client coordinate.
 */

/** Classify one pointer gesture without owning DOM listeners or authoring data. */
export class ViewportGesture {
  /** @type {{point:GesturePoint,epoch:unknown,moved:boolean}|null} */
  #pending = null;
  /** @type {number} */
  #threshold;

  /**
   * @param {number} [threshold=5] Maximum click displacement in CSS pixels.
   * @throws {RangeError} If the threshold is negative or not finite.
   */
  constructor(threshold = 5) {
    if (!Number.isFinite(threshold) || threshold < 0) throw new RangeError('Invalid click threshold');
    this.#threshold = threshold;
  }

  /** @returns {boolean} Whether a click candidate is being tracked. */
  get pending() { return this.#pending !== null; }

  /**
   * Start a primary, middle or secondary gesture. An overlapping pointer cancels it.
   * @param {GesturePoint} point Input coordinates; values are copied, not retained.
   * @param {unknown} epoch Opaque identity of the document/tool state at pointerdown.
   * @returns {boolean} True when the new gesture is accepted.
   */
  begin(point, epoch) {
    if (this.#pending || !validPoint(point)) { this.cancel(); return false; }
    this.#pending = { point: { pointerId: point.pointerId, button: point.button,
      clientX: point.clientX, clientY: point.clientY }, epoch, moved: false };
    return true;
  }

  /**
   * Accumulate movement; moving back does not restore a cancelled click.
   * @param {Pick<GesturePoint,'pointerId'|'clientX'|'clientY'>} point Current position.
   * @returns {void}
   */
  move(point) {
    const pending = this.#pending;
    if (!pending || pending.point.pointerId !== point.pointerId) return;
    if (!Number.isFinite(point.clientX) || !Number.isFinite(point.clientY)
        || Math.hypot(point.clientX - pending.point.clientX, point.clientY - pending.point.clientY) > this.#threshold) {
      pending.moved = true;
    }
  }

  /**
   * Consume the gesture if it is still a click in the same editing epoch.
   * @param {GesturePoint} point Pointer release event.
   * @param {unknown} epoch Current document/tool identity.
   * @returns {Readonly<GesturePoint>|null} Starting point, or null for a drag/cancel.
   */
  end(point, epoch) {
    const pending = this.#pending;
    if (!pending) return null;
    if (point) this.move(point); this.#pending = null;
    if (!validPoint(point) || pending.moved || pending.epoch !== epoch
        || pending.point.pointerId !== point.pointerId || pending.point.button !== point.button) return null;
    return Object.freeze({ ...pending.point });
  }

  /** @returns {void} Cancel without committing an action. */
  cancel() { this.#pending = null; }
}

/** @param {GesturePoint} point Candidate event. @returns {boolean} Whether its coordinates/button are usable. */
function validPoint(point) {
  return Boolean(point && Number.isSafeInteger(point.pointerId) && [0, 1, 2].includes(point.button)
    && Number.isFinite(point.clientX) && Number.isFinite(point.clientY));
}
