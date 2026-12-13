/**
 * @fileoverview Star Made Entity
 *
 * Defines high-level StarMade entity classes with typed fields and immutable update helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Represents the StarMadeEntity model used by high-level StarMade entity modelling.
 */
export class StarMadeEntity {
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() { return `${this.entityType}`; }
}
