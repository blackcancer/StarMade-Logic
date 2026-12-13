/**
 * @fileoverview Player State Entity
 *
 * Defines high-level StarMade entity classes with typed fields and immutable update helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import { Tags } from '../../core/TagBuilder.js';
import { TagType } from '../../core/TagType.js';
import { TagModelFile, replaceTagField } from '../../core/TagModelFile.js';
import { DecodeError } from '../../core/DecodeError.js';
import { StarMadeEntity } from './StarMadeEntity.js';
import { SectorPosition } from '../components/Transform.js';
import { Inventory } from '../components/Inventory.js';
import { PlayerSpawnData, SpawnPoint } from '../components/SpawnData.js';
import { buildEditableEntityFields, fieldValueAsBigInt, fieldValueAsBoolean, fieldValueAsInteger, fieldValueAsNumber, fieldValueAsString, PLAYER_STATE_FIELD_SCHEMA, } from '../EntityFieldView.js';
import { CargoInventoryBlock, IgnoredPlayers, InventoryBackupState, PlayerInfoHistoryList, SavedCoordinates, ScanHistory, } from '../EntitySlotObjects.js';
// ── FactionMembership ─────────────────────────────────────────────────────────
/**
 * Represents the FactionMembership model used by high-level StarMade entity modelling.
 */
export class FactionMembership {
    factionId;
    suspended;
    file;
    /** The second INT is the persisted suspension state, not a faction role/rank. */
    constructor(factionId, suspended, options = {}, source) {
        this.factionId = factionId;
        this.suspended = suspended;
        this.file = source ?? new TagModelFile(Tags.struct('pFac-v0', [Tags.int(null, factionId), Tags.int(null, suspended)]), options);
        Object.defineProperty(this, 'file', { enumerable: false });
        Object.freeze(this);
    }
    /** Empty membership with no faction and no suspension. */
    static NONE = new FactionMembership(0, 0);
    /** @deprecated Misnamed legacy alias; this is a suspension state, not a member role. */
    get rank() { return this.suspended; }
    /** Strict positional parsing retains extensions and accepts the historical absent suspension field. */
    static fromTag(tag, options = {}) {
        const file = new TagModelFile(tag, options), s = file.root.getStruct().filter(value => value.type !== TagType.FINISH);
        if (s[0]?.type !== TagType.INT || (s[1] && s[1].type !== TagType.INT))
            throw new DecodeError('E_FORMAT', 'Invalid player faction membership');
        return new FactionMembership(s[0].getInt(), s[1] ? s[1].getInt() : 0, options, file);
    }
    /** Updates existing tuple fields while retaining names and unknown extensions. */
    withFaction(factionId, suspended) {
        let root = replaceTagField(this.file.root, 0, Tags.int(null, factionId));
        const fields = root.getStruct().filter(value => value.type !== TagType.FINISH);
        if (fields[1])
            root = replaceTagField(root, 1, Tags.int(null, suspended));
        else if (suspended !== 0)
            root = Tags.struct(root.name, [...fields, Tags.int(null, suspended)]);
        return FactionMembership.fromTag(root, this.file.options);
    }
    /** Complete detached tuple, including its original field names and extensions. */
    toTag() { return this.file.root; }
    /** Diagnostic output names the actual suspension value. */
    toString() { return `FactionMembership(id=${this.factionId}, suspended=${this.suspended})`; }
}
// ── PlayerStateEntity ─────────────────────────────────────────────────────────
/**
 * Represents the PlayerStateEntity model used by high-level StarMade entity modelling.
 */
export class PlayerStateEntity extends StarMadeEntity {
    file;
    entityType = 'PLAYER_STATE';
    credits;
    currentSector;
    logoutSector;
    logoutLocalX;
    logoutLocalY;
    logoutLocalZ;
    faction;
    lastLogin;
    lastLogout;
    hasCreativeMode;
    lastEnteredEntity;
    health;
    /** Derives fields from the private source; malformed inventory/spawn data is never silently discarded. */
    constructor(file) {
        super();
        this.file = file;
        const s = this._rootTag.getStruct().filter(tag => tag.type !== TagType.FINISH);
        if (![TagType.INT, TagType.LONG].includes(s[0]?.type) || !s[1] || s[2]?.type !== TagType.STRUCT) {
            throw new DecodeError('E_FORMAT', 'Player state requires credits, spawn data and inventory');
        }
        this.credits = s[0].type === TagType.INT ? BigInt(s[0].getInt()) : s[0].getLong();
        this.currentSector = sector(s[3], 'sector', file.options);
        this.logoutSector = sector(s[5], 'lsector', file.options);
        const local = s[4]?.name === 'lspawn' ? s[4].getVector3f() : null;
        this.logoutLocalX = local?.x ?? 0;
        this.logoutLocalY = local?.y ?? 0;
        this.logoutLocalZ = local?.z ?? 0;
        this.faction = s[6] ? FactionMembership.fromTag(s[6], file.options) : FactionMembership.NONE;
        this.lastLogin = optional(s[7], TagType.LONG, 0n);
        this.lastLogout = optional(s[8], TagType.LONG, 0n);
        this.hasCreativeMode = optional(s[10], TagType.BYTE, 0) !== 0;
        this.lastEnteredEntity = optional(s[11], TagType.STRING, '');
        this.health = finite(optional(s[27], TagType.FLOAT, 100));
        this.spawnData;
        this.inventory;
        this.capsuleInventory;
        this.microInventory;
        this.macroInventory;
        Object.defineProperty(this, 'file', { enumerable: false });
        Object.freeze(this);
    }
    /** Detached source for field views and positional updates. */
    get _rootTag() { return this.file.root; }
    /** Fresh component projection prevents mutations of public component objects from affecting the entity. */
    get spawnData() { return playerSpawn(this._childAt(1), this.currentSector, this.file.options); }
    /** Complete supported InventoryWire projection; caller mutations never alias retained source data. */
    get inventory() { return Inventory.fromTag(this._childAt(2), this.file.options); }
    /** Optional capsule inventory, decoded strictly when present. */
    get capsuleInventory() { return this.inventoryAt(16); }
    /** Optional micro inventory, decoded strictly when present. */
    get microInventory() { return this.inventoryAt(17); }
    /** Optional macro inventory, decoded strictly when present. */
    get macroInventory() { return this.inventoryAt(18); }
    /** Returns an independent empty inventory only when the legacy slot is absent. */
    inventoryAt(index) {
        const tag = this.file.root.getStruct().filter(value => value.type !== TagType.FINISH)[index];
        return tag ? Inventory.fromTag(tag, this.file.options) : new Inventory(new Map());
    }
    /** StarMade-Open PlayerState slot view, without raw Tag exposure. */
    get fields() {
        const children = this._rootTag.getStruct().filter(t => t.type !== TagType.FINISH);
        return buildEditableEntityFields(children, PLAYER_STATE_FIELD_SCHEMA, {
            credits: value => this.withCredits(fieldValueAsBigInt(value, 'credits')),
            inventory: value => this.withInventory(requireInstance(value, Inventory, 'inventory')),
            factionMembership: value => {
                const membership = factionMembershipFromFieldValue(value);
                return this.withFaction(membership.factionId, membership.rank);
            },
            lastLogin: value => this.withLastLogin(fieldValueAsBigInt(value, 'lastLogin')),
            lastLogout: value => this.withLastLogout(fieldValueAsBigInt(value, 'lastLogout')),
            hostHistory: value => this.withHostHistory(requireInstance(value, PlayerInfoHistoryList, 'hostHistory')),
            creativeMode: value => this.withCreativeMode(fieldValueAsBoolean(value, 'creativeMode')),
            lastEnteredEntity: value => this.withLastEnteredEntity(fieldValueAsString(value, 'lastEnteredEntity')),
            scanHistory: value => this.withScanHistory(requireInstance(value, ScanHistory, 'scanHistory')),
            inventoryBackup: value => this.withInventoryBackup(requireInstance(value, InventoryBackupState, 'inventoryBackup')),
            savedCoordinates: value => this.withSavedCoordinates(requireInstance(value, SavedCoordinates, 'savedCoordinates')),
            ignoredPlayers: value => this.withIgnoredPlayers(requireInstance(value, IgnoredPlayers, 'ignoredPlayers')),
            health: value => this.withHealth(fieldValueAsNumber(value, 'health')),
            cargoInventoryBlock: value => this.withCargoInventoryBlock(requireInstance(value, CargoInventoryBlock, 'cargoInventoryBlock')),
            mineAutoArmSecs: value => this.withMineAutoArmSecs(fieldValueAsInteger(value, 'mineAutoArmSecs')),
        });
    }
    /**
     * Returns Field.
     *
     * @param key - Input value for the getField operation.
     * @returns The computed StarMade-Decoder value.
     */
    getField(key) {
        return this.fields.find(field => field.key === key) ?? null;
    }
    /**
     * Handles the hostHistoryField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hostHistoryField() { return this.fields[9] ?? null; }
    /**
     * Handles the playerAiManagerField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get playerAiManagerField() { return this.fields[14] ?? null; }
    /**
     * Handles the scanHistoryField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get scanHistoryField() { return this.fields[20] ?? null; }
    /**
     * Handles the inventoryBackupField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get inventoryBackupField() { return this.fields[22] ?? null; }
    /**
     * Saves dCoordinatesField back to StarMade project files.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get savedCoordinatesField() { return this.fields[23] ?? null; }
    /**
     * Handles the ignoredPlayersField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get ignoredPlayersField() { return this.fields[26] ?? null; }
    /**
     * Handles the cargoInventoryBlockField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get cargoInventoryBlockField() { return this.fields[28] ?? null; }
    /**
     * Handles the hostHistory operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hostHistory() { return new PlayerInfoHistoryList(this._childAt(9), this.file.options); }
    /**
     * Handles the scanHistory operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get scanHistory() { return new ScanHistory(this._childAt(20), this.file.options); }
    /**
     * Handles the inventoryBackup operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get inventoryBackup() { return new InventoryBackupState(this._childAt(22), this.file.options); }
    /**
     * Saves dCoordinates back to StarMade project files.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get savedCoordinates() { return new SavedCoordinates(this._childAt(23), this.file.options); }
    /**
     * Handles the ignoredPlayers operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get ignoredPlayers() { return new IgnoredPlayers(this._childAt(26), this.file.options); }
    /**
     * Handles the cargoInventoryBlock operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get cargoInventoryBlock() { return new CargoInventoryBlock(this._childAt(28), this.file.options); }
    // ── Immutable updates ──────────────────────────────────────────────
    /**
     * Returns a copy updated with Credits.
     *
     * @param credits - Input value for the withCredits operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCredits(credits) {
        if (typeof credits !== 'bigint')
            throw new DecodeError('E_RANGE', 'Credits must be bigint');
        const original = this.file.originalRoot.getStruct()[0];
        const value = original.type === TagType.INT && credits >= -2147483648n && credits <= 2147483647n
            ? Tags.int(null, Number(credits)) : Tags.long(null, credits);
        return this.updated(replaceTagField(this._rootTag, 0, value, [TagType.INT, TagType.LONG]));
    }
    /**
     * Returns a copy updated with CreativeMode.
     *
     * @param enabled - Input value for the withCreativeMode operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCreativeMode(enabled) {
        if (typeof enabled !== 'boolean')
            throw new DecodeError('E_RANGE', 'Creative mode must be boolean');
        const original = this.file.originalRoot.getStruct()[10];
        const value = original?.type === TagType.BYTE && (original.getByte() !== 0) === enabled ? original.getByte() : Number(enabled);
        return this._withChild(10, Tags.byte(null, value));
    }
    /**
     * Returns a copy updated with Faction.
     *
     * @param factionId - Input value for the withFaction operation.
     * @param rank - Legacy argument name: this is the persisted suspension value, not a member role.
     * @returns The computed StarMade-Decoder value.
     */
    withFaction(factionId, rank = 0) {
        const existing = FactionMembership.fromTag(this._childAt(6), this.file.options);
        return this._withChild(6, existing.withFaction(factionId, rank).toTag());
    }
    /**
     * Returns a copy updated with Health.
     *
     * @param health - Input value for the withHealth operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHealth(health) {
        return this._withChild(27, Tags.float(null, finite(health)));
    }
    /**
     * Returns a copy updated with Inventory.
     *
     * @param inventory - Input value for the withInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventory(inventory) {
        return this._withChild(2, this.inventory.withContents(inventory).toTag());
    }
    /**
     * Returns a copy updated with LastLogin.
     *
     * @param lastLogin - Input value for the withLastLogin operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastLogin(lastLogin) {
        return this._withChild(7, Tags.long(null, lastLogin));
    }
    /**
     * Returns a copy updated with LastLogout.
     *
     * @param lastLogout - Input value for the withLastLogout operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastLogout(lastLogout) {
        return this._withChild(8, Tags.long(null, lastLogout));
    }
    /**
     * Returns a copy updated with HostHistory.
     *
     * @param hostHistory - Input value for the withHostHistory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHostHistory(hostHistory) {
        return this._withChild(9, hostHistory.toTag());
    }
    /**
     * Returns a copy updated with LastEnteredEntity.
     *
     * @param lastEnteredEntity - Input value for the withLastEnteredEntity operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastEnteredEntity(lastEnteredEntity) {
        return this._withChild(11, Tags.string(null, lastEnteredEntity));
    }
    /**
     * Returns a copy updated with MineAutoArmSecs.
     *
     * @param mineAutoArmSecs - Input value for the withMineAutoArmSecs operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMineAutoArmSecs(mineAutoArmSecs) {
        return this._withChild(30, Tags.int(null, mineAutoArmSecs));
    }
    /**
     * Returns a copy updated with ScanHistory.
     *
     * @param scanHistory - Input value for the withScanHistory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withScanHistory(scanHistory) {
        return this._withChild(20, scanHistory.toTag());
    }
    /**
     * Returns a copy updated with InventoryBackup.
     *
     * @param inventoryBackup - Input value for the withInventoryBackup operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventoryBackup(inventoryBackup) {
        return this._withChild(22, inventoryBackup.toTag());
    }
    /**
     * Returns a copy updated with SavedCoordinates.
     *
     * @param savedCoordinates - Input value for the withSavedCoordinates operation.
     * @returns The computed StarMade-Decoder value.
     */
    withSavedCoordinates(savedCoordinates) {
        return this._withChild(23, savedCoordinates.toTag());
    }
    /**
     * Returns a copy updated with IgnoredPlayers.
     *
     * @param ignoredPlayers - Input value for the withIgnoredPlayers operation.
     * @returns The computed StarMade-Decoder value.
     */
    withIgnoredPlayers(ignoredPlayers) {
        return this._withChild(26, ignoredPlayers.toTag());
    }
    /**
     * Returns a copy updated with CargoInventoryBlock.
     *
     * @param cargoInventoryBlock - Input value for the withCargoInventoryBlock operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCargoInventoryBlock(cargoInventoryBlock) {
        return this._withChild(28, cargoInventoryBlock.toTag());
    }
    // ── Serialization ─────────────────────────────────────────────────────────
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag() { return this.file.root; }
    /**
     * Converts this value to Buffer.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toBuffer() { return this.file.toBuffer(); }
    /**
     * Returns a copy updated with Child.
     *
     * @param index - Input value for the _withChild operation.
     * @param tag - Input value for the _withChild operation.
     * @returns The computed StarMade-Decoder value.
     */
    _withChild(index, tag) {
        const accepted = index === 22 || index === 28 ? [TagType.BYTE, TagType.STRUCT] : [tag.type];
        return this.updated(replaceTagField(this._rootTag, index, tag, accepted));
    }
    /**
     * Handles the childAt operation used by high-level StarMade entity modelling.
     *
     * @param index - Input value for the _childAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    _childAt(index) {
        return this._rootTag.getStruct().filter(t => t.type !== TagType.FINISH)[index] ?? Tags.nothing(null);
    }
    // ── Parse ─────────────────────────────────────────────────────────────────
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root, options = {}) {
        return new PlayerStateEntity(new TagModelFile(root, options));
    }
    /** Reads the complete file once under shared budgets and preserves its original envelope. */
    static fromBuffer(data, options = {}) {
        return new PlayerStateEntity(TagModelFile.fromBuffer(data, options));
    }
    /** Validates a revision with the same limits and original compression/version/trailing data. */
    updated(root) { return new PlayerStateEntity(this.file.withRoot(root)); }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() {
        return `PlayerState(credits=${this.credits}, sector=${this.currentSector}, creative=${this.hasCreativeMode}, health=${this.health})`;
    }
}
/**
 * Handles the factionMembershipFromFieldValue operation used by high-level StarMade entity modelling.
 *
 * @param value - Input value for the factionMembershipFromFieldValue operation.
 * @returns The computed StarMade-Decoder value.
 */
function factionMembershipFromFieldValue(value) {
    if (value instanceof FactionMembership)
        return value;
    if (value !== null && typeof value === 'object') {
        const candidate = value;
        return new FactionMembership(fieldValueAsInteger(candidate.factionId, 'factionMembership.factionId'), fieldValueAsInteger(candidate.suspended ?? candidate.rank ?? 0, 'factionMembership.rank'));
    }
    throw new TypeError('Entity field "factionMembership" expects a FactionMembership or {factionId,rank}');
}
/**
 * Handles the requireInstance operation used by high-level StarMade entity modelling.
 *
 * @param value - Input value for the requireInstance operation.
 * @param ctor - Input value for the requireInstance operation.
 * @param key - Input value for the requireInstance operation.
 * @returns The computed StarMade-Decoder value.
 */
function requireInstance(value, ctor, key) {
    if (value instanceof ctor)
        return value;
    throw new TypeError(`Entity field "${key}" expects a ${ctor.name} object`);
}
/** Reads an optional scalar without converting a present malformed value into a default. */
function optional(tag, type, fallback) {
    if (!tag)
        return fallback;
    if (tag.type !== type)
        throw new DecodeError('E_FORMAT', 'Invalid optional player field');
    return tag.value;
}
/** Legacy named sectors remain optional; a present matching field must have the correct type. */
function sector(tag, name, options) {
    if (tag?.name !== name)
        return null;
    return SectorPosition.fromTag(tag, options);
}
/** Rejects non-finite health/position values before float32 storage. */
function finite(value) {
    if (!Number.isFinite(value) || !Number.isFinite(Math.fround(value)))
        throw new DecodeError('E_RANGE', 'Player value must fit finite float32');
    return Math.fround(value);
}
/** Reads both the actual structured spawn data and the documented legacy VECTOR3f form. */
function playerSpawn(tag, current, options) {
    if (tag.type === TagType.VECTOR3f) {
        const value = tag.getVector3f(), position = current ?? new SectorPosition(0, 0, 0);
        return new PlayerSpawnData(0, new SpawnPoint('', position, value.x, value.y, value.z, 0, 0, 0, options), new SpawnPoint('', new SectorPosition(0, 0, 0), 0, 0, 0, 0, 0, 0, options), null, 0, 0, 0, options);
    }
    return PlayerSpawnData.fromTag(tag, options);
}
