(function () {
  "use strict";

  const layouts = {
    "planned-health-check": {
      name: "Email archives", scene: "archive", accent: "#ffd293",
      tip: "Read the old email, then jump up the archive shelves to dispatch.",
      start: { x: 25, y: 204 }, exit: { x: 392, y: 96 },
      decks: [[0, 480, 204], [118, 208, 168], [222, 316, 132], [333, 445, 96]],
      stations: [{ x: 82, y: 204, clue: 1 }, { x: 171, y: 168, clue: 2 }, { x: 271, y: 132, clue: 0 }]
    },
    "zoho-account-lookup": {
      name: "Account directory", scene: "directory", accent: "#87fbe1",
      tip: "Scan the badge to open the bridge. The account records are across it.",
      start: { x: 25, y: 204 }, exit: { x: 449, y: 204 },
      decks: [[0, 132, 204], [273, 480, 204], [355, 425, 173]],
      bridge: { flag: "bridge", deck: [132, 273, 204] },
      goal: "bridge", finishHint: "Scan the badge first.",
      stations: [{ x: 60, y: 204, clue: 0 }, { x: 312, y: 204, clue: 1 }, { x: 386, y: 173, clue: 2 }],
      actions: [{ x: 110, y: 204, label: "Scan badge", flag: "bridge", message: "Bridge open. Walk across." }]
    },
    "veeam-offload": {
      name: "Backup server room", scene: "racks", accent: "#ffd26e",
      tip: "Check the first console, then take the lift to the capacity deck.",
      start: { x: 25, y: 204 }, exit: { x: 432, y: 116 },
      decks: [[0, 480, 204], [152, 289, 116], [312, 478, 116]],
      stations: [{ x: 88, y: 204, clue: 0 }, { x: 232, y: 116, clue: 1 }],
      actions: [
        { x: 140, y: 204, label: "Take lift up", to: { x: 173, y: 116 }, message: "On the capacity deck." },
        { x: 173, y: 116, label: "Take lift down", to: { x: 140, y: 204 }, message: "On the server floor." }
      ]
    },
    "rackware-sync": {
      name: "Replication yard", scene: "replication", accent: "#7cf0ff",
      tip: "Cross the upper bridge for one clue. Drop into the lower bay for the other.",
      start: { x: 25, y: 204 }, exit: { x: 448, y: 204 },
      decks: [[0, 141, 204], [182, 320, 213], [361, 480, 204], [95, 203, 166], [215, 321, 130], [337, 433, 165]],
      stations: [{ x: 68, y: 204, clue: 0 }, { x: 266, y: 130, clue: 1 }, { x: 264, y: 213, clue: 2 }]
    },
    "onsite-pos": {
      name: "POS workshop", scene: "workshop", accent: "#f5b4dd",
      tip: "Pick up the demo POS and carry it to the test bench. Find the three job notes on the way.",
      start: { x: 25, y: 204 }, exit: { x: 452, y: 204 },
      decks: [[0, 480, 204], [165, 246, 175], [252, 288, 151]],
      stations: [{ x: 55, y: 204, clue: 0 }, { x: 207, y: 175, clue: 1 }, { x: 324, y: 204, clue: 2 }],
      actions: [
        { x: 112, y: 204, label: "Pick up demo POS", flag: "pickup", message: "POS picked up. Take it to the test bench." },
        { x: 389, y: 204, label: "Set POS on test bench", needs: "pickup", flag: "delivery", message: "POS delivered to the test bench." }
      ],
      goal: "delivery", finishHint: "Deliver the POS to the test bench first."
    },
    "monde-daily": {
      name: "Zerto rooftop", scene: "rooftop", accent: "#d5eeff",
      tip: "Jump up the rooftop steps to reach the report desk at the top.",
      start: { x: 25, y: 204 }, exit: { x: 452, y: 58 },
      decks: [[0, 92, 204], [74, 164, 166], [179, 272, 130], [288, 378, 94], [393, 480, 58]],
      stations: [{ x: 120, y: 166, clue: 0 }, { x: 231, y: 130, clue: 1 }, { x: 334, y: 94, clue: 2 }]
    },
    "monde-monthly": {
      name: "PDF vault", scene: "vault", accent: "#ffe6a3",
      tip: "Read the first file by the entrance, then move left down the shelves.",
      start: { x: 423, y: 73 }, exit: { x: 35, y: 204 },
      decks: [[0, 480, 204], [138, 235, 155], [250, 358, 113], [372, 480, 73]],
      stations: [{ x: 399, y: 73, clue: 0 }, { x: 306, y: 113, clue: 1 }, { x: 175, y: 155, clue: 2 }]
    },
    "viber-followup": {
      name: "Night shift desk", scene: "handover", accent: "#d7b4ff",
      tip: "Check the queue on the right, then bring the update back to dispatch by the entrance.",
      start: { x: 21, y: 204 }, exit: { x: 44, y: 204 },
      decks: [[0, 480, 204], [171, 230, 165], [236, 326, 125], [356, 476, 163]],
      stations: [{ x: 147, y: 204, clue: 0 }, { x: 425, y: 163, clue: 1 }, { x: 280, y: 125, clue: 2 }]
    }
  };

  function walkableDecks(room, flags) {
    return room.bridge && flags.has(room.bridge.flag) ? [...room.decks, room.bridge.deck] : room.decks;
  }

  function readyForDispatch(room, clueCount, flags) {
    return clueCount === room.stations.length && (!room.goal || flags.has(room.goal));
  }

  const levels = { layouts, walkableDecks, readyForDispatch };
  if (typeof module === "object" && module.exports) module.exports = levels;
  else window.SupportLabArcadeLevels = levels;
})();
