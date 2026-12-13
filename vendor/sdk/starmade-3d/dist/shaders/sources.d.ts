/** Host-provided shader corpus. No StarMade shader assets are shipped in this package. */
export declare let STARMADE_SHADER_SOURCES: Readonly<Record<string, string>>;
/** @deprecated Historical name; paths are now supplied by the host. */
export type EmbeddedStarMadeShaderPath = string;
/** Atomically replace the corpus before creating native materials. Existing materials are unchanged. */
export declare function setStarMadeShaderSources(sources: Readonly<Record<string, string>>): void;
/** Load a JSON path-to-source dictionary from an application-owned URL, then register it atomically. */
export declare function loadStarMadeShaderSources(url: string, signal?: AbortSignal): Promise<void>;
//# sourceMappingURL=sources.d.ts.map