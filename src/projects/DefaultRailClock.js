/** @fileoverview Default rail-clock project, decoded from the supplied native template. */
'use strict';
import {arrangeParallel} from '../commands/ParallelBranches.js';
import {LogicDocument} from '../model/LogicDocument.js';
/** @type {import('../model/LogicDocument.js').LogicSnapshot} */
const snapshot={
  "format": "starmade-logic",
  "schemaVersion": 1,
  "name": "Rail clock",
  "profile": "starmade-open-e5a3b49",
  "templateVersion": 5,
  "nextId": 69,
  "bounds": {
    "min": {
      "x": 49,
      "y": 20,
      "z": 24
    },
    "max": {
      "x": 54,
      "y": 20,
      "z": 27
    }
  },
  "blocks": [
    {
      "id": "n1",
      "position": {
        "x": 1,
        "y": 0,
        "z": 0
      },
      "type": 672,
      "hp": 25,
      "active": false,
      "orientation": 1,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 0,
        "y": 0
      }
    },
    {
      "id": "n2",
      "position": {
        "x": 2,
        "y": 0,
        "z": 0
      },
      "type": 407,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 210,
        "y": 0
      }
    },
    {
      "id": "n3",
      "position": {
        "x": 3,
        "y": 0,
        "z": 0
      },
      "type": 407,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 420,
        "y": 0
      }
    },
    {
      "id": "n4",
      "position": {
        "x": 4,
        "y": 0,
        "z": 0
      },
      "type": 407,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 630,
        "y": 0
      }
    },
    {
      "id": "n5",
      "position": {
        "x": 5,
        "y": 0,
        "z": 0
      },
      "type": 407,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 840,
        "y": 0
      }
    },
    {
      "id": "n6",
      "position": {
        "x": 0,
        "y": 0,
        "z": 1
      },
      "type": 662,
      "hp": 100,
      "active": false,
      "orientation": 13,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1050,
        "y": 0
      }
    },
    {
      "id": "n7",
      "position": {
        "x": 1,
        "y": 0,
        "z": 1
      },
      "type": 662,
      "hp": 100,
      "active": false,
      "orientation": 14,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1260,
        "y": 0
      }
    },
    {
      "id": "n8",
      "position": {
        "x": 2,
        "y": 0,
        "z": 1
      },
      "type": 410,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1470,
        "y": 0
      }
    },
    {
      "id": "n9",
      "position": {
        "x": 3,
        "y": 0,
        "z": 1
      },
      "type": 410,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 0,
        "y": 115
      }
    },
    {
      "id": "n10",
      "position": {
        "x": 4,
        "y": 0,
        "z": 1
      },
      "type": 410,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 210,
        "y": 115
      }
    },
    {
      "id": "n11",
      "position": {
        "x": 5,
        "y": 0,
        "z": 1
      },
      "type": 410,
      "hp": 15,
      "active": true,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 420,
        "y": 115
      }
    },
    {
      "id": "n12",
      "position": {
        "x": 0,
        "y": 0,
        "z": 2
      },
      "type": 662,
      "hp": 100,
      "active": false,
      "orientation": 12,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 630,
        "y": 115
      }
    },
    {
      "id": "n13",
      "position": {
        "x": 1,
        "y": 0,
        "z": 2
      },
      "type": 662,
      "hp": 100,
      "active": false,
      "orientation": 15,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 840,
        "y": 115
      }
    },
    {
      "id": "n14",
      "position": {
        "x": 2,
        "y": 0,
        "z": 2
      },
      "type": 666,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1050,
        "y": 115
      }
    },
    {
      "id": "n15",
      "position": {
        "x": 3,
        "y": 0,
        "z": 2
      },
      "type": 666,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1260,
        "y": 115
      }
    },
    {
      "id": "n16",
      "position": {
        "x": 4,
        "y": 0,
        "z": 2
      },
      "type": 666,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1470,
        "y": 115
      }
    },
    {
      "id": "n17",
      "position": {
        "x": 5,
        "y": 0,
        "z": 2
      },
      "type": 666,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 0,
        "y": 230
      }
    },
    {
      "id": "n18",
      "position": {
        "x": 2,
        "y": 0,
        "z": 3
      },
      "type": 409,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 210,
        "y": 230
      }
    },
    {
      "id": "n19",
      "position": {
        "x": 3,
        "y": 0,
        "z": 3
      },
      "type": 409,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 420,
        "y": 230
      }
    },
    {
      "id": "n20",
      "position": {
        "x": 4,
        "y": 0,
        "z": 3
      },
      "type": 409,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 630,
        "y": 230
      }
    },
    {
      "id": "n21",
      "position": {
        "x": 5,
        "y": 0,
        "z": 3
      },
      "type": 409,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 840,
        "y": 230
      }
    },
    {
      "id": "n22",
      "position": {
        "x": 0,
        "y": 0,
        "z": 0
      },
      "type": 405,
      "hp": 15,
      "active": false,
      "orientation": 0,
      "extra": 0,
      "label": "",
      "layout": {
        "x": 1050,
        "y": 230
      }
    }
  ],
  "connections": [
    {
      "id": "n23",
      "target": {
        "x": 4,
        "y": 0,
        "z": 2
      },
      "controllers": [
        {
          "id": "n24",
          "position": {
            "x": 4,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n25",
      "target": {
        "x": 5,
        "y": 0,
        "z": 3
      },
      "controllers": [
        {
          "id": "n26",
          "position": {
            "x": 0,
            "y": 0,
            "z": 1
          }
        },
        {
          "id": "n27",
          "position": {
            "x": 5,
            "y": 0,
            "z": 2
          }
        }
      ]
    },
    {
      "id": "n28",
      "target": {
        "x": 5,
        "y": 0,
        "z": 2
      },
      "controllers": [
        {
          "id": "n29",
          "position": {
            "x": 5,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n30",
      "target": {
        "x": 0,
        "y": 0,
        "z": 1
      },
      "controllers": [
        {
          "id": "n31",
          "position": {
            "x": 1,
            "y": 0,
            "z": 0
          }
        }
      ]
    },
    {
      "id": "n32",
      "target": {
        "x": 4,
        "y": 0,
        "z": 1
      },
      "controllers": [
        {
          "id": "n33",
          "position": {
            "x": 2,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n34",
      "target": {
        "x": 1,
        "y": 0,
        "z": 2
      },
      "controllers": [
        {
          "id": "n35",
          "position": {
            "x": 1,
            "y": 0,
            "z": 0
          }
        }
      ]
    },
    {
      "id": "n36",
      "target": {
        "x": 5,
        "y": 0,
        "z": 0
      },
      "controllers": [
        {
          "id": "n37",
          "position": {
            "x": 3,
            "y": 0,
            "z": 1
          }
        }
      ]
    },
    {
      "id": "n38",
      "target": {
        "x": 4,
        "y": 0,
        "z": 0
      },
      "controllers": [
        {
          "id": "n39",
          "position": {
            "x": 2,
            "y": 0,
            "z": 1
          }
        }
      ]
    },
    {
      "id": "n40",
      "target": {
        "x": 2,
        "y": 0,
        "z": 2
      },
      "controllers": [
        {
          "id": "n41",
          "position": {
            "x": 2,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n42",
      "target": {
        "x": 3,
        "y": 0,
        "z": 2
      },
      "controllers": [
        {
          "id": "n43",
          "position": {
            "x": 3,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n44",
      "target": {
        "x": 4,
        "y": 0,
        "z": 3
      },
      "controllers": [
        {
          "id": "n45",
          "position": {
            "x": 0,
            "y": 0,
            "z": 2
          }
        },
        {
          "id": "n46",
          "position": {
            "x": 4,
            "y": 0,
            "z": 2
          }
        }
      ]
    },
    {
      "id": "n47",
      "target": {
        "x": 3,
        "y": 0,
        "z": 0
      },
      "controllers": [
        {
          "id": "n48",
          "position": {
            "x": 5,
            "y": 0,
            "z": 1
          }
        }
      ]
    },
    {
      "id": "n49",
      "target": {
        "x": 2,
        "y": 0,
        "z": 1
      },
      "controllers": [
        {
          "id": "n50",
          "position": {
            "x": 4,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n51",
      "target": {
        "x": 5,
        "y": 0,
        "z": 1
      },
      "controllers": [
        {
          "id": "n52",
          "position": {
            "x": 3,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n53",
      "target": {
        "x": 3,
        "y": 0,
        "z": 1
      },
      "controllers": [
        {
          "id": "n54",
          "position": {
            "x": 5,
            "y": 0,
            "z": 3
          }
        }
      ]
    },
    {
      "id": "n55",
      "target": {
        "x": 2,
        "y": 0,
        "z": 0
      },
      "controllers": [
        {
          "id": "n56",
          "position": {
            "x": 4,
            "y": 0,
            "z": 1
          }
        }
      ]
    },
    {
      "id": "n57",
      "target": {
        "x": 1,
        "y": 0,
        "z": 1
      },
      "controllers": [
        {
          "id": "n58",
          "position": {
            "x": 1,
            "y": 0,
            "z": 0
          }
        }
      ]
    },
    {
      "id": "n59",
      "target": {
        "x": 3,
        "y": 0,
        "z": 3
      },
      "controllers": [
        {
          "id": "n60",
          "position": {
            "x": 1,
            "y": 0,
            "z": 2
          }
        },
        {
          "id": "n61",
          "position": {
            "x": 3,
            "y": 0,
            "z": 2
          }
        }
      ]
    },
    {
      "id": "n62",
      "target": {
        "x": 2,
        "y": 0,
        "z": 3
      },
      "controllers": [
        {
          "id": "n63",
          "position": {
            "x": 1,
            "y": 0,
            "z": 1
          }
        },
        {
          "id": "n64",
          "position": {
            "x": 2,
            "y": 0,
            "z": 2
          }
        }
      ]
    },
    {
      "id": "n65",
      "target": {
        "x": 0,
        "y": 0,
        "z": 2
      },
      "controllers": [
        {
          "id": "n66",
          "position": {
            "x": 1,
            "y": 0,
            "z": 0
          }
        }
      ]
    },
    {
      "id": "n67",
      "target": {
        "x": 0,
        "y": 0,
        "z": 0
      },
      "controllers": [
        {
          "id": "n68",
          "position": {
            "x": 1,
            "y": 0,
            "z": 0
          }
        }
      ]
    }
  ],
  "texts": [],
  "filters": [],
  "production": [],
  "productionLimits": [],
  "fillUpFilters": []
};
/** @returns {LogicDocument} Fresh, editable default rail-clock document. */
export function defaultRailClock(){return arrangeParallel(new LogicDocument(snapshot));}
