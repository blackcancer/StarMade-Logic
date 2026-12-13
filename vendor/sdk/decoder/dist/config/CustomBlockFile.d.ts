/** A missing file has a null revision; existing content is hashed byte for byte. */
export interface CustomBlockSnapshot {
    readonly bytes: Buffer | null;
    readonly revision: string | null;
    readonly mode: number;
}
/** Resolves the configured custom directory and rejects redirection through links. */
export declare function customBlockPath(directory: string): string;
/** Reads a regular, nonlinked file under the configured directory. */
export declare function readCustomBlockFile(target: string): CustomBlockSnapshot;
/** Serializes SDK writers and publishes only fully written XML. */
export declare function writeCustomBlockFile(target: string, xml: string, expected: string | null): string;
