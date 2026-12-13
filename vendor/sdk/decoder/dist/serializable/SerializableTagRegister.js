/**
 * @fileoverview Serializable Tag Register
 *
 * Implements StarMade SERIALIZABLE tag factories and registration helpers for typed binary payloads.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Represents the SerializableTagRegister model used by StarMade SERIALIZABLE payload handling.
 */
export class SerializableTagRegister {
    static register = new Array(16).fill(null);
    /**
     * Stores the requested value.
     *
     * @param id - Input value for the set operation.
     * @param factory - Input value for the set operation.
     */
    static set(id, factory) {
        SerializableTagRegister.register[id] = factory;
    }
}
