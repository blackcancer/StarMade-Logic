import { Tags } from '../../core/TagBuilder.js';
import { TagType } from '../../core/TagType.js';
import { writeTo, readFrom } from '../../core/TagParser.js';
import { copyTagModel, tagModelOptions } from '../../core/TagModel.js';
import { DecodeError } from '../../core/DecodeError.js';
/** Returns positional fields after validating the complete tree through the codec. */
function parts(tag) { return tag.getStruct().filter(t => t.type !== TagType.FINISH); }
/** Checks the stored numeric representation, without adding game policy. */
function float(value) {
    if (typeof value !== 'number' || (Number.isFinite(value) && !Number.isFinite(Math.fround(value))))
        throw new DecodeError('E_RANGE', 'Invalid docking float32');
    return Math.fround(value);
}
/** Retains the actual docking schema, including historical optional suffixes. */
export class DockingState {
    dockedTo;
    dockPosX;
    dockPosY;
    dockPosZ;
    sizeX;
    sizeY;
    sizeZ;
    localOrientation;
    static NONE = 'NONE';
    #options;
    #quaternion;
    #landed;
    #landedPosition;
    #source;
    #baseline;
    /** Creates a current record; legacy slots default to the actual BYTE placeholders. */
    constructor(dockedTo, dockPosX, dockPosY, dockPosZ, sizeX, sizeY, sizeZ, localOrientation, options = {}) {
        this.dockedTo = dockedTo;
        this.dockPosX = dockPosX;
        this.dockPosY = dockPosY;
        this.dockPosZ = dockPosZ;
        this.sizeX = sizeX;
        this.sizeY = sizeY;
        this.sizeZ = sizeZ;
        this.localOrientation = localOrientation;
        if (typeof dockedTo !== 'string')
            throw new DecodeError('E_FORMAT', 'Docking host must be a string');
        if (!Number.isInteger(localOrientation) || localOrientation < -128 || localOrientation > 127)
            throw new DecodeError('E_RANGE', 'Docking orientation requires a signed byte');
        const { quaternion, legacyLandedTo, legacyLandedPosition, ...limits } = options;
        this.#options = Object.freeze(tagModelOptions(limits));
        this.sizeX = float(sizeX);
        this.sizeY = float(sizeY);
        this.sizeZ = float(sizeZ);
        const q = quaternion ?? { x: 0, y: 0, z: 0, w: 1 };
        this.#quaternion = { x: float(q.x), y: float(q.y), z: float(q.z), w: float(q.w) };
        this.#landed = copyTagModel(legacyLandedTo ?? Tags.byte(null, 0), this.#options);
        this.#landedPosition = copyTagModel(legacyLandedPosition ?? Tags.byte(null, 0), this.#options);
        if (this.#landed.type === TagType.FINISH || this.#landedPosition.type === TagType.FINISH)
            throw new DecodeError('E_FORMAT', 'A docking data slot cannot be FINISH');
        writeTo(Tags.struct(null, this.fields()), this.#options);
        Object.freeze(this);
    }
    /** Newly constructed undocked record. */
    static UNDOCKED = new DockingState(DockingState.NONE, 0, 0, 0, 0, 0, 0, 0);
    /** Detached quaternion values. */
    get quaternion() { return { ...this.#quaternion }; }
    /** Detached obsolete landed-host slot; current records contain BYTE zero. */
    get legacyLandedTo() { return copyTagModel(this.#landed, this.#options); }
    /** Detached obsolete landed-position slot; current records contain BYTE zero. */
    get legacyLandedPosition() { return copyTagModel(this.#landedPosition, this.#options); }
    /** Whether a host identity is stored. */
    get isDocked() { return this.dockedTo !== DockingState.NONE && this.dockedTo !== ''; }
    /** Parses required host data and validates every present typed optional field. */
    static fromTag(tag, options = {}) {
        const root = copyTagModel(tag, options), data = parts(root);
        if (data[0]?.type !== TagType.STRING)
            throw new DecodeError('E_FORMAT', 'Missing docking host');
        const host = data[0].getString();
        if ((host !== DockingState.NONE && !data[1]) || (data[1] && data[1].type !== TagType.VECTOR3i))
            throw new DecodeError('E_FORMAT', 'Invalid docking position');
        for (const [index, type] of [[4, TagType.VECTOR3f], [5, TagType.BYTE], [6, TagType.VECTOR4f]])
            if (data[index] && data[index].type !== type)
                throw new DecodeError('E_FORMAT', 'Invalid optional docking field');
        const pos = data[1]?.getVector3i() ?? { x: 0, y: 0, z: 0 }, size = data[4]?.getVector3f() ?? { x: 0, y: 0, z: 0 };
        const result = new DockingState(host, pos.x, pos.y, pos.z, size.x, size.y, size.z, data[5]?.getByte() ?? 0, { ...options, quaternion: data[6]?.getVector4f(), legacyLandedTo: data[2], legacyLandedPosition: data[3] });
        result.#source = writeTo(root, result.#options);
        result.#baseline = result.fields().map(t => writeTo(t, result.#options));
        return result;
    }
    /** Current semantic values, with detached legacy payloads. */
    fields() {
        const q = this.#quaternion;
        return [Tags.string(null, this.dockedTo), Tags.vector3i(null, this.dockPosX, this.dockPosY, this.dockPosZ), this.legacyLandedTo, this.legacyLandedPosition,
            Tags.vector3f('s', this.sizeX, this.sizeY, this.sizeZ), Tags.byte(null, this.localOrientation), Tags.vector4f(null, q.x, q.y, q.z, q.w)];
    }
    /** Patches only changed fields, retaining all names, optional absences and unknown suffixes. */
    toTag() {
        const fields = this.fields(), root = this.#source ? readFrom(this.#source, this.#options) : Tags.struct(null, fields), data = parts(root);
        for (let i = 0; i < fields.length; i++) {
            if (this.#baseline?.[i].equals(writeTo(fields[i], this.#options)))
                continue;
            while (data.length <= i)
                data.push(fields[data.length]);
            data[i] = Tags.rename(fields[i], data[i].name);
        }
        const result = Tags.struct(root.name, data);
        writeTo(result, this.#options);
        return result;
    }
    /** Applies stored values without normalizing positions, sizes or orientation. */
    with(changes) {
        const f = { dockedTo: this.dockedTo, dockPosX: this.dockPosX, dockPosY: this.dockPosY, dockPosZ: this.dockPosZ, sizeX: this.sizeX, sizeY: this.sizeY, sizeZ: this.sizeZ, localOrientation: this.localOrientation,
            quaternion: this.quaternion, legacyLandedTo: this.legacyLandedTo, legacyLandedPosition: this.legacyLandedPosition, ...changes };
        const result = new DockingState(f.dockedTo, f.dockPosX, f.dockPosY, f.dockPosZ, f.sizeX, f.sizeY, f.sizeZ, f.localOrientation, { ...this.#options, quaternion: f.quaternion, legacyLandedTo: f.legacyLandedTo, legacyLandedPosition: f.legacyLandedPosition });
        result.#source = this.#source;
        result.#baseline = this.#baseline;
        result.toTag();
        return result;
    }
    /** Clears only the host, docking position and byte orientation. */
    undock() { return this.with({ dockedTo: DockingState.NONE, dockPosX: 0, dockPosY: 0, dockPosZ: 0, localOrientation: 0 }); }
    /** Replaces host and stored docking position while retaining all other data. */
    dockTo(entityUID, posX, posY, posZ, orient = 0) { return this.with({ dockedTo: entityUID, dockPosX: posX, dockPosY: posY, dockPosZ: posZ, localOrientation: orient }); }
    /** Human-readable docking identity and position. */
    toString() { return this.isDocked ? `DockingState(dockedTo="${this.dockedTo}", pos=(${this.dockPosX},${this.dockPosY},${this.dockPosZ}))` : 'DockingState(UNDOCKED)'; }
}
