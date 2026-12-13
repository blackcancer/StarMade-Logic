import { InspectionDocument, type BlockReference } from './model.js';
import type { InspectionDiagnostic, InspectionRelation } from './analysis.js';
export declare const STARMADE_FUNCTIONAL_SOURCE = "StarMade-Open@decf3a1990f29b9505041f122188bf19489bcf7e/ElementKeyMap + installed BlockConfig";
export declare const FUNCTIONAL_CATEGORIES: {
    readonly core: {
        readonly label: "Commande";
        readonly color: 16768341;
    };
    readonly energy: {
        readonly label: "Réacteur et énergie";
        readonly color: 16748352;
    };
    readonly propulsion: {
        readonly label: "Propulsion";
        readonly color: 5627374;
    };
    readonly shields: {
        readonly label: "Boucliers";
        readonly color: 5609983;
    };
    readonly weapons: {
        readonly label: "Armement";
        readonly color: 16733559;
    };
    readonly logistics: {
        readonly label: "Stockage";
        readonly color: 13933823;
    };
    readonly docking: {
        readonly label: "Rails et arrimage";
        readonly color: 10083669;
    };
    readonly logic: {
        readonly label: "Logique";
        readonly color: 16751061;
    };
    readonly lighting: {
        readonly label: "Éclairage";
        readonly color: 16773051;
    };
    readonly support: {
        readonly label: "Support";
        readonly color: 6737049;
    };
    readonly other: {
        readonly label: "Autres systèmes";
        readonly color: 12569046;
    };
};
export type FunctionalCategory = keyof typeof FUNCTIONAL_CATEGORIES;
/** Structural Decoder view, without a runtime SDK dependency or guesses based on translated names. */
export interface FunctionalElementInfoLike {
    readonly identity: {
        readonly id: number;
        readonly name: string;
        readonly typeName: string;
    };
    readonly render: {
        readonly lightSource: boolean;
    };
    readonly logic: {
        readonly signal: boolean;
        readonly controlling: readonly unknown[];
    };
    readonly classification: {
        readonly reactorChamber: boolean;
        readonly systemBlock: boolean;
        readonly computer: {
            readonly id: number | null;
            readonly typeName: string;
        } | null;
    };
}
export interface FunctionalBlockInfo {
    readonly id: number;
    readonly name: string;
    readonly typeName: string;
    readonly category: FunctionalCategory | null;
    readonly computerType: number | null;
    readonly canControl: boolean;
}
export declare function functionalBlockFromElementInfo(info: FunctionalElementInfoLike): FunctionalBlockInfo;
export interface FunctionalController {
    readonly ref: BlockReference;
    readonly groups: readonly {
        readonly targetType: number;
        readonly targets: readonly BlockReference[];
    }[];
}
export interface BlueprintControllerLike {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly groups: readonly {
        readonly type: number;
        readonly targets: readonly {
            readonly x: number;
            readonly y: number;
            readonly z: number;
        }[];
    }[];
}
/** Native blueprint logic uses the same +16 storage origin as segment cells; no scene offset is added. */
export declare function functionalControllersFromBlueprint(entityId: string, controllers: readonly BlueprintControllerLike[]): FunctionalController[];
export interface FunctionalSystem {
    readonly controller: BlockReference;
    readonly type: number;
    readonly members: readonly BlockReference[];
}
export declare function buildFunctionalMap(document: InspectionDocument, definitions: ReadonlyMap<number, FunctionalBlockInfo>, controllers: readonly FunctionalController[]): {
    source: string;
    categories: Map<"core" | "energy" | "propulsion" | "shields" | "weapons" | "logistics" | "docking" | "logic" | "lighting" | "support" | "other", BlockReference[]>;
    systems: FunctionalSystem[];
    relations: InspectionRelation[];
    unlinked: BlockReference[];
    diagnostics: InspectionDiagnostic[];
};
//# sourceMappingURL=functional.d.ts.map