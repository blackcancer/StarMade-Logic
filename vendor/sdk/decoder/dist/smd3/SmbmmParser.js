/**
 * @fileoverview SMBmm Parser
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * SmbmmParser — parser for .smbmm files (blueprint mod mappings).
 *
 * Format: empty file for vanilla blueprints. Non-empty game files contain modName~blockName~shortId text, optionally
 * zlib-compressed in older files. The earlier SDK integer-pair layout requires
 * explicit compatibility mode; opaque preservation is also explicitly selected.
 *
 * Java source: BlueprintEntry.writeModMappings() / ModMappings
 */
import { BlueprintModMappings } from './BlueprintModMappings.js';
import { DecodeError } from '../core/DecodeError.js';
import { checkEntryCount, formatBytes, formatLimits } from '../core/FormatLimits.js';
/**
 * Parses Smbmm for StarMade blueprint and segment file parsing.
 *
 * @param data - Input value for the parseSmbmm operation.
 * @returns The computed StarMade-Decoder value.
 */
export function parseSmbmm(data, options = {}) {
    const limits = formatLimits(options);
    const buf = formatBytes(data, limits);
    if (options.mode !== undefined && options.mode !== 'strict' && options.mode !== 'preserve')
        throw new DecodeError('E_RANGE', 'Invalid mapping read mode');
    const isEmpty = buf.length === 0;
    const mappings = [];
    let format = isEmpty ? 'empty' : 'unknown';
    if (options.legacyInt32Pairs && !isEmpty && buf.length % 8 === 0) {
        format = 'int32Pairs';
        checkEntryCount(buf.length / 8, limits);
        for (let offset = 0; offset < buf.length; offset += 8) {
            mappings.push({
                from: buf.readInt32BE(offset),
                to: buf.readInt32BE(offset + 4),
            });
        }
    }
    else if (!isEmpty) {
        try {
            const document = BlueprintModMappings.fromBuffer(buf, options);
            return { size: buf.length, isEmpty, format: document.compression === 'zlib' ? 'zlibText' : 'text',
                mappings, namespacedMappings: document.mappings, raw: new Uint8Array(buf) };
        }
        catch (error) {
            if (options.mode !== 'preserve' || error instanceof DecodeError && error.code === 'E_LIMIT')
                throw error;
        }
    }
    return {
        size: buf.length,
        isEmpty,
        format,
        mappings,
        raw: new Uint8Array(buf),
    };
}
