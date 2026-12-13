import type { BlueprintParseOptions } from './BlueprintReadContext.js';
/**
 * Captures every blueprint file, including unrecognized files and empty folders.
 * Keys include the source folder basename as their root; directory values are
 * null and names end with '/'. Limits apply to all files and directories,
 * including the root. Depth counts directories below the blueprint root.
 * @param folderPath - Existing blueprint root directory.
 * @param options - Aggregate byte, entry and directory-depth limits.
 * @returns A complete independent map; failures never return a partial snapshot.
 * @throws {Error} For unsafe paths, unsupported nodes, changing files or I/O errors.
 */
export declare function readBlueprintFiles(folderPath: string, options?: BlueprintParseOptions): Map<string, Buffer | null>;
/**
 * Publishes a complete blueprint folder using a sibling staging directory.
 * All entry validation and byte snapshots precede filesystem changes. The
 * target directory itself becomes the blueprint root. Its parent must exist.
 * Existing targets require overwrite:true; they are moved to a backup before
 * installation and restored on failure. If restoration fails, the backup is
 * retained and its location is reported. Cleanup failure after installation
 * can leave a sibling staging directory; the installed output remains intact.
 * @param entries - Full inventory with root-prefixed ZIP-style keys.
 * @param targetDirectory - Output root folder, not its parent.
 * @param rootName - Root prefix to strip from the inventory.
 * @param options - Resource limits and explicit replacement authorization.
 * @throws {Error} For invalid input, existing targets, limits or filesystem failures.
 */
export declare function writeBlueprintFiles(entries: ReadonlyMap<string, Buffer | null>, targetDirectory: string, rootName: string, options?: BlueprintParseOptions & {
    overwrite?: boolean;
}): void;
