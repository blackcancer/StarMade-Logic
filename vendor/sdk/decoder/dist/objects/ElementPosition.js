/**
 * @fileoverview Element Position
 *
 * Defines high-level StarMade domain objects with typed accessors, mutation helpers, and round-trip serialization support.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/** Encode (x, y, z) en index long StarMade (48 bits). */
export function posToIndex(x, y, z) {
    return (BigInt(z & 0xFFFF) << 32n) | (BigInt(y & 0xFFFF) << 16n) | BigInt(x & 0xFFFF);
}
/** Decodes a StarMade long index into a position (x, y, z). */
export function indexToPos(index) {
    const x = Number((index & 0xffffn) > 0x7fffn ? (index & 0xffffn) - 0x10000n : (index & 0xffffn));
    const y = Number(((index >> 16n) & 0xffffn) > 0x7fffn ? ((index >> 16n) & 0xffffn) - 0x10000n : ((index >> 16n) & 0xffffn));
    const z = Number(((index >> 32n) & 0xffffn) > 0x7fffn ? ((index >> 32n) & 0xffffn) - 0x10000n : ((index >> 32n) & 0xffffn));
    return { x, y, z };
}
