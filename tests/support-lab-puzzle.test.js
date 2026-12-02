const test = require("node:test");
const assert = require("node:assert/strict");
const cases = require("../support-lab/cases.js");
const bank = require("../support-lab/puzzle-bank.js");
const { checkPuzzle } = require("../support-lab/puzzle.js");

test("each existing case has a solvable dispatch puzzle with distinct choices", () => {
  assert.deepEqual(Object.keys(bank), cases.map(scenario => scenario.id));
  for (const [id, puzzle] of Object.entries(bank)) {
    const options = new Set(puzzle.tiles.map(([key]) => key));
    assert.equal(options.size, puzzle.tiles.length, id);
    assert.ok(puzzle.hint && puzzle.explanation, id);
    assert.ok(puzzle.answer.every(choice => options.has(choice)), id);
    assert.ok(checkPuzzle(puzzle, puzzle.answer), id);
    assert.equal(checkPuzzle(puzzle, puzzle.answer.slice(1)), false, id);
    const reversed = [...puzzle.answer].reverse();
    assert.equal(checkPuzzle(puzzle, reversed), puzzle.mode === "select", id);
    const duplicated = Array(puzzle.answer.length).fill(puzzle.answer[0]);
    assert.equal(checkPuzzle(puzzle, duplicated), false, id);
    if (puzzle.mode === "match") assert.equal(puzzle.fields.length, puzzle.answer.length, id);
  }
});

test("report puzzles reject similar workload names, stale dates, and the wrong alert level", () => {
  assert.equal(checkPuzzle(bank["monde-daily"], ["near-name", "orders-warning"]), false);
  assert.equal(checkPuzzle(bank["monde-daily"], ["payroll-warning", "orders-warning"]), false);
  assert.equal(checkPuzzle(bank["monde-monthly"], ["archive-old", "orders"]), false);
  assert.equal(checkPuzzle(bank["monde-monthly"], ["archive-short", "orders"]), false);
  assert.equal(checkPuzzle(bank["monde-monthly"], ["archive-alias", "orders"]), false);
});
