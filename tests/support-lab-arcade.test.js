const test = require("node:test");
const assert = require("node:assert/strict");
const { layouts, dispatch, createPlayer, advance, withinReach } = require("../support-lab/arcade.js");
const cases = require("../support-lab/cases.js");

function findRoute(start, target, decks) {
  const queue = [start];
  const visited = new Set();
  for (let index = 0; index < queue.length; index++) {
    const player = queue[index];
    if (withinReach(player, target, 14)) return player;
    for (const direction of [-1, 0, 1]) {
      for (const jump of player.grounded ? [false, true] : [false]) {
        const next = { ...player };
        for (let tick = 0; tick < 6; tick++) {
          if (!advance(next, decks, direction, jump && tick === 0, 1 / 60)) break;
        }
        const key = [Math.round(next.x / 3), Math.round(next.y / 3), Math.round(next.vy / 15), next.grounded].join(",");
        if (visited.has(key)) continue;
        visited.add(key);
        queue.push(next);
      }
    }
  }
}

test("every case allows the player to reach every clue and dispatch", () => {
  for (const scenario of cases) {
    const room = layouts[scenario.area];
    assert.ok(room.stations.length >= scenario.evidence.length);
    const targets = [...room.stations.slice(0, scenario.evidence.length), dispatch];
    let player = createPlayer();
    for (const target of targets) {
      player = findRoute(player, target, room.decks);
      assert.ok(player, scenario.id + " can reach " + JSON.stringify(target));
    }
  }
});

test("jump lands on a platform, and walking off a gap respawns at the entrance", () => {
  const room = layouts["Incident triage"];
  const station = room.stations[0];
  const player = { ...createPlayer(), x: station.x };
  assert.equal(withinReach(player, station), false);
  advance(player, room.decks, 0, true, 1 / 60);
  assert.equal(player.grounded, false);
  for (let tick = 0; tick < 45; tick++) advance(player, room.decks, 0, false, 1 / 60);
  assert.equal(withinReach(player, station), true);
  const falling = { ...createPlayer(), x: 158 };
  let alive = true;
  for (let tick = 0; tick < 50 && alive; tick++) alive = advance(falling, room.decks, 0, false, 1 / 60);
  assert.equal(alive, false);
  assert.deepEqual(falling, createPlayer());
});
