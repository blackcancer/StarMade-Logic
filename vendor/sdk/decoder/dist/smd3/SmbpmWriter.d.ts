/**
 * @fileoverview SmbpmWriter
 *
 * Encoder for .smbpm files (blueprint meta).
 * Exact inverse of SmbpmParser.ts / BlueprintEntry.writeMeta().
 *
 * Write order (confirmed from BlueprintEntry.java):
 *   int  metaVersion
 *   byte DOCKING_BYTE(3)     → int count + entries
 *   byte RAIL_DOCKER_BYTE(6) → byte exists + entries
 *   byte CARGO_BYTE(7)       → byte exists + entries
 *   byte RAIL_BYTE(4)        → 6×float bounds + UTF railUID
 *                               + int wirelessCount + [UTF marking, long marker, long from]
 *                               + int childCount + [UTF name, int tagSize, bytes]
 *   byte AI_CONFIG_BYTE(5)   → int tagSize + bytes   (only when aiTag present)
 *   byte SEG_MANAGER_BYTE(2) → raw Tag bytes          (only when managerTag present; ends stream)
 *   byte FINISH_BYTE(1)                               (when no managerTag)
 *
 * LOCK_BOX_BYTE and THRUST_CONFIG_BYTE are preserved if present via
 * explicit fields; otherwise omitted (not written by default path).
 *
 * Java source: BlueprintEntry.writeMeta()
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type SmbpmFile } from './SmbpmParser.js';
/**
 * Writes Smbpm to the StarMade binary representation.
 *
 * @param file - Input value for the writeSmbpm operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeSmbpm(file: SmbpmFile): Buffer;
