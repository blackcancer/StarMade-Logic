/** A bounded synchronous LZ4 codec operating on batches of raw segment buffers. */
export interface Smd3Lz4Codec {
    /** Compresses complete canonical word buffers. */
    encode(input: readonly Buffer[]): Buffer[];
    /** Inflates a batch into complete canonical word buffers. */
    decode(input: readonly Buffer[]): Buffer[];
}
/** Loads the optional local addon; passing a filename selects a custom build. */
export declare function loadNativeSmd3Lz4(filename?: string): Smd3Lz4Codec;
