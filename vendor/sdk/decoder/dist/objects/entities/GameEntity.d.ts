/** @fileoverview Shared immutable transformable entity fields with positional, source-preserving edits. */
import { Tag } from '../../core/Tag.js';
import { type TagReadOptions } from '../../core/TagParser.js';
import { StarMadeEntity } from './StarMadeEntity.js';
import { SectorPosition, EntityTransform } from '../components/Transform.js';
import { SpawnController } from '../components/SpawnData.js';
import { type EntityField } from '../EntityFieldView.js';
/** Fields supported by all world entities; no game rules or geometric operations are inferred. */
export interface GameEntityChanges {
    mass: number;
    transform: EntityTransform;
    sectorPosition: SectorPosition;
    factionId: number;
    owner: string;
    spawnController: SpawnController;
}
/** Shared entity view whose editable methods retain all unmodified transformable fields. */
export declare abstract class GameEntity extends StarMadeEntity {
    readonly factionId: number;
    readonly owner: string;
    private readonly transformableFile;
    private readonly transformValue;
    private readonly sectorValue;
    private readonly spawnTag;
    readonly mass: number;
    /** Snapshots components and the source children under the supplied Tag limits. */
    constructor(mass: number, transform: EntityTransform, sectorPosition: SectorPosition, factionId: number, owner: string, spawnController: SpawnController, transformableChildren: Tag[], options?: TagReadOptions);
    /** Local limits survive subclass edits without debiting shared read counters twice. */
    protected get options(): TagReadOptions;
    /** Detached original children for subclasses retaining their own file envelope. */
    protected get _transformableChildren(): Tag[];
    /** Detached transform projection cannot mutate the entity's serialization. */
    get transform(): EntityTransform;
    /** Detached persisted sector. */
    get sectorPosition(): SectorPosition;
    /** Detached spawn-controller projection; its opaque source remains in the private Tag. */
    get spawnController(): SpawnController;
    /** Legacy SDK category: any negative faction ID, including pirates and traders. */
    get isNPC(): boolean;
    /** Editable views use actual source slots and return validated immutable revisions. */
    get transformableFields(): readonly EntityField<this>[];
    /** Opaque AI field view, when the source contains this optional slot. */
    get aiConfigurationField(): EntityField<this> | null;
    /** Finds one named semantic field without exposing raw Tags. */
    getTransformableField(key: string): EntityField<this> | null;
    /** Subclasses serialize explicit edits while retaining their original root/envelope. */
    protected abstract _clone(overrides: Partial<GameEntityChanges>): this;
    /** Changes only the stored faction ID. */
    withFactionId(value: number): this;
    /** Changes only the stored owner. */
    withOwner(value: string): this;
    /** Changes only the stored sector. */
    withSector(value: SectorPosition): this;
    /** Changes only the stored finite mass. */
    withMass(value: number): this;
    /** Patches explicit slots only; names, unknown fields and unused matrix components remain unchanged. */
    protected _buildTransformableTag(overrides?: Partial<GameEntityChanges>): Tag;
    /** Parses required mass/matrix and validates any present optional typed slots without silent recovery. */
    static parseTransformable(tag: Tag, options?: TagReadOptions): {
        mass: number;
        transform: EntityTransform;
        sectorPosition: SectorPosition;
        factionId: number;
        owner: string;
        spawnController: SpawnController;
        children: Tag[];
    };
    /** Human-readable entity identity and persisted location. */
    toString(): string;
}
