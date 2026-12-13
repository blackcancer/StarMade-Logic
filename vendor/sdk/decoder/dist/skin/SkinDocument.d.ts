/** Texture roles stored in a player skin; no image decoding or rendering is performed. */
export type SkinTexture = 'mainDiffuse' | 'mainEmission' | 'helmetDiffuse' | 'helmetEmission';
/** Canonical names written by the game's skin archive creator. */
export declare const SKIN_TEXTURE_FILES: Readonly<Record<SkinTexture, string>>;
/** All four caller-supplied PNG payloads; the document snapshots these bytes. */
export type SkinTextures = Readonly<Record<SkinTexture, Uint8Array>>;
/** Archive resource ceilings, independent of server upload policy or image dimensions. */
export interface SkinOptions {
    maxInputBytes?: number;
    maxEntryBytes?: number;
    maxTotalBytes?: number;
    maxEntries?: number;
    maxOutputBytes?: number;
}
/** A detached description; PNG image metadata and pixels remain opaque. */
export interface SkinTextureInfo {
    name: string;
    byteLength: number;
}
/** Four indexed PNG resources plus the original ZIP envelope and unknown entries. */
export declare class SkinDocument {
    #private;
    /** Accepts private resource snapshots after complete archive and role validation. */
    private constructor();
    /** Reads a bounded ZIP32 archive and verifies its entries, CRCs and four texture roles. */
    static fromBuffer(input: Uint8Array, options?: SkinOptions): SkinDocument;
    /** Creates an archive using the game's four canonical names without modifying image bytes. */
    static create(textures: SkinTextures, options?: SkinOptions): SkinDocument;
    /** Detached bytes for every file; null retains an explicit directory entry. */
    get files(): Map<string, Buffer | null>;
    /** Resolves a role to its exact stored filename and byte length. */
    textureInfo(role: SkinTexture): SkinTextureInfo;
    /** Returns a detached PNG payload suitable for a consumer's image decoder. */
    texture(role: SkinTexture): Buffer;
    /** Replaces one PNG while retaining its original filename, other entries and ZIP metadata. */
    withTexture(role: SkinTexture, png: Uint8Array): SkinDocument;
    /** Adds or replaces a resource; malformed paths, ambiguous roles and budgets fail atomically. */
    withFile(name: string, data: Uint8Array | null): SkinDocument;
    /** Removes an ancillary entry; removing a required texture fails without changing the document. */
    withoutFile(name: string): SkinDocument;
    /** Returns exact original bytes when unchanged/reverted, otherwise preserves untouched ZIP records. */
    toBuffer(): Buffer;
    /** Describes resources without embedding images or exposing mutable internal buffers. */
    toJSON(): {
        textures: Record<SkinTexture, SkinTextureInfo>;
        files: string[];
    };
}
