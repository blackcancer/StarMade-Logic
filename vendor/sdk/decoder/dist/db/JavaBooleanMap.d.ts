/**
 * @fileoverview Bounded Java ObjectStream codec for Fleet's HashMap<String, Boolean>.
 * Only the JDK HashMap/Boolean descriptors are accepted; no classes are loaded.
 * Reference: Fleet.serializeRemotes, StarMade-Open decf3a1990f29b9505041f122188bf19489bcf7e.
 */
import { BufferReader } from '../core/BufferReader.js';
import { BufferWriter } from '../core/BufferWriter.js';
/**
 * Reads the exact supported ObjectOutputStream map, including shared Boolean handles.
 * @param reader Reader positioned before the stream magic.
 * @returns Complete map; invalid or unsupported objects always throw.
 */
export declare function readJavaBooleanMap(reader: BufferReader): Map<string, boolean>;
/**
 * Writes a genuine Java HashMap stream readable by Fleet.deserializeRemotes.
 * @param writer Bounded destination.
 * @param remotes Supported non-null string/boolean entries.
 */
export declare function writeJavaBooleanMap(writer: BufferWriter, remotes: Map<string, boolean>): void;
