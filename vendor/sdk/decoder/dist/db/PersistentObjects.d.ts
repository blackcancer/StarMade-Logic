/**
 * @fileoverview StarLoader persistent object file parser
 *
 * Handles moddata/<mod>/persistent/<context>.smdat. The format is documented
 * by PersistentObjectUtil.java as repeated class-name blocks followed by JSON
 * object lines and terminated by "_end_".
 */
/**
 * One persistent-object class block and the JSON objects recorded for it.
 */
export interface PersistentObjectEntry {
    className: string;
    objects: unknown[];
}
/**
 * Describes the PersistentObjectFile data shape used by StarMade database object parsing.
 */
export interface PersistentObjectFile {
    entries: PersistentObjectEntry[];
}
/**
 * Parses PersistentObjects for StarMade database object parsing.
 *
 * @param data - Input value for the parsePersistentObjects operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parsePersistentObjects(data: Buffer | Uint8Array | string): PersistentObjectFile;
/**
 * Writes PersistentObjects to the StarMade binary representation.
 *
 * @param file - Input value for the writePersistentObjects operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writePersistentObjects(file: PersistentObjectFile): Buffer;
