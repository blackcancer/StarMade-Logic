/** Current game fleet command ordinals. */
export const FLEET_COMMAND_TYPES = [
    'IDLE',
    'MOVE_FLEET',
    'PATROL_FLEET',
    'TRADE_FLEET_NPC',
    'TRADE_FLEET_ACTIVE',
    'TRADE_FLEET_WAITING',
    'FLEET_ATTACK',
    'FLEET_DEFEND',
    'ESCORT',
    'REPAIR',
    'STANDOFF',
    'RECON_FLEET',
    'SENTRY_FORMATION',
    'SENTRY',
    'FLEET_IDLE_FORMATION',
    'CALL_TO_CARRIER',
    'MINE_IN_SECTOR',
    'CLOAK',
    'UNCLOAK',
    'JAM',
    'UNJAM',
    'ACTIVATE_REMOTE',
    'INTERDICT',
    'STOP_INTERDICT'
];
/** Historical SDK command ordinals, not a certification of a game version. */
export const LEGACY_FLEET_COMMAND_TYPES = [
    'IDLE',
    'MOVE_FLEET',
    'PATROL_FLEET',
    'TRADE_FLEET',
    'REPAIR_FLEET',
    'FLEET_ATTACK',
    'FLEET_DEFEND',
    'ESCORT',
    'REPAIR',
    'ARTILLERY',
    'SENTRY_FORMATION',
    'SENTRY',
    'FLEET_IDLE_FORMATION',
    'CALL_TO_CARRIER',
    'MINE_IN_SECTOR',
    'CLOAK',
    'UNCLOAK',
    'JAM',
    'UNJAM',
    'ACTIVATE_REMOTE',
    'INTERDICT',
    'STOP_INTERDICT'
];
/** Current game sector ordinals. */
export const SECTOR_TYPES = [
    'SPACE_STATION',
    'ASTEROID',
    'PLANET',
    'MAIN',
    'SUN',
    'BLACK_HOLE',
    'VOID',
    'LOW_ASTEROID',
    'GIANT',
    'DOUBLE_STAR'
];
/** Historical SDK sector ordinals. */
export const LEGACY_SECTOR_TYPES = [
    'SPACE_STATION',
    'ASTEROID',
    'PLANET',
    'GAS_PLANET',
    'MAIN',
    'SUN',
    'BLACK_HOLE',
    'VOID',
    'LOW_ASTEROID',
    'GIANT',
    'DOUBLE_STAR'
];
/** Current game planet ordinals. */
export const PLANET_TYPES = [
    'MARS',
    'EARTH',
    'DESERT',
    'PURPLE',
    'ICE'
];
/** Historical SDK planet labels. */
export const LEGACY_PLANET_TYPES = [
    'ICE',
    'DESERT',
    'TERRAN',
    'GAS_GIANT',
    'TOXIC',
    'LAVA',
    'BARREN'
];
/** Select a contract explicitly; never guess a profile from ambiguous ordinals. */
export function getDatabaseProfile(profile = 'current') {
    if (profile === 'current')
        return { fleetCommands: FLEET_COMMAND_TYPES, sectorTypes: SECTOR_TYPES, planetTypes: PLANET_TYPES, rawDeflate: false };
    if (profile === 'legacy-sdk')
        return { fleetCommands: LEGACY_FLEET_COMMAND_TYPES, sectorTypes: LEGACY_SECTOR_TYPES, planetTypes: LEGACY_PLANET_TYPES, rawDeflate: true };
    throw new RangeError(`Unknown database profile: ${profile}`);
}
