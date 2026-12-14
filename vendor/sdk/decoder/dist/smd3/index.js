/**
 * @fileoverview SMD3  Module  Exports
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Public exports for the smd3 module.
 */
export { parseSmd3, createSmd3V2Styles, decodeSmd3V2Word, indexToPos, posToIndex, getBlock, CHUNK_DIM, BLOCK_COUNT, DATA_AVAILABLE, DATA_EMPTY, DATA_SINGLE, DATA_BITMAP, DATA_SINGLE_SIDE_EDGE, VERSION_4BYTE, } from './Smd3Parser.js';
export { streamSmd3 } from './Smd3Stream.js';
export { streamBlueprintFolder } from './BlueprintStream.js';
export { streamSment } from './SmentStream.js';
export { parseSment, parseSmbph, BLUEPRINT_TYPE, BLUEPRINT_CLASSIFICATION, BlueprintArchive, BlueprintEntity, BlueprintHeader, BlueprintIndexScore, _parseHeaderBuffer, blueprintClassificationName, blueprintTypeOrdinal, defaultBlueprintClassification, normalizeBlueprintHeader, } from './SmentParser.js';
export { parseSmtpl, BlueprintTemplate, normalizeBlueprintTemplate, templatePositionFromKey, templatePositionKey, } from './SmtplParser.js';
export { parseBlueprintFolder } from './BlueprintFolderParser.js';
export { parseSmbpm, BlueprintMeta, parseAiConfigTag, aiConfigToTag, parseRailChildRequestFromTag, railChildRequestToTag, getRailChildOffsetFromTag, getRailChildOffsetFromRequest, } from './SmbpmParser.js';
export { parseSmbpl, BlueprintLogic } from './SmbplParser.js';
export { parseSmbmm } from './SmbmmParser.js';
export { parseSim } from './SimParser.js';
// ── Writers ────────────────────────────────────────────────────────────────
export { writeSmd3, emptySegment, emptySmd3File, setBlock, encodeBlockWord } from './Smd3Writer.js';
export { writeSmtpl } from './SmtplWriter.js';
export { writeSmbpl } from './SmbplWriter.js';
export { writeSmbph } from './SmbphWriter.js';
export { writeSmbpm } from './SmbpmWriter.js';
export { writeSmbmm, emptyModMappings } from './SmbmmWriter.js';
export { writeSim } from './SimWriter.js';
export { readIcoSideNormals, isPointInIcoSide } from './IcoGeometry.js';
export { Smd3Document } from './Smd3Document.js';
export { BlueprintDocument, readBlueprintDocument, readBlueprintFolderDocument, writeSment, writeBlueprintFolder } from './BlueprintDocument.js';
export { BlockState } from './BlockState.js';
export { PlacedBlock } from './PlacedBlock.js';
export { Segment } from './Segment.js';
export { BlockVolume } from './BlockVolume.js';
export { validateBlockPosition, segmentOriginOf, localPositionOf, regionCoordinatesOf, blockPositionKey } from './BlockCoordinates.js';
export { BlueprintModel, BlueprintNode } from './BlueprintModel.js';
export { BlueprintModMappings } from './BlueprintModMappings.js';
export { CompactSmd3Document } from './CompactSmd3Document.js';
export { loadNativeSmd3Lz4 } from './NativeLz4.js';
export { encodeCompactBatch, decodeCompactBatch, streamCompactBatches } from './CompactTransfer.js';
export { encodeCompactSegment, decodeCompactSegment } from './CompactTransfer.js';
export { readSmd3SegmentAt } from './Smd3Access.js';
export { inspectBlueprint } from './BlueprintManifest.js';
export { validateBlueprintReferences } from './BlueprintValidation.js';
export { planBlockIdRemap } from './BlockRemapping.js';
export { GeometryPool } from './GeometryPool.js';
export { SegmentCache } from './SegmentCache.js';
export * from './GeometryStream.js';
export * from './GeometryRevision.js';
