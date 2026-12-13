/**
 * @fileoverview Blueprint Folder Parser
 *
 * Parses unpacked StarMade blueprint folders and aggregates entity, segment, and header metadata.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { BlueprintParseOptions } from './BlueprintReadContext.js';
import { BlueprintArchive } from './SmentParser.js';
/**
 * Parses a StarMade blueprint from a filesystem folder.
 * @param folderPath Absolute path of the blueprint root folder
 */
export declare function parseBlueprintFolder(folderPath: string, options?: BlueprintParseOptions): BlueprintArchive;
