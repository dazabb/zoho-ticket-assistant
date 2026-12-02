const test = require("node:test");
const assert = require("node:assert/strict");
const { layouts, walkableDecks, readyForDispatch } = require("../support-lab/arcade-levels.js");
const { createPlayer, advance, withinReach } = require("../support-lab/arcade.js");
const cases = require("../support-lab/cases.js");

function findRoute(start, target, room, flags) {
  const decks = walkableDecks(room, flags);
  const queue = [start];
  const visited = new Set();
  for (let index = 0; index < queue.length; index++) {
    const player = queue[index];
    if (withinReach(player, target, 12)) return player;
    for (const direction of [-1, 0, 1]) {
      for (const jump of player.grounded ? [false, true] : [false]) {
        const next = { ...player };
        for (let tick = 0; tick < 6; tick++) {
          if (!advance(next, decks, direction, jump && tick === 0, 1 / 60, room.start)) break;
        }
        const key = [Math.round(next.x / 3), Math.round(next.y / 3), Math.round(next.vy / 15), next.grounded].join(",");
        if (visited.has(key)) continue;
        visited.add(key);
        queue.push(next);
      }
    }
  }
}

test("all eight routes have distinct maps, scenery, and a reachable sequence of tasks", () => {
  assert.deepEqual(Object.keys(layouts), cases.map(scenario => scenario.id));
  assert.equal(new Set(Object.values(layouts).map(room => room.scene)).size, cases.length);
  assert.equal(new Set(Object.values(layouts).map(room => JSON.stringify(room.decks))).size, cases.length);
  for (const scenario of cases) {
    const room = layouts[scenario.id];
    assert.deepEqual(room.stations.map(station => station.clue).sort((a,b) => a-b), scenario.evidence.map((_,i) => i));
    const [firstAction, secondAction] = room.actions || [];
    const [firstClue, ...otherClues] = room.stations;
    const targets = [firstClue, firstAction, ...otherClues, secondAction?.flag ? secondAction : null, room.exit].filter(Boolean);
    let player = createPlayer(room.start);
    const flags = new Set();
    for (const target of targets) {
      player = findRoute(player, target, room, flags);
      assert.ok(player, scenario.id + " can reach " + JSON.stringify(target));
      if (target.needs) assert.ok(flags.has(target.needs));
      if (target.flag) flags.add(target.flag);
      if (target.to) player = createPlayer(target.to);
    }
    assert.ok(readyForDispatch(room, room.stations.length, flags));
    assert.equal(readyForDispatch(room, room.stations.length - 1, flags), false);
  }
});

test("the badge bridge and lift are necessary on foot, and POS delivery is required", () => {
  const directory = layouts["zoho-account-lookup"];
  assert.equal(findRoute(createPlayer(directory.start), directory.exit, directory, new Set()), undefined);
  assert.ok(findRoute(createPlayer(directory.start), directory.exit, directory, new Set(["bridge"])));
  assert.equal(readyForDispatch(directory, 3, new Set()), false);
  const racks = layouts["veeam-offload"];
  assert.equal(findRoute(createPlayer(racks.start), racks.stations[1], racks, new Set()), undefined);
  assert.ok(findRoute(createPlayer(racks.actions[0].to), racks.stations[1], racks, new Set()));
  const workshop = layouts["onsite-pos"];
  assert.equal(readyForDispatch(workshop, 3, new Set(["pickup"])), false);
  assert.equal(readyForDispatch(workshop, 3, new Set(["pickup", "delivery"])), true);
});

test("jump reaches a shelf and falling resets to that room's starting position", () => {
  const room = layouts["monde-monthly"];
  const station = room.stations[2];
  const player = createPlayer({ x: station.x, y: 204 });
  assert.equal(withinReach(player, station), false);
  advance(player, room.decks, 0, true, 1 / 60, room.start);
  for (let tick = 0; tick < 45; tick++) advance(player, room.decks, 0, false, 1 / 60, room.start);
  assert.equal(withinReach(player, station), true);
  const falling = createPlayer({ x: 120, y: 254 });
  assert.equal(advance(falling, room.decks, 0, false, 1 / 60, room.start), false);
  assert.deepEqual(falling, createPlayer(room.start));
});
