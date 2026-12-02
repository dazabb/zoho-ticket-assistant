const test = require("node:test");
const assert = require("node:assert/strict");
const scenarios = require("../support-lab/cases.js");
const { answerDecision, scoreRun, saveResult, restoreProgress, storageKey } = require("../support-lab/game.js");

function play(scenario, choices) {
  const run = { scenario, answers: [] };
  choices.forEach((choice, index) => assert.ok(answerDecision(run, index, choice)));
  return run;
}

function routes(decisions) {
  return decisions.reduce((paths, decision) => paths.flatMap(path =>
    decision.choices.map((_, index) => [...path, index])), [[]]);
}

test("every practice branch has feedback, reaches completion, and scores once per decision", () => {
  assert.equal(scenarios.length, 8);
  assert.equal(new Set(scenarios.map(scenario => scenario.id)).size, scenarios.length);
  for (const scenario of scenarios) {
    assert.ok(scenario.reference);
    assert.ok(scenario.evidence.length >= 2);
    assert.ok(scenario.writing.example);
    assert.ok(scenario.writing.checklist.length >= 3);
    assert.ok(scenario.decisions.length >= 2 && scenario.decisions.length <= 4);
    assert.ok(scenario.decisions.some(decision => decision.choices.some(choice => choice[2])));
    for (const path of routes(scenario.decisions)) {
      const run = play(scenario, path);
      for (const [index, answer] of run.answers.entries()) {
        assert.ok(answer.feedback);
        assert.equal(answer.evidence, scenario.decisions[index].choices[path[index]][2]);
        assert.equal(answerDecision(run, index, path[index]), null);
      }
      assert.equal(path.filter((choice, index) => choice === scenario.decisions[index].answer).length, scoreRun(run));
      assert.deepEqual(saveResult({}, run), { [scenario.id]: scoreRun(run) });
    }
  }
});

test("partial or invalid attempts cannot finish a case and replays preserve the best score", () => {
  const scenario = scenarios[0];
  const run = { scenario, answers: [] };
  const correct = scenario.decisions.map(decision => decision.answer);
  assert.equal(answerDecision(run, 1, correct[1]), null);
  assert.equal(answerDecision(run, 0, -1), null);
  assert.ok(answerDecision(run, 0, correct[0]));
  assert.deepEqual(saveResult({}, run), {});

  const low = play(scenario, correct.map(choice => (choice + 1) % 3));
  const high = play(scenario, correct);
  const completed = saveResult({}, low);
  assert.equal(completed[scenario.id], 0);
  const best = saveResult(completed, high);
  assert.equal(best[scenario.id], correct.length);
  assert.deepEqual(saveResult(best, low), best);
});

test("restored progress accepts valid case scores and keeps profile storage isolated", () => {
  const [first, second] = scenarios;
  const saved = JSON.stringify({ [first.id]: 0, [second.id]: -1, unknown: 2 });
  assert.deepEqual(restoreProgress(scenarios, saved), { [first.id]: 0 });
  assert.deepEqual(restoreProgress(scenarios, "{broken"), {});
  assert.deepEqual(restoreProgress(scenarios, null), {});
  assert.notEqual(storageKey("profile-a"), storageKey("profile-b"));
  assert.equal(storageKey("guest"), null);
});
