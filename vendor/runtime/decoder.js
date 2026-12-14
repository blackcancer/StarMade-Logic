/** @fileoverview Generated native runtime; rebuild with scripts/build-native.mjs. See vendor/THIRD_PARTY_NOTICES.md. */

// vendor/sdk/decoder/dist/core/BufferReader.js
import { isAscii } from "node:buffer";

// vendor/sdk/decoder/dist/core/DecodeError.js
var DecodeError = class extends Error {
  code;
  offset;
  path;
  format;
  version;
  field;
  /**
   * Creates a structured decoder error.
   * @param code - Stable error category.
   * @param message - Human-readable description.
   * @param details - Optional source location and original cause.
   */
  constructor(code, message, details = {}) {
    super(message, { cause: details.cause });
    this.name = "DecodeError";
    this.code = code;
    this.offset = details.offset;
    this.path = details.path;
    this.format = details.format;
    this.version = details.version;
    this.field = details.field;
  }
};
function decodeDiagnostic(error, context = {}, fallback = "E_FORMAT") {
  const truncated = error instanceof RangeError && "code" in error && error.code === "E_TRUNCATED" && "offset" in error && typeof error.offset === "number";
  const diagnostic = {
    code: error instanceof DecodeError ? error.code : truncated ? "E_TRUNCATED" : fallback,
    message: error instanceof Error ? error.message : String(error),
    ...context
  };
  if (truncated)
    diagnostic.offset = error.offset;
  if (error instanceof DecodeError) {
    for (const key of ["offset", "path", "format", "version", "field"]) {
      const value = error[key];
      if (value !== void 0)
        Object.assign(diagnostic, { [key]: value });
    }
  }
  return diagnostic;
}
function boundedInteger(value, label, maximum = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
    throw new DecodeError("E_RANGE", `${label} must be an integer in [0, ${maximum}], got ${value}`);
  }
  return value;
}
function reportDecodeFailure(error, mode, diagnostics, location = {}) {
  const decoded = error instanceof DecodeError ? new DecodeError(error.code, error.message, {
    ...decodeDiagnostic(error, location),
    cause: error
  }) : new DecodeError("E_FORMAT", error instanceof Error ? error.message : String(error), { ...location, cause: error });
  if (mode === "strict" || decoded.code === "E_LIMIT")
    throw decoded;
  diagnostics.push(decodeDiagnostic(decoded, { offset: decoded.offset, path: decoded.path }));
}

// vendor/sdk/decoder/dist/core/BufferReader.js
var BufferReader = class _BufferReader {
  buf;
  _offset = 0;
  collectionBudget;
  /** @param buf Backing bytes; callers must not mutate them while reading. */
  constructor(buf) {
    this.buf = buf;
  }
  /**
   * Creates a reader. Buffers are borrowed; other byte arrays are copied.
   * @param data Input bytes.
   * @returns A reader positioned at byte zero.
   */
  static from(data) {
    return new _BufferReader(Buffer.isBuffer(data) ? data : Buffer.from(data));
  }
  /**
   * Copies an absolute byte range without changing the cursor.
   * @param start Inclusive byte offset.
   * @param end Exclusive byte offset.
   * @returns Independent snapshot bytes.
   * @throws {RangeError} If the range is invalid.
   */
  snapshot(start, end) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < start || end > this.buf.length) {
      throw new RangeError(`Invalid snapshot range: ${start}..${end}`);
    }
    return new Uint8Array(this.buf.subarray(start, end));
  }
  /** Borrowed backing buffer. Do not mutate it while this reader is in use. */
  get rawBuffer() {
    return this.buf;
  }
  /** Current byte offset. */
  get offset() {
    return this._offset;
  }
  /** @returns Whether every byte has been consumed. */
  isEOF() {
    return this._offset === this.buf.length;
  }
  /** @returns Unconsumed byte count. */
  remaining() {
    return this.buf.length - this._offset;
  }
  /** @returns A signed byte. @throws {RangeError} On underflow. */
  readInt8() {
    this._check(1);
    return this.buf.readInt8(this._offset++);
  }
  /** @returns An unsigned byte. @throws {RangeError} On underflow. */
  readUInt8() {
    this._check(1);
    return this.buf.readUInt8(this._offset++);
  }
  /** @returns A signed big-endian 16-bit integer. @throws {RangeError} On underflow. */
  readInt16BE() {
    this._check(2);
    const value = this.buf.readInt16BE(this._offset);
    this._offset += 2;
    return value;
  }
  /** @returns An unsigned big-endian 16-bit integer. @throws {RangeError} On underflow. */
  readUInt16BE() {
    this._check(2);
    const value = this.buf.readUInt16BE(this._offset);
    this._offset += 2;
    return value;
  }
  /** @returns A signed big-endian 32-bit integer. @throws {RangeError} On underflow. */
  readInt32BE() {
    this._check(4);
    const value = this.buf.readInt32BE(this._offset);
    this._offset += 4;
    return value;
  }
  /** @returns An unsigned big-endian 32-bit integer. @throws {RangeError} On underflow. */
  readUInt32BE() {
    this._check(4);
    const value = this.buf.readUInt32BE(this._offset);
    this._offset += 4;
    return value;
  }
  /** @returns A signed big-endian 64-bit integer without precision loss. @throws {RangeError} On underflow. */
  readInt64BE() {
    this._check(8);
    const value = this.buf.readBigInt64BE(this._offset);
    this._offset += 8;
    return value;
  }
  /** @returns An IEEE-754 single-precision value. @throws {RangeError} On underflow. */
  readFloat32BE() {
    this._check(4);
    const value = this.buf.readFloatBE(this._offset);
    this._offset += 4;
    return value;
  }
  /** @returns An IEEE-754 double-precision value. @throws {RangeError} On underflow. */
  readFloat64BE() {
    this._check(8);
    const value = this.buf.readDoubleBE(this._offset);
    this._offset += 8;
    return value;
  }
  /**
   * @param n Nonnegative integral byte count.
   * @returns An independent copy of the next bytes.
   * @throws {RangeError} For an invalid count or underflow.
   */
  readBytes(n) {
    this._check(n);
    const bytes = new Uint8Array(this.buf.subarray(this._offset, this._offset + n));
    this._offset += n;
    return bytes;
  }
  /**
   * Reads Java Modified UTF-8, including NUL and UTF-16 surrogate code units.
   * @returns The decoded Java string.
   * @throws {Error} For an invalid sequence or incomplete input.
   * @remarks This is the save-file codec too, not standard UTF-8.
   */
  readJavaUTF() {
    return this.readJavaModifiedUTF();
  }
  /**
   * Reads an unsigned 16-bit byte count followed by Java Modified UTF-8.
   * @returns The decoded UTF-16 string, preserving lone surrogates.
   * @throws {Error} On underflow, invalid lead bytes or invalid continuations.
   * @remarks Matches DataInputStream.readUTF acceptance, including Java's
   * acceptance of a literal zero byte and noncanonical two/three-byte forms.
   */
  readJavaModifiedUTF() {
    this._check(2);
    const length = this.buf.readUInt16BE(this._offset);
    this._check(2 + length);
    let i = this._offset + 2;
    const end = i + length;
    if (length >= 64 && isAscii(this.buf.subarray(i, end))) {
      const value = this.buf.toString("latin1", i, end);
      this._offset = end;
      return value;
    }
    const codes = [];
    while (i < end) {
      const lead = this.buf[i++];
      if (lead < 128) {
        codes.push(lead);
      } else if ((lead & 224) === 192) {
        if (i >= end)
          throw new Error("Truncated Java Modified UTF-8 2-byte sequence");
        const b2 = this.buf[i++];
        if ((b2 & 192) !== 128)
          throw new Error(`Invalid Java Modified UTF-8 continuation at ${i - 1}`);
        codes.push((lead & 31) << 6 | b2 & 63);
      } else if ((lead & 240) === 224) {
        if (i + 1 >= end)
          throw new Error("Truncated Java Modified UTF-8 3-byte sequence");
        const b2 = this.buf[i++];
        const b3 = this.buf[i++];
        if ((b2 & 192) !== 128 || (b3 & 192) !== 128) {
          throw new Error(`Invalid Java Modified UTF-8 continuation near ${i - 2}`);
        }
        codes.push((lead & 15) << 12 | (b2 & 63) << 6 | b3 & 63);
      } else {
        throw new Error(`Invalid Java Modified UTF-8 byte 0x${lead.toString(16)} at ${i - 1}`);
      }
    }
    const parts = [];
    for (let start = 0; start < codes.length; start += 8192) {
      parts.push(String.fromCharCode(...codes.slice(start, start + 8192)));
    }
    this._offset = end;
    return parts.join("");
  }
  /**
   * Reads a non-negative int32 collection count with allocation and byte bounds.
   * @param minimumItemBytes - Smallest serialized item size, or zero for variable-size items.
   * @param maximum - Maximum permitted item count; defaults to one million.
   * @returns The validated count.
   * @throws {RangeError} If the count exceeds either bound or is negative.
   */
  readCount(minimumItemBytes = 0, maximum = 1e6) {
    this._check(4);
    const count = this.buf.readInt32BE(this._offset);
    this.validateCollectionCount(count, minimumItemBytes, maximum, this.remaining() - 4);
    this._offset += 4;
    return count;
  }
  /**
   * Applies a shared collection budget while invoking a SERIALIZABLE factory.
   * @param budget - Mutable counters shared by the complete Tag read.
   * @param read - Factory operation to execute within these limits.
   * @returns The factory's result.
   */
  withCollectionBudget(budget, read) {
    const previous = this.collectionBudget;
    this.collectionBudget = budget;
    try {
      return read();
    } finally {
      this.collectionBudget = previous;
    }
  }
  /**
   * Validates and charges a count already consumed as part of a legacy header.
   * @param count - Declared number of items.
   * @param minimumItemBytes - Smallest serialized item width.
   * @param maximum - Largest supported count.
   * @param available - Remaining payload bytes, excluding a pending count prefix.
   * @returns The unchanged count, after charging the shared budget.
   * @throws {RangeError} For malformed counts or insufficient bytes.
   * @throws {DecodeError} When the shared collection budget is exhausted.
   */
  validateCollectionCount(count, minimumItemBytes = 0, maximum = 1e6, available = this.remaining()) {
    if (!Number.isSafeInteger(minimumItemBytes) || minimumItemBytes < 0 || !Number.isSafeInteger(maximum) || maximum < 0)
      throw new RangeError("Invalid collection bounds");
    if (!Number.isSafeInteger(count) || count < 0 || count > maximum || count * minimumItemBytes > available) {
      throw new RangeError(`Invalid collection count ${count} at offset ${this.offset}`);
    }
    const budget = this.collectionBudget;
    if (budget) {
      if (count > budget.maxListLength || count > budget.nodesLeft) {
        throw new DecodeError("E_LIMIT", "SERIALIZABLE collection budget exceeded", { offset: this.offset });
      }
      budget.nodesLeft -= count;
    }
    return count;
  }
  /**
   * @param n Requested byte count.
   * @throws {RangeError} For invalid lengths or insufficient remaining bytes.
   */
  _check(n) {
    if (!Number.isSafeInteger(n) || n < 0)
      throw new RangeError(`Invalid byte count: ${n}`);
    if (n > this.remaining()) {
      throw Object.assign(new RangeError(`BufferReader underflow: need ${n} bytes at offset ${this._offset}, but only ${this.remaining()} remaining`), { code: "E_TRUNCATED", offset: this._offset });
    }
  }
};

// vendor/sdk/decoder/dist/smd3/Smd3Parser.js
import os from "node:os";
import { inflateSync } from "node:zlib";

// vendor/sdk/decoder/dist/smd3/Lz4Block.js
function decodeLz4Block(input, expectedSize) {
  boundedInteger(expectedSize, "LZ4 output size", 131072);
  const out = Buffer.alloc(expectedSize);
  let ip = 0, op = 0;
  const length = (initial) => {
    let value = initial;
    if (initial === 15) {
      let part;
      do {
        if (ip >= input.length)
          throw new DecodeError("E_TRUNCATED", "Truncated LZ4 length");
        part = input[ip++];
        value += part;
        if (value > expectedSize)
          throw new DecodeError("E_FORMAT", "LZ4 length exceeds output bounds");
      } while (part === 255);
    }
    return value;
  };
  while (ip < input.length) {
    const token = input[ip++];
    const literalLength = length(token >>> 4);
    if (ip + literalLength > input.length || op + literalLength > expectedSize) {
      throw new DecodeError("E_TRUNCATED", "Invalid LZ4 literal length");
    }
    input.copy(out, op, ip, ip + literalLength);
    ip += literalLength;
    op += literalLength;
    if (ip === input.length) {
      if (op !== expectedSize)
        throw new DecodeError("E_FORMAT", `LZ4 output length ${op}, expected ${expectedSize}`);
      return out;
    }
    if (ip + 2 > input.length || op === expectedSize)
      throw new DecodeError("E_FORMAT", "Trailing or truncated LZ4 match");
    const offset = input.readUInt16LE(ip);
    ip += 2;
    if (offset === 0 || offset > op)
      throw new DecodeError("E_FORMAT", "Invalid LZ4 match offset");
    const matchLength = length(token & 15) + 4;
    if (op + matchLength > expectedSize)
      throw new DecodeError("E_FORMAT", "LZ4 match exceeds output bounds");
    const seed = Math.min(offset, matchLength);
    out.copy(out, op, op - offset, op - offset + seed);
    for (let copied = seed; copied < matchLength; ) {
      const count = Math.min(copied, matchLength - copied);
      out.copy(out, op + copied, op, op + count);
      copied += count;
    }
    op += matchLength;
  }
  throw new DecodeError("E_TRUNCATED", "Missing final LZ4 literal sequence");
}

// vendor/sdk/decoder/dist/smd3/IcoGeometry.js
function normalizeIcoSideNormals(normals) {
  if (!Array.isArray(normals) || normals.length !== 3)
    throw new DecodeError("E_RANGE", "Exactly three side normals are required");
  return normals.map((n) => {
    if (!n || ![n.x, n.y, n.z].every(Number.isFinite))
      throw new DecodeError("E_RANGE", "Side normals must be finite");
    const result = { x: Math.fround(n.x), y: Math.fround(n.y), z: Math.fround(n.z) };
    if (![result.x, result.y, result.z].every(Number.isFinite) || !(result.x || result.y || result.z)) {
      throw new DecodeError("E_RANGE", "Invalid single-precision side normal");
    }
    return Object.freeze(result);
  });
}
function isPointInIcoSide(x, y, z, normals) {
  const f = Math.fround;
  x = f(x);
  y = f(y);
  z = f(z);
  return normals.every((n) => f(f(f(n.x * x) + f(n.y * y)) + f(n.z * z)) > 0);
}

// vendor/sdk/decoder/dist/smd3/Smd3Parser.js
var HEADER_SLOT_COUNT = 4096;
var HEADER_SIZE = 4 + HEADER_SLOT_COUNT * 4;
var SEGMENT_SECTOR = 48 * 1024;
var OFFSET_SHIFT = 1;
var DATA_AVAILABLE = 1;
var DATA_EMPTY = 2;
var DATA_SINGLE = 3;
var DATA_BITMAP = 4;
var DATA_SINGLE_SIDE_EDGE = 5;
var CHUNK_DIM = 32;
var BLOCK_COUNT = CHUNK_DIM ** 3;
var VERSION_4BYTE = 7;
function parseSmd3(data, options = {}) {
  const mode = options.mode ?? "strict";
  if (mode !== "strict" && mode !== "recover")
    throw new DecodeError("E_RANGE", "Invalid parsing mode");
  const maxInput = boundedInteger(options.maxInputBytes ?? 256 * 1024 * 1024, "maxInputBytes");
  const maxBlocks = boundedInteger(options.maxBlocks ?? 16 * 1024 * 1024, "maxBlocks");
  if (data.length > maxInput)
    throw new DecodeError("E_LIMIT", "SMD3 input byte budget exceeded");
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (buf.length < HEADER_SIZE)
    throw new DecodeError("E_TRUNCATED", "Truncated SMD3 region header", { offset: buf.length });
  const normals = options.sideNormals ? normalizeIcoSideNormals(options.sideNormals) : void 0;
  const segments = [];
  const diagnostics = [];
  const sectors = /* @__PURE__ */ new Set();
  let usedSlots = 0;
  let decodedBlocks = 0;
  for (let i = 0; i < HEADER_SLOT_COUNT; i++) {
    const hdrOff = 4 + i * 4;
    const rawOffset = buf.readInt16BE(hdrOff);
    const rawSize = buf.readUInt16BE(hdrOff + 2);
    if (rawOffset === 0 || rawSize === 0)
      continue;
    usedSlots++;
    const absPos = HEADER_SIZE + (rawOffset - OFFSET_SHIFT) * SEGMENT_SECTOR;
    try {
      if (rawOffset < 1 || rawSize < 22 || rawSize > SEGMENT_SECTOR) {
        throw new DecodeError("E_FORMAT", `Invalid SMD3 table entry ${i}`, { offset: hdrOff });
      }
      if (sectors.has(rawOffset))
        throw new DecodeError("E_FORMAT", `Duplicate SMD3 storage sector ${rawOffset}`, { offset: hdrOff });
      sectors.add(rawOffset);
      if (absPos + rawSize > buf.length)
        throw new DecodeError("E_TRUNCATED", `Truncated SMD3 segment ${i}`, { offset: absPos });
      decodedBlocks += BLOCK_COUNT;
      if (decodedBlocks > maxBlocks)
        throw new DecodeError("E_LIMIT", "SMD3 decoded block budget exceeded", { offset: absPos });
      segments.push(parseSegment(buf.subarray(absPos, absPos + rawSize), normals, options.legacyV7ZlibBigEndian === true, options.v2Styles));
    } catch (error) {
      reportDecodeFailure(error, mode, diagnostics, { offset: absPos, path: `segment[${i}]` });
    }
  }
  return { headerVersion: buf[0], segments, usedSlots, complete: diagnostics.length === 0, diagnostics };
}
function parseSegment(b, normals, legacyBE, styles) {
  const compact = parseSegmentWords(b, normals, legacyBE, styles);
  const blocks = Array.from(compact.words, decodeBlockWord);
  return {
    x: compact.x,
    y: compact.y,
    z: compact.z,
    lastChanged: compact.lastChanged,
    version: compact.version,
    blocks,
    blockCount: compact.blockCount
  };
}
function parseSegmentWords(b, normals, legacyBE, styles, nativeWords) {
  const need = (size) => {
    if (!Number.isSafeInteger(size) || size < 0 || size > b.length)
      throw new DecodeError("E_TRUNCATED", "Segment payload exceeds its declared size");
  };
  need(22);
  const version = b[0];
  if (version < 2 || version > VERSION_4BYTE)
    throw new DecodeError("E_UNSUPPORTED", `Unsupported SMD3 segment version ${version}`, { format: "smd3", version, field: "version" });
  const lastChanged = b.readBigInt64BE(1);
  const x = b.readInt32BE(9), y = b.readInt32BE(13), z = b.readInt32BE(17);
  const dataByte = b[21];
  let words;
  let blockCount = 0;
  if (version === 2) {
    if (dataByte !== DATA_AVAILABLE)
      throw new DecodeError("E_UNSUPPORTED", "Only dense v2 SMD3 records are supported");
    need(26);
    if ((x | y | z) & 31)
      throw new DecodeError("E_FORMAT", "Unaligned v2 segment coordinates");
    const size = b.readInt32BE(22);
    if (size <= 0 || size !== b.length - 26)
      throw new DecodeError("E_FORMAT", "Invalid v2 segment length");
    let result;
    try {
      result = inflateSync(b.subarray(26), { info: true, maxOutputLength: BLOCK_COUNT * 3 });
    } catch (cause) {
      throw new DecodeError("E_FORMAT", "Invalid or oversized v2 zlib payload", { cause });
    }
    if (result.engine.bytesWritten !== size || result.buffer.length !== BLOCK_COUNT * 3) {
      throw new DecodeError("E_FORMAT", "Unexpected v2 compressed or inflated byte count");
    }
    words = new Uint32Array(BLOCK_COUNT);
    for (let i = 0; i < BLOCK_COUNT; i++) {
      const raw = result.buffer.readUIntBE(i * 3, 3);
      words[i] = migrateV2(raw, styles);
      blockCount += Number((raw & 2047) !== 0);
    }
  } else if (dataByte === DATA_EMPTY) {
    words = new Uint32Array(BLOCK_COUNT);
  } else if (dataByte === DATA_SINGLE || dataByte === DATA_SINGLE_SIDE_EDGE) {
    words = new Uint32Array(BLOCK_COUNT);
    need(26);
    if (version < 6)
      throw new DecodeError("E_UNSUPPORTED", "Pre-v6 optimized segments require game migration context");
    if (dataByte === DATA_SINGLE_SIDE_EDGE && !normals) {
      throw new DecodeError("E_UNSUPPORTED", "SINGLE_SIDE_EDGE requires sideNormals from data/IcoVectors.bin");
    }
    const word = b.readUInt32BE(22);
    const compact = canonicalWord(word, version);
    const filled = Number((compact & 8191) !== 0);
    if (dataByte === DATA_SINGLE) {
      words.fill(compact);
      blockCount = filled * BLOCK_COUNT;
    } else {
      for (let i = 0; i < BLOCK_COUNT; i++) {
        if (isPointInIcoSide((i & 31) - 16 + x | 0, (i >> 5 & 31) - 16 + y | 0, (i >> 10 & 31) - 16 + z | 0, normals)) {
          words[i] = compact;
          blockCount += filled;
        }
      }
    }
  } else if (dataByte === DATA_BITMAP) {
    words = new Uint32Array(BLOCK_COUNT);
    need(30);
    if (version < 6)
      throw new DecodeError("E_UNSUPPORTED", "Pre-v6 optimized segments require game migration context");
    const shift = b.readInt32BE(22), count = b.readInt32BE(26);
    if (shift < 3 || shift > 5 || count < 1 || count > 16 || count > 2 ** (32 >> shift)) {
      throw new DecodeError("E_FORMAT", "Invalid SMD3 bitmap palette or shift");
    }
    const bits = 32 >> shift;
    const mask = (1 << bits) - 1;
    const start = 30 + count * 4;
    need(start + (BLOCK_COUNT >> shift) * 4);
    const palette = Array.from({ length: count }, (_, i) => canonicalWord(b.readUInt32BE(30 + i * 4), version));
    const cellsPerWord = 1 << shift;
    const occupied = palette.map((word) => Number((word & 8191) !== 0));
    for (let cell = 0; cell < BLOCK_COUNT; cell += cellsPerWord) {
      let packed = b.readUInt32BE(start + (cell >> shift) * 4);
      for (let offset = 0; offset < cellsPerWord; offset++) {
        const index = packed & mask;
        if (index >= count)
          throw new DecodeError("E_FORMAT", `Bitmap palette index ${index} is out of range`);
        words[cell + offset] = palette[index];
        blockCount += occupied[index];
        packed >>>= bits;
      }
    }
  } else if (dataByte === DATA_AVAILABLE) {
    need(26);
    const storedSize = b.readInt32BE(22);
    const width = version < VERSION_4BYTE ? 3 : 4;
    const expected = BLOCK_COUNT * width;
    let inflated;
    if (version === VERSION_4BYTE && !legacyBE) {
      if (storedSize !== 22 && storedSize !== b.length - 26)
        throw new DecodeError("E_FORMAT", "Invalid v7 LZ4 record header");
      inflated = nativeWords ?? decodeLz4Block(b.subarray(26), expected);
    } else {
      if (storedSize <= 0)
        throw new DecodeError("E_FORMAT", "Invalid compressed segment length");
      need(26 + storedSize);
      try {
        inflated = inflateSync(b.subarray(26, 26 + storedSize), { maxOutputLength: expected });
      } catch (cause) {
        throw new DecodeError("E_FORMAT", "Invalid or oversized compressed SMD3 payload", { cause });
      }
      if (inflated.length !== expected)
        throw new DecodeError("E_FORMAT", `Expected ${expected} inflated segment bytes, got ${inflated.length}`);
    }
    if (width === 4 && !legacyBE && os.endianness() === "LE") {
      if (nativeWords) {
        words = new Uint32Array(BLOCK_COUNT);
        inflated.copy(Buffer.from(words.buffer));
      } else
        words = new Uint32Array(inflated.buffer);
      for (let index = 0; index < BLOCK_COUNT; index++)
        blockCount += Number((words[index] & 8191) !== 0);
    } else if (width === 4) {
      words = new Uint32Array(BLOCK_COUNT);
      for (let i = 0; i < BLOCK_COUNT; i++) {
        const word = legacyBE ? inflated.readUInt32BE(i * 4) : inflated.readUInt32LE(i * 4);
        words[i] = word;
        blockCount += Number((word & 8191) !== 0);
      }
    } else {
      words = new Uint32Array(BLOCK_COUNT);
      for (let i = 0, offset = 0; i < BLOCK_COUNT; i++, offset += 3) {
        const serialized = inflated[offset] | inflated[offset + 1] << 8 | inflated[offset + 2] << 16;
        const word = canonicalWord(serialized, version);
        words[i] = word;
        blockCount += Number((word & 8191) !== 0);
      }
    }
  } else {
    throw new DecodeError("E_UNSUPPORTED", `Unknown SMD3 data type ${dataByte}`);
  }
  return { x, y, z, lastChanged, version, words, blockCount };
}
function migrateV2(raw, styles) {
  const type = raw & 2047;
  const hp = Math.min(127, raw >>> 11 & 255);
  const inactive = raw >>> 19 & 1;
  const style = styles?.[type];
  const nibble = raw >>> 20;
  const orientation = style === 2 || style === 4 || style === 5 || style === 6 ? (nibble + inactive * 16) % 24 : nibble;
  return type | hp << 13 | 1 - inactive << 20 | orientation << 21;
}
function canonicalWord(word, version) {
  return version >= VERSION_4BYTE ? word >>> 0 : word & 2047 | (word >>> 11 & 127) << 13 | (word >>> 18 & 1) << 20 | (word >>> 19 & 31) << 21;
}
function decodeBlockWord(word) {
  const block = {
    type: word & 8191,
    hp: word >>> 13 & 127,
    active: (word >>> 20 & 1) !== 0,
    orientation: word >>> 21 & 31
  };
  const extra = word >>> 26;
  if (extra !== 0)
    block.extra = extra;
  return block;
}

// vendor/sdk/decoder/dist/smd3/SmtplParser.js
var BlueprintTemplate = class _BlueprintTemplate {
  version;
  minX;
  minY;
  minZ;
  maxX;
  maxY;
  maxZ;
  pieces;
  connections;
  texts;
  filters;
  production;
  productionLimits;
  fillUpFilters;
  /**
   * Creates a BlueprintTemplate instance.
   *
   * @param input - Input value for the constructor operation.
   */
  constructor(input) {
    this.version = input.version;
    this.minX = input.minX;
    this.minY = input.minY;
    this.minZ = input.minZ;
    this.maxX = input.maxX;
    this.maxY = input.maxY;
    this.maxZ = input.maxZ;
    this.pieces = input.pieces.map(cloneTemplatePiece);
    this.connections = input.connections.map(cloneTemplateConnection);
    this.texts = new Map(input.texts);
    this.filters = cloneTemplateFilters(input.filters ?? []);
    this.production = (input.production ?? []).map((entry) => ({ ...entry }));
    this.productionLimits = (input.productionLimits ?? []).map((entry) => ({ ...entry }));
    this.fillUpFilters = cloneTemplateFilters(input.fillUpFilters ?? []);
  }
  /**
   * Handles the sizeX operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get sizeX() {
    return this.maxX - this.minX + 1;
  }
  /**
   * Handles the sizeY operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get sizeY() {
    return this.maxY - this.minY + 1;
  }
  /**
   * Handles the sizeZ operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get sizeZ() {
    return this.maxZ - this.minZ + 1;
  }
  /**
   * Converts this value to talBlocks.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get totalBlocks() {
    return this.pieces.length;
  }
  /**
   * Handles the pieceCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get pieceCount() {
    return this.pieces.length;
  }
  /**
   * Handles the connectionCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get connectionCount() {
    return this.connections.reduce((sum, c) => sum + c.targets.length, 0);
  }
  /**
   * Handles the textCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get textCount() {
    return this.texts.size;
  }
  /**
   * Handles the filterCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get filterCount() {
    return this.filters.length;
  }
  /**
   * Handles the productionCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get productionCount() {
    return this.production.length;
  }
  /**
   * Handles the productionLimitCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get productionLimitCount() {
    return this.productionLimits.length;
  }
  /**
   * Handles the fillUpFilterCount operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get fillUpFilterCount() {
    return this.fillUpFilters.length;
  }
  /**
   * Reports whether isEmpty is true for the current value.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get isEmpty() {
    return this.pieces.length === 0;
  }
  /**
   * Handles the bounds operation used by StarMade blueprint and segment file parsing.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get bounds() {
    return {
      min: { x: this.minX, y: this.minY, z: this.minZ },
      max: { x: this.maxX, y: this.maxY, z: this.maxZ },
      size: { x: this.sizeX, y: this.sizeY, z: this.sizeZ }
    };
  }
  /**
   * Handles the pieceAt operation used by StarMade blueprint and segment file parsing.
   *
   * @param position - Input value for the pieceAt operation.
   * @returns The computed StarMade-Decoder value.
   */
  pieceAt(position) {
    return this.pieces.find((piece) => sameTemplatePosition(piece, position)) ?? null;
  }
  /**
   * Handles the piecesOfType operation used by StarMade blueprint and segment file parsing.
   *
   * @param type - Input value for the piecesOfType operation.
   * @returns The computed StarMade-Decoder value.
   */
  piecesOfType(type) {
    return this.pieces.filter((piece) => piece.type === type).map(cloneTemplatePiece);
  }
  /**
   * Handles the blockCountOf operation used by StarMade blueprint and segment file parsing.
   *
   * @param type - Input value for the blockCountOf operation.
   * @returns The computed StarMade-Decoder value.
   */
  blockCountOf(type) {
    return this.pieces.reduce((count, piece) => count + (piece.type === type ? 1 : 0), 0);
  }
  /**
   * Converts this value to pBlockTypes.
   *
   * @param limit - Input value for the topBlockTypes operation.
   * @returns The computed StarMade-Decoder value.
   */
  topBlockTypes(limit = 10) {
    const counts = /* @__PURE__ */ new Map();
    for (const piece of this.pieces) {
      counts.set(piece.type, (counts.get(piece.type) ?? 0) + 1);
    }
    return [...counts.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count).slice(0, limit);
  }
  /**
   * Returns Text.
   *
   * @param position - Input value for the getText operation.
   * @returns The computed StarMade-Decoder value.
   */
  getText(position) {
    return this.texts.get(templatePositionInputKey(position)) ?? null;
  }
  /**
   * Handles the filterAt operation used by StarMade blueprint and segment file parsing.
   *
   * @param position - Input value for the filterAt operation.
   * @returns The computed StarMade-Decoder value.
   */
  filterAt(position) {
    const key = templatePositionInputKey(position);
    const filter = this.filters.find((entry) => entry.position === key);
    return filter ? cloneTemplateFilter(filter) : null;
  }
  /**
   * Handles the fillUpFilterAt operation used by StarMade blueprint and segment file parsing.
   *
   * @param position - Input value for the fillUpFilterAt operation.
   * @returns The computed StarMade-Decoder value.
   */
  fillUpFilterAt(position) {
    const key = templatePositionInputKey(position);
    const filter = this.fillUpFilters.find((entry) => entry.position === key);
    return filter ? cloneTemplateFilter(filter) : null;
  }
  /**
   * Handles the productionAt operation used by StarMade blueprint and segment file parsing.
   *
   * @param position - Input value for the productionAt operation.
   * @returns The computed StarMade-Decoder value.
   */
  productionAt(position) {
    const key = templatePositionInputKey(position);
    const entry = this.production.find((item) => item.position === key);
    return entry ? { ...entry } : null;
  }
  /**
   * Handles the productionLimitAt operation used by StarMade blueprint and segment file parsing.
   *
   * @param position - Input value for the productionLimitAt operation.
   * @returns The computed StarMade-Decoder value.
   */
  productionLimitAt(position) {
    const key = templatePositionInputKey(position);
    const entry = this.productionLimits.find((item) => item.position === key);
    return entry ? { ...entry } : null;
  }
  /**
   * Handles the controllersFor operation used by StarMade blueprint and segment file parsing.
   *
   * @param target - Input value for the controllersFor operation.
   * @returns The computed StarMade-Decoder value.
   */
  controllersFor(target) {
    const key = templatePositionInputKey(target);
    const connection = this.connections.find((entry) => entry.from === key);
    return connection ? connection.targets.map(templatePositionFromKey) : [];
  }
  /**
   * Handles the controlledBy operation used by StarMade blueprint and segment file parsing.
   *
   * @param controller - Input value for the controlledBy operation.
   * @returns The computed StarMade-Decoder value.
   */
  controlledBy(controller) {
    const key = templatePositionInputKey(controller);
    return this.connections.filter((connection) => connection.targets.some((target) => target === key)).map((connection) => templatePositionFromKey(connection.from));
  }
  /**
   * Reports whether isConnected is true for the current value.
   *
   * @param controller - Input value for the isConnected operation.
   * @param target - Input value for the isConnected operation.
   * @returns The computed StarMade-Decoder value.
   */
  isConnected(controller, target) {
    const controllerKey = templatePositionInputKey(controller);
    const targetKey = templatePositionInputKey(target);
    return this.connections.some((connection) => connection.from === targetKey && connection.targets.some((value) => value === controllerKey));
  }
  /**
   * Returns a copy updated with Pieces.
   *
   * @param pieces - Input value for the withPieces operation.
   * @returns The computed StarMade-Decoder value.
   */
  withPieces(pieces) {
    return new _BlueprintTemplate({ ...this, pieces });
  }
  /**
   * Returns a copy updated with Piece.
   *
   * @param piece - Input value for the withPiece operation.
   * @returns The computed StarMade-Decoder value.
   */
  withPiece(piece) {
    const pieces = this.pieces.filter((existing) => !sameTemplatePosition(existing, piece));
    pieces.push(cloneTemplatePiece(piece));
    return this.withPieces(pieces);
  }
  /**
   * Handles the removePieceAt operation used by StarMade blueprint and segment file parsing.
   *
   * @param position - Input value for the removePieceAt operation.
   * @returns The computed StarMade-Decoder value.
   */
  removePieceAt(position) {
    return this.withPieces(this.pieces.filter((piece) => !sameTemplatePosition(piece, position)));
  }
  /**
   * Returns a copy updated with Connections.
   *
   * @param connections - Input value for the withConnections operation.
   * @returns The computed StarMade-Decoder value.
   */
  withConnections(connections) {
    return new _BlueprintTemplate({ ...this, connections });
  }
  /**
   * Handles the addConnection operation used by StarMade blueprint and segment file parsing.
   *
   * @param controller - Input value for the addConnection operation.
   * @param target - Input value for the addConnection operation.
   * @returns The computed StarMade-Decoder value.
   */
  addConnection(controller, target) {
    const controllerKey = templatePositionInputKey(controller);
    const targetKey = templatePositionInputKey(target);
    const connections = this.connections.map(cloneTemplateConnection);
    const entry = connections.find((connection) => connection.from === targetKey);
    if (entry) {
      if (!entry.targets.some((value) => value === controllerKey)) {
        entry.targets.push(controllerKey);
      }
    } else {
      connections.push({ from: targetKey, targets: [controllerKey] });
    }
    return this.withConnections(connections);
  }
  /**
   * Handles the removeConnection operation used by StarMade blueprint and segment file parsing.
   *
   * @param controller - Input value for the removeConnection operation.
   * @param target - Input value for the removeConnection operation.
   * @returns The computed StarMade-Decoder value.
   */
  removeConnection(controller, target) {
    const controllerKey = templatePositionInputKey(controller);
    const targetKey = target === void 0 ? null : templatePositionInputKey(target);
    const connections = this.connections.map((connection) => targetKey === null || connection.from === targetKey ? { from: connection.from, targets: connection.targets.filter((value) => value !== controllerKey) } : cloneTemplateConnection(connection)).filter((connection) => connection.targets.length > 0);
    return this.withConnections(connections);
  }
  /**
   * Returns a copy updated with Text.
   *
   * @param position - Input value for the withText operation.
   * @param text - Input value for the withText operation.
   * @returns The computed StarMade-Decoder value.
   */
  withText(position, text) {
    const texts = new Map(this.texts);
    texts.set(templatePositionInputKey(position), text);
    return new _BlueprintTemplate({ ...this, texts });
  }
  /**
   * Returns a copy updated with outText.
   *
   * @param position - Input value for the withoutText operation.
   * @returns The computed StarMade-Decoder value.
   */
  withoutText(position) {
    const texts = new Map(this.texts);
    texts.delete(templatePositionInputKey(position));
    return new _BlueprintTemplate({ ...this, texts });
  }
  /**
   * Returns a copy updated with InventoryFilter.
   *
   * @param position - Input value for the withInventoryFilter operation.
   * @param entries - Input value for the withInventoryFilter operation.
   * @returns The computed StarMade-Decoder value.
   */
  withInventoryFilter(position, entries) {
    return new _BlueprintTemplate({
      ...this,
      filters: upsertTemplateFilter(this.filters, templatePositionInputKey(position), entries)
    });
  }
  /**
   * Returns a copy updated with FillUpFilter.
   *
   * @param position - Input value for the withFillUpFilter operation.
   * @param entries - Input value for the withFillUpFilter operation.
   * @returns The computed StarMade-Decoder value.
   */
  withFillUpFilter(position, entries) {
    return new _BlueprintTemplate({
      ...this,
      fillUpFilters: upsertTemplateFilter(this.fillUpFilters, templatePositionInputKey(position), entries)
    });
  }
  /**
   * Returns a copy updated with Production.
   *
   * @param position - Input value for the withProduction operation.
   * @param type - Input value for the withProduction operation.
   * @returns The computed StarMade-Decoder value.
   */
  withProduction(position, type) {
    const key = templatePositionInputKey(position);
    const production = this.production.filter((entry) => entry.position !== key);
    if (type !== null) {
      production.push({ position: key, type });
    }
    return new _BlueprintTemplate({ ...this, production });
  }
  /**
   * Returns a copy updated with ProductionLimit.
   *
   * @param position - Input value for the withProductionLimit operation.
   * @param limit - Input value for the withProductionLimit operation.
   * @returns The computed StarMade-Decoder value.
   */
  withProductionLimit(position, limit) {
    const key = templatePositionInputKey(position);
    const productionLimits = this.productionLimits.filter((entry) => entry.position !== key);
    if (limit !== null) {
      productionLimits.push({ position: key, limit });
    }
    return new _BlueprintTemplate({ ...this, productionLimits });
  }
};
function parseSmtpl(data) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  const r = BufferReader.from(buf);
  const version = r.readInt8();
  if (version < 1 || version > 6)
    throw new DecodeError("E_UNSUPPORTED", `Unsupported SMTPL version ${version}`);
  const minX = r.readInt32BE(), minY = r.readInt32BE(), minZ = r.readInt32BE();
  const maxX = r.readInt32BE(), maxY = r.readInt32BE(), maxZ = r.readInt32BE();
  const pieces = [];
  const connections = [];
  const texts = /* @__PURE__ */ new Map();
  const filters = [];
  const production = [];
  const productionLimits = [];
  const fillUpFilters = [];
  const piecesSize = r.readCount(version === 6 ? 16 : 15);
  for (let i = 0; i < piecesSize; i++) {
    const x = r.readInt32BE(), y = r.readInt32BE(), z = r.readInt32BE();
    if (version === 6) {
      pieces.push({ x, y, z, ...decodeBlockWord(r.readInt32BE()) });
    } else {
      const a = r.readUInt8(), b = r.readUInt8(), c = r.readUInt8();
      if (version >= 4) {
        const word = a | b << 8 | c << 16;
        pieces.push({
          x,
          y,
          z,
          type: word & 2047,
          hp: word >>> 11 & 127,
          active: (word & 262144) !== 0,
          orientation: word >>> 19
        });
      } else {
        pieces.push(_decode3BytePiece(x, y, z, a, b, c));
      }
    }
  }
  _readConnections(r, connections);
  if (version >= 2)
    _readTexts(r, texts);
  if (version >= 3) {
    filters.push(..._readFilters(r));
    production.push(..._readProdMap(r));
  }
  if (version >= 5) {
    productionLimits.push(..._readProdLimitMap(r));
    fillUpFilters.push(..._readFilters(r));
  }
  return adoptDecodedTemplate({
    version,
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    pieces,
    connections,
    texts,
    filters,
    production,
    productionLimits,
    fillUpFilters
  });
}
function adoptDecodedTemplate(input) {
  return Object.assign(Object.create(BlueprintTemplate.prototype), input);
}
function _decode3BytePiece(x, y, z, b0, b1, b2) {
  const u0 = b0 & 255, u1 = b1 & 255, u2 = b2 & 255;
  const type = u2 + (u1 & 7) * 256;
  const hp = (u1 & 248) >> 3 | (u0 & 7) << 5;
  const active = (u0 & 8) === 0;
  const orientation = u0 >> 4 & 15;
  return { x, y, z, type, hp, active, orientation };
}
function _readConnections(r, out) {
  if (r.isEOF())
    return;
  const size = r.readCount(12);
  for (let i = 0; i < size; i++) {
    const key = r.readInt64BE();
    const lSize = r.readCount(8);
    const targets = [];
    for (let j = 0; j < lSize; j++)
      targets.push(r.readInt64BE());
    out.push({ from: key, targets });
  }
}
function _readTexts(r, out) {
  if (r.isEOF())
    return;
  const size = r.readCount(10);
  for (let i = 0; i < size; i++) {
    const key = r.readInt64BE();
    const text = r.readJavaModifiedUTF();
    out.set(key, text);
  }
}
function _readFilters(r) {
  if (r.isEOF())
    return [];
  const filters = [];
  const size = r.readCount(12);
  for (let i = 0; i < size; i++) {
    const position = r.readInt64BE();
    const lSize = r.readCount(6);
    const entries = [];
    for (let j = 0; j < lSize; j++) {
      entries.push({
        type: r.readInt16BE(),
        count: r.readInt32BE()
      });
    }
    filters.push({ position, entries });
  }
  return filters;
}
function _readProdMap(r) {
  if (r.isEOF())
    return [];
  const entries = [];
  const size = r.readCount(10);
  for (let i = 0; i < size; i++) {
    entries.push({
      position: r.readInt64BE(),
      type: r.readInt16BE()
    });
  }
  return entries;
}
function _readProdLimitMap(r) {
  if (r.isEOF())
    return [];
  const entries = [];
  const size = r.readCount(12);
  for (let i = 0; i < size; i++) {
    entries.push({
      position: r.readInt64BE(),
      limit: r.readInt32BE()
    });
  }
  return entries;
}
function normalizeBlueprintTemplate(file) {
  return file instanceof BlueprintTemplate ? file : new BlueprintTemplate(file);
}
function templatePositionKey(position) {
  return (BigInt(position.z & 65535) << 32n) + (BigInt(position.y & 65535) << 16n) + BigInt(position.x & 65535);
}
function templatePositionFromKey(key) {
  return {
    x: signed16(Number(key & 0xffffn)),
    y: signed16(Number(key >> 16n & 0xffffn)),
    z: signed16(Number(key >> 32n & 0xffffn))
  };
}
function templatePositionInputKey(position) {
  return typeof position === "bigint" ? position : templatePositionKey(position);
}
function signed16(value) {
  return value >= 32768 ? value - 65536 : value;
}
function sameTemplatePosition(left, right) {
  return left.x === right.x && left.y === right.y && left.z === right.z;
}
function cloneTemplatePiece(piece) {
  return { ...piece };
}
function cloneTemplateConnection(connection) {
  return { from: connection.from, targets: [...connection.targets] };
}
function cloneTemplateFilter(filter) {
  return {
    position: filter.position,
    entries: filter.entries.map((entry) => ({ ...entry }))
  };
}
function cloneTemplateFilters(filters) {
  return filters.map(cloneTemplateFilter);
}
function upsertTemplateFilter(filters, position, entries) {
  const next = filters.filter((filter) => filter.position !== position).map(cloneTemplateFilter);
  if (entries.length > 0) {
    next.push({
      position,
      entries: entries.map((entry) => ({ ...entry }))
    });
  }
  return next;
}

// vendor/sdk/decoder/dist/core/BufferWriter.js
var INITIAL_CAPACITY = 4096;
var GROWTH_FACTOR = 1.5;
var BufferWriter = class {
  maxCapacity;
  buf;
  _pos = 0;
  /**
   * Creates a BufferWriter instance.
   *
   * @param initialCapacity - Input value for the constructor operation.
   */
  constructor(initialCapacity = INITIAL_CAPACITY, maxCapacity = 256 * 1024 * 1024) {
    this.maxCapacity = maxCapacity;
    if (!Number.isSafeInteger(initialCapacity) || initialCapacity < 0 || !Number.isSafeInteger(maxCapacity) || maxCapacity < 1 || initialCapacity > maxCapacity) {
      throw new RangeError("Invalid BufferWriter capacity");
    }
    this.buf = Buffer.allocUnsafe(initialCapacity);
  }
  /**
   * Handles the position operation used by core binary tag parsing and serialization.
   *
   * @returns The computed StarMade-Decoder value.
   */
  get position() {
    return this._pos;
  }
  // ── Primitives ────────────────────────────────────────────────────────────
  /**
   * Writes Int8 to the StarMade binary representation.
   *
   * @param v - Input value for the writeInt8 operation.
   */
  writeInt8(v) {
    if (!Number.isInteger(v) || v < -128 || v > 127)
      throw new RangeError("writeInt8 requires an integer in [-128, 127]");
    if (this._pos === this.buf.length)
      this._ensure(1);
    this.buf[this._pos++] = v;
  }
  /**
   * Writes UInt8 to the StarMade binary representation.
   *
   * @param v - Input value for the writeUInt8 operation.
   */
  writeUInt8(v) {
    if (!Number.isInteger(v) || v < 0 || v > 255)
      throw new RangeError("writeUInt8 requires an integer in [0, 255]");
    this._ensure(1);
    this.buf.writeUInt8(v, this._pos);
    this._pos++;
  }
  /**
   * Writes Int16BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeInt16BE operation.
   */
  writeInt16BE(v) {
    if (!Number.isInteger(v) || v < -32768 || v > 32767)
      throw new RangeError("writeInt16BE requires an integer in [-32768, 32767]");
    this._ensure(2);
    this.buf.writeInt16BE(v, this._pos);
    this._pos += 2;
  }
  /**
   * Writes UInt16BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeUInt16BE operation.
   */
  writeUInt16BE(v) {
    if (!Number.isInteger(v) || v < 0 || v > 65535)
      throw new RangeError("writeUInt16BE requires an integer in [0, 65535]");
    this._ensure(2);
    this.buf.writeUInt16BE(v, this._pos);
    this._pos += 2;
  }
  /**
   * Writes Int32BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeInt32BE operation.
   */
  writeInt32BE(v) {
    if (!Number.isInteger(v) || v < -2147483648 || v > 2147483647)
      throw new RangeError("writeInt32BE requires an integer in [-2147483648, 2147483647]");
    const offset = this._pos;
    if (offset + 4 > this.buf.length)
      this._ensure(4);
    this.buf[offset] = v >>> 24;
    this.buf[offset + 1] = v >>> 16;
    this.buf[offset + 2] = v >>> 8;
    this.buf[offset + 3] = v;
    this._pos = offset + 4;
  }
  /**
   * Writes UInt32BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeUInt32BE operation.
   */
  writeUInt32BE(v) {
    if (!Number.isInteger(v) || v < 0 || v > 4294967295)
      throw new RangeError("writeUInt32BE requires an integer in [0, 4294967295]");
    this._ensure(4);
    this.buf.writeUInt32BE(v, this._pos);
    this._pos += 4;
  }
  /**
   * Writes Int64BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeInt64BE operation.
   */
  writeInt64BE(v) {
    this._ensure(8);
    this.buf.writeBigInt64BE(v, this._pos);
    this._pos += 8;
  }
  /**
   * Writes Float32BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeFloat32BE operation.
   */
  writeFloat32BE(v) {
    this._ensure(4);
    this.buf.writeFloatBE(v, this._pos);
    this._pos += 4;
  }
  /**
   * Writes Float64BE to the StarMade binary representation.
   *
   * @param v - Input value for the writeFloat64BE operation.
   */
  writeFloat64BE(v) {
    this._ensure(8);
    this.buf.writeDoubleBE(v, this._pos);
    this._pos += 8;
  }
  /**
   * Writes Bytes to the StarMade binary representation.
   *
   * @param data - Input value for the writeBytes operation.
   */
  writeBytes(data) {
    this._ensure(data.length);
    this.buf.set(data, this._pos);
    this._pos += data.length;
  }
  /**
   * Writes Java Modified UTF-8 for save files and network messages.
   * @param s - UTF-16 string to encode, including unpaired surrogates.
   * @throws {RangeError} If the encoded string exceeds 65,535 bytes.
   */
  writeJavaUTF(s) {
    this.writeJavaModifiedUTF(s);
  }
  /**
   * DataOutputStream.writeUTF() — Java Modified UTF-8 variant used by the
   * StarMade save files and network protocol.
   *
   * Differences from standard UTF-8:
   *   • NUL (U+0000) → 2 bytes: C0 80.
   *   • U+0001..U+007F → 1 byte (standard ASCII).
   *   • U+0080..U+07FF → 2 bytes (standard).
   *   • U+0800..U+FFFF → 3 bytes (standard, includes surrogates).
   *   • Supplementary chars (U+10000+): each surrogate half encoded
   *     independently as a 3-byte sequence — identical to Java behaviour.
   *
   * Wire shape: uint16 encoded-byte-count, then that many bytes.
   */
  writeJavaModifiedUTF(s) {
    if (typeof s !== "string")
      throw new TypeError("Expected a string");
    if (s.length >= 64 && s.length <= 65535 && !/[^\x01-\x7f]/u.test(s)) {
      this._ensure(s.length + 2);
      this.writeUInt16BE(s.length);
      this._pos += this.buf.write(s, this._pos, s.length, "latin1");
      return;
    }
    let length = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      length += c >= 1 && c <= 127 ? 1 : c <= 2047 ? 2 : 3;
      if (length > 65535)
        throw new RangeError(`String too long for Java Modified UTF-8: ${length} bytes`);
    }
    this._ensure(length + 2);
    this.writeUInt16BE(length);
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c >= 1 && c <= 127) {
        this.buf[this._pos++] = c;
      } else if (c <= 2047) {
        this.buf[this._pos++] = 192 | c >> 6;
        this.buf[this._pos++] = 128 | c & 63;
      } else {
        this.buf[this._pos++] = 224 | c >> 12;
        this.buf[this._pos++] = 128 | c >> 6 & 63;
        this.buf[this._pos++] = 128 | c & 63;
      }
    }
  }
  /** Returns the written buffer as a trimmed copy. */
  toBuffer() {
    return Buffer.from(this.buf.subarray(0, this._pos));
  }
  // ── Internal ──────────────────────────────────────────────────────────────
  /**
   * Handles the ensure operation used by core binary tag parsing and serialization.
   *
   * @param n - Input value for the _ensure operation.
   */
  _ensure(n) {
    if (!Number.isSafeInteger(n) || n < 0)
      throw new RangeError(`Invalid byte length: ${n}`);
    const needed = this._pos + n;
    if (needed > this.maxCapacity)
      throw new RangeError(`BufferWriter limit exceeded: ${needed} bytes`);
    if (needed <= this.buf.length)
      return;
    let newCap = Math.max(1, this.buf.length);
    while (newCap < needed)
      newCap = Math.min(this.maxCapacity, Math.ceil(newCap * GROWTH_FACTOR));
    const newBuf = Buffer.allocUnsafe(newCap);
    this.buf.copy(newBuf, 0, 0, this._pos);
    this.buf = newBuf;
  }
};

// vendor/sdk/decoder/dist/smd3/Smd3Writer.js
function encodeBlockWord(block) {
  if (!block || typeof block.active !== "boolean")
    throw new DecodeError("E_RANGE", "A block requires a boolean active field");
  boundedInteger(block.type, "block.type", 8191);
  boundedInteger(block.hp, "block.hp", 127);
  boundedInteger(block.orientation, "block.orientation", 31);
  boundedInteger(block.extra ?? 0, "block.extra", 63);
  return (block.type | block.hp << 13 | (block.active ? 1 : 0) << 20 | block.orientation << 21 | (block.extra ?? 0) << 26) >>> 0;
}

// vendor/sdk/decoder/dist/smd3/SmtplWriter.js
function writeSmtpl(fileInput) {
  const file = normalizeBlueprintTemplate(fileInput);
  const version = boundedInteger(file.version, "SMTPL version", 6);
  if (version === 0)
    throw new DecodeError("E_UNSUPPORTED", "Unsupported SMTPL version 0");
  if (version < 2 && file.texts.size > 0)
    throw new DecodeError("E_UNSUPPORTED", "Texts require SMTPL version 2 or later");
  if (version < 3 && (file.filters.length > 0 || file.production.length > 0)) {
    throw new DecodeError("E_UNSUPPORTED", "Inventory filters and production require SMTPL version 3 or later");
  }
  if (version < 5 && (file.productionLimits.length > 0 || file.fillUpFilters.length > 0)) {
    throw new DecodeError("E_UNSUPPORTED", "Production limits and fill-up filters require SMTPL version 5 or later");
  }
  const w = new BufferWriter();
  w.writeInt8(version);
  w.writeInt32BE(file.minX);
  w.writeInt32BE(file.minY);
  w.writeInt32BE(file.minZ);
  w.writeInt32BE(file.maxX);
  w.writeInt32BE(file.maxY);
  w.writeInt32BE(file.maxZ);
  w.writeInt32BE(file.pieces.length);
  for (const p of file.pieces) {
    w.writeInt32BE(p.x);
    w.writeInt32BE(p.y);
    w.writeInt32BE(p.z);
    if (version === 6) {
      w.writeUInt32BE(encodeBlockWord(p));
    } else {
      boundedInteger(p.type, "piece.type", 2047);
      boundedInteger(p.hp, "piece.hp", version <= 3 ? 255 : 127);
      boundedInteger(p.orientation, "piece.orientation", version <= 3 ? 15 : 31);
      boundedInteger(p.extra ?? 0, "piece.extra", 0);
      if (typeof p.active !== "boolean")
        throw new DecodeError("E_RANGE", "piece.active must be boolean");
      if (version <= 3) {
        w.writeUInt8(p.orientation << 4 | (p.active ? 0 : 8) | p.hp >>> 5);
        w.writeUInt8((p.hp & 31) << 3 | p.type >>> 8);
        w.writeUInt8(p.type & 255);
      } else {
        const word = p.type | p.hp << 11 | (p.active ? 1 : 0) << 18 | p.orientation << 19;
        w.writeUInt8(word & 255);
        w.writeUInt8(word >>> 8 & 255);
        w.writeUInt8(word >>> 16);
      }
    }
  }
  w.writeInt32BE(file.connections.length);
  for (const c of file.connections) {
    w.writeInt64BE(c.from);
    w.writeInt32BE(c.targets.length);
    for (const t of c.targets)
      w.writeInt64BE(t);
  }
  if (version >= 2) {
    w.writeInt32BE(file.texts.size);
    for (const [key, text] of file.texts) {
      w.writeInt64BE(key);
      w.writeJavaModifiedUTF(text);
    }
  }
  if (version >= 3) {
    writeFilters(w, file.filters);
    w.writeInt32BE(file.production.length);
    for (const entry of file.production) {
      w.writeInt64BE(entry.position);
      w.writeInt16BE(entry.type);
    }
  }
  if (version >= 5) {
    w.writeInt32BE(file.productionLimits.length);
    for (const entry of file.productionLimits) {
      w.writeInt64BE(entry.position);
      w.writeInt32BE(entry.limit);
    }
    writeFilters(w, file.fillUpFilters);
  }
  return w.toBuffer();
}
function writeFilters(w, filters) {
  w.writeInt32BE(filters.length);
  for (const filter of filters) {
    w.writeInt64BE(filter.position);
    w.writeInt32BE(filter.entries.length);
    for (const entry of filter.entries) {
      w.writeInt16BE(entry.type);
      w.writeInt32BE(entry.count);
    }
  }
}

// vendor/sdk/decoder/dist/smd3/BlueprintZip.js
import { crc32 as crc322, deflateRawSync, inflateRawSync as inflateRawSync2 } from "node:zlib";

// vendor/sdk/decoder/dist/smd3/BlueprintReadContext.js
import { crc32, inflateRawSync } from "node:zlib";
var BlueprintReadContext = class {
  options;
  mode;
  diagnostics = [];
  maxInputBytes;
  maxEntryBytes;
  maxTotalBytes;
  maxEntries;
  maxEntities;
  maxDepth;
  maxBlocks;
  /** Nested GZIP Tags share the same byte allowance as archive/folder entries. */
  tagOptions;
  byteBudget;
  blocks = 0;
  entities = 0;
  files = 0;
  /**
   * Creates validated budgets with conservative configurable defaults.
   * @param options - Operation-local budgets and strict/recovery policy.
   * @throws {DecodeError} For invalid options.
   */
  constructor(options = {}) {
    this.options = options;
    this.mode = options.mode ?? "strict";
    if (this.mode !== "strict" && this.mode !== "recover")
      throw new DecodeError("E_RANGE", "Invalid blueprint parsing mode");
    this.maxInputBytes = boundedInteger(options.maxInputBytes ?? 256 * 1024 * 1024, "maxInputBytes");
    this.maxEntryBytes = boundedInteger(options.maxEntryBytes ?? 128 * 1024 * 1024, "maxEntryBytes");
    this.maxTotalBytes = boundedInteger(options.maxTotalBytes ?? 512 * 1024 * 1024, "maxTotalBytes");
    this.maxEntries = boundedInteger(options.maxEntries ?? 1e4, "maxEntries");
    this.maxEntities = boundedInteger(options.maxEntities ?? 1024, "maxEntities");
    this.maxDepth = boundedInteger(options.maxDepth ?? 64, "maxDepth", 256);
    this.maxBlocks = boundedInteger(options.maxBlocks ?? 16 * 1024 * 1024, "maxBlocks");
    this.byteBudget = { remainingBytes: this.maxTotalBytes };
    this.tagOptions = {
      factories: options.tagFactories,
      maxInflatedBytes: this.maxEntryBytes,
      sharedInflationBudget: this.byteBudget,
      sharedNodeBudget: { remainingNodes: boundedInteger(options.maxTagNodes ?? 1e6, "maxTagNodes") }
    };
  }
  /**
   * Accounts for an entity before descending into its children.
   * @param depth - Root depth is zero.
   * @throws {DecodeError} If an entity or depth limit is exceeded.
   */
  enterEntity(depth) {
    if (depth > this.maxDepth || ++this.entities > this.maxEntities)
      throw new DecodeError("E_LIMIT", "Blueprint entity/depth budget exceeded");
  }
  /**
   * Charges bytes before allocation or decompression.
   * @param size - Declared or filesystem byte length.
   * @throws {DecodeError} If an entry or aggregate byte budget is exceeded.
   */
  chargeBytes(size) {
    boundedInteger(size, "entry byte length");
    if (size > this.maxEntryBytes || size > this.byteBudget.remainingBytes)
      throw new DecodeError("E_LIMIT", "Blueprint byte budget exceeded");
    this.byteBudget.remainingBytes -= size;
  }
  /**
   * Runs one record operation, reporting every recovery omission.
   * @param path - Relative source path.
   * @param operation - Read/parse operation.
   * @param fallback - Value returned only in recovery mode after a failure.
   * @returns The decoded value, or explicit recovery fallback.
   * @throws {DecodeError} In strict mode or on any budget exhaustion.
   */
  attempt(path, operation, fallback) {
    try {
      return operation();
    } catch (error) {
      reportDecodeFailure(error, this.mode, this.diagnostics, { path });
      return fallback;
    }
  }
  /**
   * Checks the ZIP central directory before AdmZip allocates entry objects.
   * @param bytes - Complete archive bytes.
   * @throws {DecodeError} For invalid directories, unsupported ZIP64/multi-disk archives or entry-budget exhaustion.
   */
  preflightArchive(bytes) {
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (bytes.readUInt32LE(i) === 101010256 && i + 22 + bytes.readUInt16LE(i + 20) === bytes.length) {
        end = i;
        break;
      }
    }
    if (end < 0)
      throw new DecodeError("E_FORMAT", "Missing ZIP end-of-directory record");
    const count = bytes.readUInt16LE(end + 10);
    const size = bytes.readUInt32LE(end + 12), start = bytes.readUInt32LE(end + 16);
    if (count === 65535 || size === 4294967295 || start === 4294967295 || bytes.readUInt16LE(end + 4) !== 0 || bytes.readUInt16LE(end + 6) !== 0 || bytes.readUInt16LE(end + 8) !== count) {
      throw new DecodeError("E_UNSUPPORTED", "ZIP64 and multi-disk blueprints are not supported");
    }
    if (count > this.maxEntries)
      throw new DecodeError("E_LIMIT", "ZIP entry count budget exceeded");
    if (start + size > end)
      throw new DecodeError("E_TRUNCATED", "Invalid ZIP directory bounds");
    let offset = start;
    for (let i = 0; i < count; i++) {
      if (offset + 46 > start + size || bytes.readUInt32LE(offset) !== 33639248)
        throw new DecodeError("E_FORMAT", "Invalid ZIP directory entry");
      offset += 46 + bytes.readUInt16LE(offset + 28) + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32);
      if (offset > start + size)
        throw new DecodeError("E_TRUNCATED", "Truncated ZIP directory entry");
    }
    if (offset !== start + size)
      throw new DecodeError("E_FORMAT", "ZIP directory entry count mismatch");
  }
  /**
   * Charges one filesystem input file before opening it.
   * @throws {DecodeError} If the per-operation file count is exceeded.
   */
  chargeFile() {
    if (++this.files > this.maxEntries)
      throw new DecodeError("E_LIMIT", "Blueprint file count budget exceeded");
  }
  /**
   * Validates a ZIP inventory before any entry is decompressed.
   * @param entries - Complete central directory entries.
   * @throws {DecodeError} For duplicate, unsafe or oversized paths/entries.
   */
  validateEntries(entries) {
    if (entries.length > this.maxEntries)
      throw new DecodeError("E_LIMIT", "ZIP entry count budget exceeded");
    const names = /* @__PURE__ */ new Set();
    let total = 0;
    for (const entry of entries) {
      const name = entry.entryName;
      const parts = name.replace(/\/$/, "").split("/");
      if (!name || name.length > 4096 || /[\\\0:]/.test(name) || parts.some((p) => p === "" || p === "." || p === "..")) {
        throw new DecodeError("E_FORMAT", "Unsafe or ambiguous ZIP entry path", { path: name });
      }
      if (names.has(name))
        throw new DecodeError("E_FORMAT", "Duplicate ZIP entry name", { path: name });
      names.add(name);
      const size = boundedInteger(entry.header.size, "ZIP entry size");
      total += size;
      if (size > this.maxEntryBytes || total > this.maxTotalBytes)
        throw new DecodeError("E_LIMIT", "ZIP declared byte budget exceeded", { path: name });
    }
  }
  /**
   * Inflates an entry with a hard output bound and verifies its checksum.
   * @param entry - An unmodified ZIP entry validated by validateEntries.
   * @returns Exact entry contents.
   * @throws {DecodeError} For unsupported compression, invalid CRC/length, or a budget limit.
   */
  readZipEntry(entry) {
    const header = entry.header;
    this.chargeBytes(header.size);
    if ((header.flags & 1) !== 0)
      throw new DecodeError("E_UNSUPPORTED", "Encrypted ZIP entries are not supported");
    const compressed = entry.getCompressedData();
    if (compressed.length !== header.compressedSize)
      throw new DecodeError("E_TRUNCATED", "Truncated ZIP compressed data");
    let data;
    if (header.method === 0) {
      if (compressed.length !== header.size)
        throw new DecodeError("E_FORMAT", "Invalid stored ZIP entry size");
      data = Buffer.from(compressed);
    } else if (header.method === 8) {
      try {
        data = inflateRawSync(compressed, { maxOutputLength: Math.max(1, header.size) });
      } catch (cause) {
        throw new DecodeError("E_FORMAT", "Invalid or oversized ZIP payload", { cause });
      }
    } else
      throw new DecodeError("E_UNSUPPORTED", `ZIP method ${header.method} is not supported`);
    if (data.length !== header.size || crc32(data) !== header.crc >>> 0)
      throw new DecodeError("E_FORMAT", "ZIP entry size or CRC32 mismatch");
    return data;
  }
  /**
   * Decodes a region while sharing the archive-wide block budget.
   * @param data - Region bytes.
   * @param path - Relative entry path for diagnostics.
   * @returns The region, including completeness flags in recovery mode.
   * @throws {DecodeError} For strict failures or block-budget exhaustion.
   */
  readSegments(data, path) {
    const file = parseSmd3(data, { ...this.options.segmentOptions, mode: this.mode, maxBlocks: this.maxBlocks - this.blocks });
    this.blocks += file.usedSlots * BLOCK_COUNT;
    if (this.blocks > this.maxBlocks)
      throw new DecodeError("E_LIMIT", "Blueprint block budget exceeded");
    for (const d of file.diagnostics)
      this.diagnostics.push({ ...d, path: `${path}:${d.path}` });
    return file;
  }
};

// vendor/sdk/decoder/dist/smd3/BlueprintZip.js
function endOffset(bytes) {
  let offset = bytes.length - 22;
  while (bytes.readUInt32LE(offset) !== 101010256 || offset + 22 + bytes.readUInt16LE(offset + 20) !== bytes.length)
    offset--;
  return offset;
}
function validatePaths(names) {
  const entries = /* @__PURE__ */ new Set(), files = /* @__PURE__ */ new Set(), parents = /* @__PURE__ */ new Set();
  for (const name of names) {
    const directory = name.endsWith("/"), clean = directory ? name.slice(0, -1) : name;
    const parts = clean.split("/");
    if (!name || name.length > 4096 || /[\\\0:]/.test(name) || parts.some((part) => part === "" || part === "." || part === "..") || Buffer.from(name).toString("utf8") !== name)
      throw new DecodeError("E_FORMAT", "Unsafe ZIP resource path", { path: name });
    if (entries.has(name))
      throw new DecodeError("E_FORMAT", "Duplicate ZIP resource path", { path: name });
    entries.add(name);
    if (directory)
      parents.add(clean);
    else
      files.add(clean);
    for (let i = 1; i < parts.length; i++)
      parents.add(parts.slice(0, i).join("/"));
  }
  for (const file of files) {
    if (parents.has(file))
      throw new DecodeError("E_FORMAT", "ZIP file conflicts with a directory or parent path", { path: file });
  }
}
function validateExtra(extra, name) {
  let offset = 0;
  while (offset < extra.length) {
    if (offset + 4 > extra.length)
      throw new DecodeError("E_FORMAT", "Truncated ZIP extra field", { path: name });
    const kind = extra.readUInt16LE(offset), size = extra.readUInt16LE(offset + 2);
    if (kind === 1)
      throw new DecodeError("E_UNSUPPORTED", "ZIP64 resource extras are not supported", { path: name });
    offset += 4 + size;
    if (offset > extra.length)
      throw new DecodeError("E_FORMAT", "Truncated ZIP extra payload", { path: name });
  }
}
function snapshotEntries(entries, options, originals) {
  const context = new BlueprintReadContext(options), result = /* @__PURE__ */ new Map();
  validatePaths(entries.keys());
  for (const [name, value] of entries) {
    context.chargeFile();
    if (name.endsWith("/") !== (value === null) || value !== null && !Buffer.isBuffer(value)) {
      throw new DecodeError("E_FORMAT", "ZIP directories require null and files require Buffer values", { path: name });
    }
    context.chargeBytes(value === null ? 0 : value.length);
    const original = originals.get(name)?.value;
    result.set(name, value === null ? null : original?.equals(value) ? original : Buffer.from(value));
  }
  return result;
}
function encodeRecord(record, value, maximum) {
  const bytes = value === null ? Buffer.alloc(0) : value;
  let compressed;
  try {
    compressed = record.method === 0 ? bytes : deflateRawSync(bytes, { level: 6, maxOutputLength: Math.max(1, maximum) });
  } catch (cause) {
    throw new DecodeError("E_LIMIT", "ZIP compression exceeds output budget", { path: record.name, cause });
  }
  const checksum = crc322(bytes), central = Buffer.from(record.central), header = Buffer.from(record.local.subarray(0, record.headerLength));
  central.writeUInt32LE(checksum, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(bytes.length, 24);
  const descriptor = Buffer.alloc(record.descriptorLength);
  if (descriptor.length !== 0) {
    header.writeUInt32LE(0, 14);
    header.writeUInt32LE(0, 18);
    header.writeUInt32LE(0, 22);
    if (descriptor.length === 16)
      descriptor.writeUInt32LE(134695760, 0);
    const start = descriptor.length - 12;
    descriptor.writeUInt32LE(checksum, start);
    descriptor.writeUInt32LE(compressed.length, start + 4);
    descriptor.writeUInt32LE(bytes.length, start + 8);
  } else {
    header.writeUInt32LE(checksum, 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(bytes.length, 22);
  }
  return { ...record, value, central, local: Buffer.concat([header, compressed, descriptor]) };
}
function newRecord(name) {
  const encodedName = Buffer.from(name), directory = name.endsWith("/"), method = directory ? 0 : 8;
  const local = Buffer.alloc(30 + encodedName.length), central = Buffer.alloc(46 + encodedName.length);
  local.writeUInt32LE(67324752, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(2048, 6);
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(33, 12);
  local.writeUInt16LE(encodedName.length, 26);
  encodedName.copy(local, 30);
  central.writeUInt32LE(33639248, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(2048, 8);
  central.writeUInt16LE(method, 10);
  central.writeUInt16LE(33, 14);
  central.writeUInt16LE(encodedName.length, 28);
  central.writeUInt32LE(directory ? 16 : 0, 38);
  encodedName.copy(central, 46);
  return { name, value: null, central, local, offset: 0, end: 0, headerLength: local.length, descriptorLength: 0, method };
}
var BlueprintZip = class {
  original;
  options;
  records = [];
  directoryOffset;
  directoryEnd;
  end;
  /**
   * Validates every entry, including unknown resources, before retaining a snapshot.
   * @param data - Complete ZIP32 archive with stored or deflated entries.
   * @param options - Aggregate input, entry-count and decoded-byte limits.
   * @throws {DecodeError} For malformed, unsupported, overlapping or oversized data.
   */
  constructor(data, options = {}) {
    this.options = { ...options };
    const context = new BlueprintReadContext(this.options);
    if (data.length > context.maxInputBytes)
      throw new DecodeError("E_LIMIT", "Blueprint ZIP input budget exceeded");
    this.original = Buffer.from(data);
    context.preflightArchive(this.original);
    this.end = endOffset(this.original);
    this.directoryOffset = this.original.readUInt32LE(this.end + 16);
    this.directoryEnd = this.directoryOffset + this.original.readUInt32LE(this.end + 12);
    let offset = this.directoryOffset;
    while (offset < this.directoryEnd) {
      const length = 46 + this.original.readUInt16LE(offset + 28) + this.original.readUInt16LE(offset + 30) + this.original.readUInt16LE(offset + 32);
      this.records.push(this.readRecord(this.original.subarray(offset, offset + length), context));
      offset += length;
    }
    validatePaths(this.records.map((record) => record.name));
    const physical = [...this.records].sort((left, right) => left.offset - right.offset);
    let previousEnd = 0;
    for (const record of physical) {
      if (record.offset < previousEnd)
        throw new DecodeError("E_FORMAT", "Overlapping ZIP local records", { path: record.name });
      previousEnd = record.end;
    }
  }
  /**
   * Returns detached snapshots of every file and explicit directory entry.
   * @returns Resource map in the original central-directory order.
   */
  getEntries() {
    return new Map(this.records.map((record) => [record.name, record.value === null ? null : Buffer.from(record.value)]));
  }
  /**
   * Serializes edits while retaining untouched compressed records and ZIP metadata.
   * @param entries - Complete desired resource inventory; omissions remove entries.
   * @param maxOutputBytes - Output limit, defaulting to the archive input limit.
   * @returns Detached ZIP bytes; unchanged inventories reproduce the original exactly.
   * @throws {DecodeError} For invalid edits, output limits or opaque directory trailers.
   */
  toBuffer(entries, maxOutputBytes) {
    const maximum = boundedInteger(maxOutputBytes ?? this.options.maxInputBytes ?? 256 * 1024 * 1024, "maxOutputBytes", 4294967294);
    const originals = new Map(this.records.map((record) => [record.name, record]));
    const values = snapshotEntries(entries, this.options, originals);
    if (values.size >= 65535)
      throw new DecodeError("E_UNSUPPORTED", "ZIP64 entry counts are not supported");
    const unchanged = (record) => record.value === values.get(record.name);
    if (values.size === this.records.length && this.records.every(unchanged)) {
      if (this.original.length > maximum)
        throw new DecodeError("E_LIMIT", "Blueprint ZIP output budget exceeded");
      return Buffer.from(this.original);
    }
    if (this.directoryEnd !== this.end)
      throw new DecodeError("E_UNSUPPORTED", "Cannot edit an opaque ZIP central-directory trailer");
    const chunks = [], outputRecords = /* @__PURE__ */ new Map();
    let length = 0;
    const append = (bytes) => {
      if (length + bytes.length > maximum)
        throw new DecodeError("E_LIMIT", "Blueprint ZIP output budget exceeded");
      chunks.push(bytes);
      length += bytes.length;
    };
    const appendRecord = (record) => {
      const offset = length;
      append(record.local);
      const central = Buffer.from(record.central);
      central.writeUInt32LE(offset, 42);
      outputRecords.set(record.name, { ...record, central });
    };
    let cursor = 0;
    for (const record of [...this.records].sort((left, right) => left.offset - right.offset)) {
      append(this.original.subarray(cursor, record.offset));
      if (values.has(record.name))
        appendRecord(unchanged(record) ? record : encodeRecord(record, values.get(record.name), maximum - length));
      cursor = record.end;
    }
    append(this.original.subarray(cursor, this.directoryOffset));
    for (const name of [...values.keys()].filter((name2) => !originals.has(name2)).sort()) {
      appendRecord(encodeRecord(newRecord(name), values.get(name), maximum - length));
    }
    const directoryOffset = length;
    for (const record of this.records) {
      const updated = outputRecords.get(record.name);
      if (updated) {
        append(updated.central);
        outputRecords.delete(record.name);
      }
    }
    for (const record of outputRecords.values())
      append(record.central);
    const end = Buffer.from(this.original.subarray(this.end));
    end.writeUInt16LE(values.size, 8);
    end.writeUInt16LE(values.size, 10);
    end.writeUInt32LE(length - directoryOffset, 12);
    end.writeUInt32LE(directoryOffset, 16);
    append(end);
    return Buffer.concat(chunks, length);
  }
  /**
   * Checks central/local agreement, descriptor boundaries, decompressed size and CRC.
   * @param central - Exactly one central directory record.
   * @param context - Shared limits charged before decompression.
   * @returns Validated local record and detached decoded payload.
   */
  readRecord(central, context) {
    const rawName = central.subarray(46, 46 + central.readUInt16LE(28)), name = rawName.toString("utf8");
    if (!Buffer.from(name).equals(rawName))
      throw new DecodeError("E_UNSUPPORTED", "Non-UTF-8 ZIP names are not supported");
    const flags = central.readUInt16LE(8), method = central.readUInt16LE(10), checksum = central.readUInt32LE(16);
    const compressedSize = central.readUInt32LE(20), size = central.readUInt32LE(24), offset = central.readUInt32LE(42);
    if ((flags & ~2062) !== 0 || method !== 0 && method !== 8 || central.readUInt16LE(34) !== 0 || compressedSize === 4294967295 || size === 4294967295 || offset === 4294967295) {
      throw new DecodeError("E_UNSUPPORTED", "Unsupported ZIP encryption, compression, disk or ZIP64 entry", { path: name });
    }
    validateExtra(central.subarray(46 + rawName.length, 46 + rawName.length + central.readUInt16LE(30)), name);
    context.chargeFile();
    context.chargeBytes(size);
    if (offset + 30 > this.directoryOffset || this.original.readUInt32LE(offset) !== 67324752) {
      throw new DecodeError("E_TRUNCATED", "Invalid ZIP local header bounds or signature", { path: name, offset });
    }
    const local = this.original.subarray(offset), headerLength = 30 + local.readUInt16LE(26) + local.readUInt16LE(28);
    let end = offset + headerLength + compressedSize;
    if (end > this.directoryOffset)
      throw new DecodeError("E_TRUNCATED", "ZIP payload overlaps the central directory", { path: name, offset });
    if (!local.subarray(30, 30 + local.readUInt16LE(26)).equals(rawName) || !local.subarray(4, 14).equals(central.subarray(6, 16))) {
      throw new DecodeError("E_FORMAT", "ZIP local and central headers disagree", { path: name, offset });
    }
    validateExtra(local.subarray(30 + rawName.length, headerLength), name);
    const descriptorFlag = (flags & 8) !== 0;
    for (const [field, expected] of [[14, checksum], [18, compressedSize], [22, size]]) {
      const actual = local.readUInt32LE(field);
      if (actual !== expected && (!descriptorFlag || actual !== 0))
        throw new DecodeError("E_FORMAT", "ZIP local sizes or CRC disagree", { path: name, offset });
    }
    let descriptorLength = 0;
    if (descriptorFlag) {
      const signed = end + 16 <= this.directoryOffset && this.original.readUInt32LE(end) === 134695760 && this.original.readUInt32LE(end + 4) === checksum && this.original.readUInt32LE(end + 8) === compressedSize && this.original.readUInt32LE(end + 12) === size;
      descriptorLength = signed ? 16 : 12;
      const start = end + descriptorLength - 12;
      if (end + descriptorLength > this.directoryOffset || this.original.readUInt32LE(start) !== checksum || this.original.readUInt32LE(start + 4) !== compressedSize || this.original.readUInt32LE(start + 8) !== size) {
        throw new DecodeError("E_FORMAT", "Invalid ZIP data descriptor", { path: name, offset: end });
      }
      end += descriptorLength;
    }
    const compressed = this.original.subarray(offset + headerLength, offset + headerLength + compressedSize);
    let value;
    try {
      value = method === 0 ? compressed : inflateRawSync2(compressed, { maxOutputLength: Math.max(1, size) });
    } catch (cause) {
      throw new DecodeError("E_FORMAT", "Invalid or oversized ZIP payload", { path: name, cause });
    }
    if (value.length !== size || crc322(value) !== checksum || name.endsWith("/") && value.length !== 0) {
      throw new DecodeError("E_FORMAT", "ZIP size, CRC or directory payload mismatch", { path: name });
    }
    return { name, value: name.endsWith("/") ? null : value, central, local: this.original.subarray(offset, end), offset, end, headerLength, descriptorLength, method };
  }
};
export {
  BlueprintTemplate,
  BlueprintZip,
  parseSmtpl,
  templatePositionFromKey,
  templatePositionKey,
  writeSmtpl
};
