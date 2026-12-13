/**
 * @fileoverview Structured binary-format errors and bounded parsing utilities.
 *
 * Errors retain their original cause and the source path/byte offset when known.
 * Recovery is explicit: callers must inspect diagnostics before using partial data.
 *
 * @author InitSysRev
 * @version 1.5.0
 */
/** Stable error categories for callers; message text is diagnostic only. */
export type DecodeErrorCode = 'E_FORMAT' | 'E_TRUNCATED' | 'E_RANGE' | 'E_LIMIT' | 'E_UNSUPPORTED' | 'E_INCOMPLETE' | 'E_IO' | 'E_CONFLICT';
/** Location of a rejected or skipped binary record. */
export interface DecodeDiagnostic {
    code: DecodeErrorCode;
    message: string;
    offset?: number;
    path?: string;
    format?: string;
    version?: number;
    field?: string;
}
/** Source location and context attached to a decoder failure. */
export type DecodeErrorDetails = Omit<DecodeDiagnostic, 'code' | 'message'> & {
    cause?: unknown;
};
/** A deterministic format failure, optionally carrying an underlying I/O error. */
export declare class DecodeError extends Error implements DecodeDiagnostic {
    readonly code: DecodeErrorCode;
    readonly offset?: number;
    readonly path?: string;
    readonly format?: string;
    readonly version?: number;
    readonly field?: string;
    /**
     * Creates a structured decoder error.
     * @param code - Stable error category.
     * @param message - Human-readable description.
     * @param details - Optional source location and original cause.
     */
    constructor(code: DecodeErrorCode, message: string, details?: DecodeErrorDetails);
}
/** Provides stable diagnostics for SDK errors, underlying system errors and foreign parsers. */
export declare function decodeDiagnostic(error: unknown, context?: Omit<DecodeErrorDetails, 'cause'>, fallback?: DecodeErrorCode): DecodeDiagnostic;
/**
 * Validates a non-negative safe integer without silently clamping it.
 * @param value - Integer to validate.
 * @param label - Field name in the diagnostic.
 * @param maximum - Largest allowed value.
 * @returns The unchanged integer.
 * @throws {DecodeError} If the value is invalid or outside the range.
 */
export declare function boundedInteger(value: number, label: string, maximum?: number): number;
/**
 * Applies strict/recovery policy to one failed record.
 * @param error - Original error.
 * @param mode - Strict throws; recover appends an explicit diagnostic.
 * @param diagnostics - Destination for recovery diagnostics.
 * @param location - Source path and byte offset when known.
 * @throws {DecodeError} In strict mode. Resource limits always abort parsing.
 */
export declare function reportDecodeFailure(error: unknown, mode: 'strict' | 'recover', diagnostics: DecodeDiagnostic[], location?: {
    path?: string;
    offset?: number;
}): void;
