import { DecodeError } from '../core/DecodeError.js';
import { tagModelOptions } from '../core/TagModel.js';
import { SimulationGroup, SimulationState } from '../objects/Simulation.js';
/** Takes a detached DTO snapshot of every modeled group field, including raw extensions. */
function project(group) {
    return { version: group.version, type: group.type, members: group.members, startTime: group.startTime,
        startSector: group.startSector, programId: group.programId, metadata: group.metadata, raw: group.toTag() };
}
/** Builds a strict domain state from DTO edits, preserving raw group fields and an optional source envelope. */
export function simulationFromFields(file, source, options = {}) {
    if (file.uniqueGroups !== undefined && file.lastUpdate !== undefined && file.uniqueGroups !== file.lastUpdate) {
        throw new DecodeError('E_FORMAT', 'Conflicting uniqueGroups and legacy lastUpdate values');
    }
    const groups = file.groups.map(group => {
        const original = group.raw ? SimulationGroup.fromTag(group.raw, options)
            : new SimulationGroup(group.version, group.type, group.members, group.startTime, group.startSector, group.programId, group.metadata, options);
        return original.with({ version: group.version, type: group.type, members: group.members, startTime: group.startTime,
            startSector: group.startSector, programId: group.programId, metadata: group.metadata ?? original.metadata });
    });
    const baseline = source ?? (file.rootTag ? SimulationState.fromTag(file.rootTag, options) : new SimulationState(0, [], 0n, options));
    return baseline.with({ version: file.version, groups, uniqueGroups: file.uniqueGroups ?? file.lastUpdate ?? 0n });
}
/** Parses strictly with caller-selected limits, retaining compression/version/trailing bytes and detached DTO data. */
export function parseSim(data, options = {}) {
    let source = SimulationState.fromBuffer(data, options);
    const local = tagModelOptions(options);
    const result = { version: source.version, groups: source.groups.map(project), uniqueGroups: source.uniqueGroups };
    Object.defineProperties(result, {
        lastUpdate: { enumerable: true, get: () => result.uniqueGroups, set: (value) => { result.uniqueGroups = value; } },
        simulation: {
            enumerable: true,
            get: () => simulationFromFields(result, source, local),
            set: (value) => {
                if (!(value instanceof SimulationState))
                    throw new DecodeError('E_FORMAT', 'Simulation snapshot must be a SimulationState');
                source = value;
                result.version = value.version;
                result.groups = value.groups.map(project);
                result.uniqueGroups = value.uniqueGroups;
            },
        },
        rootTag: { enumerable: true, get: () => simulationFromFields(result, source, local).toTag() },
    });
    return result;
}
