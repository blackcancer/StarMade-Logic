/** @fileoverview Strict size and trailing-padding validation shared by database wire codecs. */
import { BufferReader } from '../core/BufferReader.js';
/** Conservative hard bound on one database cell and any inflated payload. */
export declare const MAX_DATABASE_BYTES: number;
/**
 * Runs a bounded database decoder and attaches column/offset context to failures.
 * @param data Nonempty cell bytes.
 * @param column Stable database column name.
 * @param operation Complete decoding operation.
 * @returns The decoded value; malformed data never becomes an empty fallback.
 */
export declare function readDatabase<T>(data: Buffer | Uint8Array, column: string, operation: (reader: BufferReader) => T): T;
/**
 * Accepts only zero padding after a complete database value.
 * @param reader Reader positioned at the end of the actual payload.
 */
export declare function readZeroPadding(reader: BufferReader): void;
