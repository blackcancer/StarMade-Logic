/**
 * @fileoverview Structured binary-format errors and bounded parsing utilities.
 *
 * Errors retain their original cause and the source path/byte offset when known.
 * Recovery is explicit: callers must inspect diagnostics before using partial data.
 *
 * @author InitSysRev
 * @version 1.5.0
 */
/** A deterministic format failure, optionally carrying an underlying I/O error. */
export class DecodeError extends Error {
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
        this.name = 'DecodeError';
        this.code = code;
        this.offset = details.offset;
        this.path = details.path;
        this.format = details.format;
        this.version = details.version;
        this.field = details.field;
    }
}
/** Provides stable diagnostics for SDK errors, underlying system errors and foreign parsers. */
export function decodeDiagnostic(error, context = {}, fallback = 'E_FORMAT') {
    const truncated = error instanceof RangeError && 'code' in error && error.code === 'E_TRUNCATED' &&
        'offset' in error && typeof error.offset === 'number';
    const diagnostic = {
        code: error instanceof DecodeError ? error.code : truncated ? 'E_TRUNCATED' : fallback,
        message: error instanceof Error ? error.message : String(error),
        ...context,
    };
    if (truncated)
        diagnostic.offset = error.offset;
    if (error instanceof DecodeError) {
        for (const key of ['offset', 'path', 'format', 'version', 'field']) {
            const value = error[key];
            if (value !== undefined)
                Object.assign(diagnostic, { [key]: value });
        }
    }
    return diagnostic;
}
/**
 * Validates a non-negative safe integer without silently clamping it.
 * @param value - Integer to validate.
 * @param label - Field name in the diagnostic.
 * @param maximum - Largest allowed value.
 * @returns The unchanged integer.
 * @throws {DecodeError} If the value is invalid or outside the range.
 */
export function boundedInteger(value, label, maximum = Number.MAX_SAFE_INTEGER) {
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
        throw new DecodeError('E_RANGE', `${label} must be an integer in [0, ${maximum}], got ${value}`);
    }
    return value;
}
/**
 * Applies strict/recovery policy to one failed record.
 * @param error - Original error.
 * @param mode - Strict throws; recover appends an explicit diagnostic.
 * @param diagnostics - Destination for recovery diagnostics.
 * @param location - Source path and byte offset when known.
 * @throws {DecodeError} In strict mode. Resource limits always abort parsing.
 */
export function reportDecodeFailure(error, mode, diagnostics, location = {}) {
    const decoded = error instanceof DecodeError
        ? new DecodeError(error.code, error.message, {
            ...decodeDiagnostic(error, location), cause: error,
        })
        : new DecodeError('E_FORMAT', error instanceof Error ? error.message : String(error), { ...location, cause: error });
    if (mode === 'strict' || decoded.code === 'E_LIMIT')
        throw decoded;
    diagnostics.push(decodeDiagnostic(decoded, { offset: decoded.offset, path: decoded.path }));
}
