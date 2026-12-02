const test = require("node:test");
const assert = require("node:assert/strict");
const cases = require("../support-lab/cases.js");
const bank = require("../support-lab/puzzle-bank.js");
const { checks, chronologicalIds, accountMatches, newestAlert, queueLane } = require("../support-lab/mission-rules.js");

test("each case has a different simulation with a hint and explanation", () => {
  assert.deepEqual(Object.keys(bank), cases.map(scenario => scenario.id));
  assert.equal(new Set(Object.values(bank).map(game => game.mode)).size, cases.length);
  for (const game of Object.values(bank)) {
    assert.ok(game.hint && game.explanation);
    assert.equal(typeof checks[game.mode], "function");
  }
});

test("the shift terminal handles midnight rollover and identifies the current request", () => {
  const game = bank["planned-health-check"];
  assert.deepEqual(chronologicalIds(game.events), ["L9", "L3", "L2", "L4", "L7"]);
  assert.equal(checks.timeline(game, { order: "l9, l3 l2 L4 L7", opening: "L7" }), "");
  assert.ok(checks.timeline(game, { order: "L9 L2 L3 L4 L7", opening: "L7" }));
  assert.ok(checks.timeline(game, { order: "L9 L3 L2 L4 L7", opening: "L4" }));
});

test("account resolution requires the full workload and department despite identical display names", () => {
  const game = bank["zoho-account-lookup"];
  const filters = { name: "Harborline Retail", layout: "SANDZ", workload: "hbr-retail-app01" };
  assert.equal(accountMatches(game.accounts, { ...filters, workload: "" }).length, 3);
  assert.deepEqual(accountMatches(game.accounts, filters).map(account => account.id), ["AC-184"]);
  assert.equal(checks.lookup(game, { filters, selected: "AC-184" }), "");
  assert.ok(checks.lookup(game, { filters: { ...filters, layout: "" }, selected: "AC-184" }));
  assert.ok(checks.lookup(game, { filters: { ...filters, workload: "HBR-RETAIL-APP01-DR" }, selected: "AC-207" }));
});

test("the diagnostic budget needs all three views and a supported handoff", () => {
  const game = bank["veeam-offload"];
  const views = new Set(game.required);
  const fields = ["capacity", "two", "unknown"];
  assert.equal(checks.triage(game, { views, fields }), "");
  assert.match(checks.triage(game, { views: new Set(["retention", "capacity", "impact"]), fields }), /budget is spent/);
  assert.ok(checks.triage(game, { views, fields: ["capacity", "two", "down"] }));
});

test("the RackWare traces distinguish the failing and successful file systems", () => {
  const game = bank["rackware-sync"];
  const [failed, passed] = game.routes.map(route => route.answer);
  assert.equal(checks.trace(game, [failed, passed]), "");
  for (const path of [failed, passed]) {
    path.slice(1).forEach((id, index) => assert.ok(game.nodes[path[index]].next.includes(id)));
  }
  assert.ok(checks.trace(game, [passed, failed]));
  assert.ok(checks.trace(game, [["source", "c-delta", "network"], passed]));
});

test("the scheduler verifies the time limit and the order of onsite activities", () => {
  const game = bank["onsite-pos"];
  assert.equal(checks.schedule(game, game.answer), "");
  assert.match(checks.schedule(game, [...game.answer, "pack"]), /overruns/);
  assert.ok(checks.schedule(game, ["check-in", "setup", "test", "cables"]));
});

test("the alert join uses the same site and severity and prefers the newest eligible alert", () => {
  const game = bank["monde-daily"];
  assert.equal(newestAlert(game.vpgs[0], game.alerts), "a4");
  const joins = { payroll: "a4", orders: "a2", archive: "none" };
  assert.equal(checks.join(game, joins), "");
  for (const alert of ["a1", "a3", "a5", "a7", "a8"]) assert.ok(checks.join(game, { ...joins, payroll: alert }));
  assert.ok(checks.join(game, { ...joins, archive: "a6" }));
});

test("the PDF audit permits either correct copy and queues only missing reports", () => {
  const game = bank["monde-monthly"];
  const status = { r1: "aside", r2: "accept", r3: "aside", r4: "accept", r5: "aside", r6: "aside" };
  const retry = new Set(["Archive-LAB"]);
  assert.equal(checks.audit(game, { status, retry }), "");
  assert.equal(checks.audit(game, { status: { ...status, r2: "aside", r5: "accept" }, retry }), "");
  assert.match(checks.audit(game, { status: { ...status, r5: "accept" }, retry }), /duplicate/);
  for (const invalid of ["r1", "r3", "r6"]) {
    assert.match(checks.audit(game, { status: { ...status, [invalid]: "accept" }, retry }), /wrong VPG/);
  }
  assert.ok(checks.audit(game, { status, retry: new Set(["Payroll-LAB"]) }));
});

test("the next shift recalculates due buckets and uses verified closure dates", () => {
  const game = bank["viber-followup"];
  const before = { "900072": "overdue", "900073": "verify", "900074": "near", "900075": "open", "900076": "near" };
  const after = { "900072": "closed", "900073": "archive", "900074": "near", "900075": "near", "900076": "overdue" };
  assert.equal(checks.queue(game.snapshots[0], before), "");
  assert.equal(checks.queue(game.snapshots[1], after), "");
  assert.ok(checks.queue(game.snapshots[1], before));
  const cutoff = { due: "2026-12-05T10:00:00+08:00", status: "Open" };
  assert.equal(queueLane(cutoff, game.snapshots[0]), "near");
});
