/**
 * @fileoverview Raw Serializable Tag Element
 *
 * Implements StarMade SERIALIZABLE tag factories and registration helpers for typed binary payloads.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Represents the RawSerializableTagElement model used by StarMade SERIALIZABLE payload handling.
 */
export class RawSerializableTagElement {
    factoryId;
    rawBytes;
    /**
     * Creates a RawSerializableTagElement instance.
     *
     * @param factoryId - Input value for the constructor operation.
     * @param rawBytes - Input value for the constructor operation.
     */
    constructor(factoryId, rawBytes) {
        this.factoryId = factoryId;
        this.rawBytes = rawBytes;
    }
    /**
     * Returns FactoryId.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getFactoryId() {
        return this.factoryId;
    }
    /**
     * Writes ToTag to the StarMade binary representation.
     *
     * @param writer - Input value for the writeToTag operation.
     */
    writeToTag(writer) {
        writer.writeBytes(this.rawBytes);
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() {
        return `RawSerializable(factoryId=${this.factoryId}, ${this.rawBytes.length} bytes)`;
    }
}
