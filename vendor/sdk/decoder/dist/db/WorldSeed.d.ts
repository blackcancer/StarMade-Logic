/**
 * @fileoverview World seed file parser
 *
 * Handles server-database/<world>/.seed. StarMade reads and writes this file
 * with Java DataInput/DataOutput long methods, so the payload is exactly one
 * signed 64-bit big-endian integer.
 */
/**
 * Describes the WorldSeedFile data shape used by StarMade database object parsing.
 */
export interface WorldSeedFile {
    seed: bigint;
}
/**
 * Parses WorldSeed for StarMade database object parsing.
 *
 * @param data - Input value for the parseWorldSeed operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseWorldSeed(data: Buffer | Uint8Array): WorldSeedFile;
/**
 * Writes WorldSeed to the StarMade binary representation.
 *
 * @param file - Input value for the writeWorldSeed operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeWorldSeed(file: WorldSeedFile | bigint | number): Buffer;
