/** @fileoverview Installation-derived block/face bindings. See matching JSON provenance. */
export const BLOCK_VISUAL_CATALOGUE = {
  "schemaVersion": 1,
  "profile": "supplied-installation-2026-09-20",
  "source": {
    "file": "StarMade.zip",
    "configPath": "StarMade/data/config/BlockConfig.xml",
    "configSha256": "b2895b633c3045250a93cfda480b27e7163d6544aeba1f1cfec7dbc97fb79d3e",
    "typesPath": "StarMade/data/config/BlockTypes.properties",
    "typesSha256": "fa60bd383830325b9194efdc529c395631ecb0bc7d51a27b36d2800bb8dd558e"
  },
  "stateRule": {
    "active": "baseTextureId",
    "inactive": "baseTextureId + 1 only when hasActivationTexture is true",
    "reference": "blackcancer/StarMade-3D@237f95687c6fac468728c71240ca300243bc2db0/src/starmade/blockConfig.ts#resolveStarMadeBlockTextureId"
  },
  "blocks": [
    {
      "type": 120,
      "typeName": "STORAGE",
      "name": "Storage Unit",
      "textureIds": [
        426,
        342,
        341,
        341,
        342,
        342
      ],
      "hasActivationTexture": false,
      "logicBlock": false
    },
    {
      "type": 346,
      "typeName": "PUBLIC_PERMISSION_MODULE",
      "name": "Public Permission Module",
      "textureIds": [
        596,
        596,
        596,
        596,
        596,
        596
      ],
      "hasActivationTexture": false,
      "logicBlock": false
    },
    {
      "type": 399,
      "typeName": "SMALL_BUTTON",
      "name": "Small Button",
      "textureIds": [
        444,
        444,
        444,
        444,
        444,
        444
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 405,
      "typeName": "ACTIVATION_MODULE",
      "name": "Activation Module",
      "textureIds": [
        427,
        427,
        427,
        427,
        427,
        427
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 406,
      "typeName": "SIGNAL_DELAY_NON_REPEATING",
      "name": "Signal (Delay-Non-Repeating)",
      "textureIds": [
        439,
        439,
        439,
        439,
        439,
        439
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 407,
      "typeName": "DELAY_SIGNAL",
      "name": "DELAY-Signal",
      "textureIds": [
        439,
        439,
        439,
        439,
        439,
        439
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 408,
      "typeName": "AND_SIGNAL",
      "name": "AND-Signal",
      "textureIds": [
        437,
        437,
        437,
        437,
        437,
        437
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 409,
      "typeName": "OR_SIGNAL",
      "name": "OR-Signal",
      "textureIds": [
        435,
        435,
        435,
        435,
        435,
        435
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 410,
      "typeName": "NOT_SIGNAL",
      "name": "NOT-Signal",
      "textureIds": [
        433,
        433,
        433,
        433,
        433,
        433
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 412,
      "typeName": "TRIGGER_STEP_ON",
      "name": "Trigger (Step On)",
      "textureIds": [
        429,
        429,
        429,
        429,
        429,
        429
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 413,
      "typeName": "TRIGGER_AREA_CONTROLLER",
      "name": "Trigger (Area) Controller",
      "textureIds": [
        432,
        432,
        432,
        432,
        432,
        432
      ],
      "hasActivationTexture": false,
      "logicBlock": false
    },
    {
      "type": 479,
      "typeName": "DISPLAY_MODULE",
      "name": "Display Module",
      "textureIds": [
        377,
        377,
        377,
        377,
        377,
        377
      ],
      "hasActivationTexture": false,
      "logicBlock": false
    },
    {
      "type": 666,
      "typeName": "BUTTON",
      "name": "Button",
      "textureIds": [
        443,
        443,
        443,
        443,
        443,
        443
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 667,
      "typeName": "FLIP_FLOP",
      "name": "Flip Flop",
      "textureIds": [
        441,
        441,
        441,
        441,
        441,
        441
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 668,
      "typeName": "WIRELESS_LOGIC_MODULE",
      "name": "Wireless Logic Module",
      "textureIds": [
        445,
        445,
        445,
        445,
        445,
        445
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 670,
      "typeName": "INNER_SHIP_REMOTE",
      "name": "Inner Ship Remote",
      "textureIds": [
        516,
        516,
        516,
        516,
        516,
        516
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 936,
      "typeName": "FACTION_PERMISSION_MODULE",
      "name": "Faction Permission Module",
      "textureIds": [
        595,
        595,
        595,
        595,
        595,
        595
      ],
      "hasActivationTexture": false,
      "logicBlock": false
    },
    {
      "type": 975,
      "typeName": "BLUE_CONSOLE",
      "name": "Blue Console",
      "textureIds": [
        27,
        377,
        377,
        377,
        377,
        377
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 979,
      "typeName": "RANDOMIZER",
      "name": "Randomizer",
      "textureIds": [
        612,
        612,
        612,
        612,
        612,
        612
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    },
    {
      "type": 980,
      "typeName": "SENSOR",
      "name": "Sensor",
      "textureIds": [
        614,
        614,
        614,
        614,
        614,
        614
      ],
      "hasActivationTexture": false,
      "logicBlock": false
    },
    {
      "type": 993,
      "typeName": "SMALL_ACTIVATOR",
      "name": "Small Activator",
      "textureIds": [
        428,
        428,
        428,
        428,
        428,
        428
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1028,
      "typeName": "BLUE_CONSOLE_INNER_CORNER",
      "name": "Blue Console Inner Corner",
      "textureIds": [
        27,
        27,
        27,
        27,
        27,
        27
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1029,
      "typeName": "BLUE_CONSOLE_OUTER_CORNER",
      "name": "Blue Console Outer Corner",
      "textureIds": [
        27,
        27,
        27,
        27,
        27,
        27
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1030,
      "typeName": "RED_CONSOLE",
      "name": "Red Console",
      "textureIds": [
        276,
        276,
        276,
        276,
        276,
        276
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1038,
      "typeName": "RED_CONSOLE_INNER_CORNER",
      "name": "Red Console Inner Corner",
      "textureIds": [
        276,
        276,
        276,
        276,
        276,
        276
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1039,
      "typeName": "RED_CONSOLE_OUTER_CORNER",
      "name": "Red Console Outer Corner",
      "textureIds": [
        276,
        276,
        276,
        276,
        276,
        276
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1040,
      "typeName": "ORANGE_CONSOLE",
      "name": "Orange Console",
      "textureIds": [
        456,
        456,
        456,
        456,
        456,
        456
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1041,
      "typeName": "ORANGE_CONSOLE_INNER_CORNER",
      "name": "Orange Console Inner Corner",
      "textureIds": [
        456,
        456,
        456,
        456,
        456,
        456
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1051,
      "typeName": "ORANGE_CONSOLE_OUTER_CORNER",
      "name": "Orange Console Outer Corner",
      "textureIds": [
        456,
        456,
        456,
        456,
        456,
        456
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1052,
      "typeName": "GREEN_CONSOLE",
      "name": "Green Console",
      "textureIds": [
        552,
        552,
        552,
        552,
        552,
        552
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1053,
      "typeName": "GREEN_CONSOLE_INNER_CORNER",
      "name": "Green Console Inner Corner",
      "textureIds": [
        552,
        552,
        552,
        552,
        552,
        552
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1054,
      "typeName": "GREEN_CONSOLE_OUTER_CORNER",
      "name": "Green Console Outer Corner",
      "textureIds": [
        552,
        552,
        552,
        552,
        552,
        552
      ],
      "hasActivationTexture": false,
      "logicBlock": true
    },
    {
      "type": 1286,
      "typeName": "LOGIC_BEAM",
      "name": "Logic Beam",
      "textureIds": [
        798,
        796,
        800,
        800,
        796,
        796
      ],
      "hasActivationTexture": true,
      "logicBlock": true
    }
  ]
};
