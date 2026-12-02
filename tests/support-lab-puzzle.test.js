const test = require("node:test");
const assert = require("node:assert/strict");
const cases = require("../support-lab/cases.js");
const bank = require("../support-lab/puzzle-bank.js");
const { checks } = require("../support-lab/mission-rules.js");

test("every case has its own concise game and an answer explanation", () => {
  assert.deepEqual(Object.keys(bank), cases.map(scenario => scenario.id));
  assert.equal(new Set(Object.values(bank).map(game => game.mode)).size, cases.length);
  for (const game of Object.values(bank)) {
    assert.ok(game.prompt && game.explanation);
    assert.equal(typeof checks[game.mode], "function");
  }
});

test("timeline and work visit check the order; the visit rejects work outside scope", () => {
  const timeline = bank["planned-health-check"];
  const visit = bank["onsite-pos"];
  assert.ok(checks.timeline(timeline, ["restored", "handover", "request"]));
  assert.equal(checks.timeline(timeline, ["handover", "restored", "request"]), false);
  assert.ok(checks.schedule(visit, ["check-in", "setup", "cables", "test"]));
  assert.equal(checks.schedule(visit, ["check-in", "setup", "cables", "old-pos"]), false);
  assert.equal(checks.schedule(visit, ["check-in", "setup", "test", "cables"]), false);
});

test("the account picker checks both the layout and exact workload", () => {
  const game = bank["zoho-account-lookup"];
  assert.ok(checks.lookup(game, "AC-184"));
  assert.equal(checks.lookup(game, "AC-501"), false);
  assert.equal(checks.lookup(game, "AC-207"), false);
});

test("backup views and replication outcomes match the observed evidence", () => {
  const backup = bank["veeam-offload"];
  assert.ok(checks.triage(backup, new Set(["capacity", "history"])));
  assert.equal(checks.triage(backup, new Set(["capacity", "inventory"])), false);
  const rackware = bank["rackware-sync"];
  assert.ok(checks.trace(rackware, ["timeout", "complete"]));
  assert.equal(checks.trace(rackware, ["network", "complete"]), false);
});

test("report practice uses exact alert identity and the report month inside the file", () => {
  const alerts = bank["monde-daily"];
  assert.ok(checks.join(alerts, { payroll: "a4", orders: "a2" }));
  assert.equal(checks.join(alerts, { payroll: "a1", orders: "a2" }), false);
  assert.equal(checks.join(alerts, { payroll: "a3", orders: "a2" }), false);
  const pdf = bank["monde-monthly"];
  assert.ok(checks.audit(pdf, 0));
  assert.equal(checks.audit(pdf, 1), false);
});

test("follow-up uses the deadline and leaves a blank closing date for verification", () => {
  const game = bank["viber-followup"];
  const answers = { "900072": "overdue", "900073": "verify", "900074": "near" };
  assert.ok(checks.queue(game, answers));
  assert.equal(checks.queue(game, { ...answers, "900073": "near" }), false);
});
