/**
 * @fileoverview StarMade systemNames.syl parser
 *
 * The file is a compact text resource consumed by NameGenerator. Each non-empty
 * line contains a syllable token followed by optional flags such as "+c".
 * This parser keeps the data editable without attempting to reproduce the name
 * generation algorithm.
 */
/**
 * One syllable entry and its optional generation flags from systemNames.syl.
 */
export interface SystemNameSyllable {
    value: string;
    flags: string[];
}
/**
 * Describes the SystemNamesFile data shape used by StarMade configuration loading, editing, and metadata enrichment.
 */
export interface SystemNamesFile {
    syllables: SystemNameSyllable[];
}
/**
 * Parses SystemNames for StarMade configuration loading, editing, and metadata enrichment.
 *
 * @param data - Input value for the parseSystemNames operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSystemNames(data: Buffer | Uint8Array | string): SystemNamesFile;
/**
 * Writes SystemNames to the StarMade binary representation.
 *
 * @param file - Input value for the writeSystemNames operation.
 * @param newline - Input value for the writeSystemNames operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeSystemNames(file: SystemNamesFile, newline?: string): Buffer;
