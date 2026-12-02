(function () {
  "use strict";

  const progressKey = "opdesk.support-lab.v1";

  function answerDecision(run, index, choiceIndex) {
    const decision = run.scenario.decisions[index];
    const choice = decision?.choices[choiceIndex];
    if (index !== run.answers.length || !Number.isInteger(choiceIndex) || !choice) return null;

    const [label, feedback, evidence] = choice;
    const answer = { label, feedback, evidence, correct: choiceIndex === decision.answer };
    run.answers.push(answer);
    return answer;
  }

  function scoreRun(run) {
    return run.answers.filter(answer => answer.correct).length;
  }

  function saveResult(progress, run) {
    if (run.answers.length !== run.scenario.decisions.length) return progress;
    const id = run.scenario.id;
    const best = Math.max(scoreRun(run), progress[id] ?? 0);
    return { ...progress, [id]: best };
  }

  function restoreProgress(scenarios, raw) {
    const progress = {};
    try {
      const saved = JSON.parse(raw);
      for (const { id, decisions } of scenarios) {
        const score = saved?.[id];
        if (Number.isInteger(score) && score >= 0 && score <= decisions.length) progress[id] = score;
      }
    } catch (_) {}
    return progress;
  }

  function storageKey(profile) {
    return profile === "guest" ? null : progressKey + "." + profile;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { answerDecision, scoreRun, saveResult, restoreProgress, storageKey };
    return;
  }

  const scenarios = window.OPDESK_CASES;
  const app = document.getElementById("lab");
  const arcade = window.SupportLabArcade;
  const sound = window.SupportLabSound;
  const puzzles = window.SupportLabPuzzleBank;
  let profile = "guest";
  let progress = {};
  let storageAvailable = true;
  let run;
  let floor;
  let simulator;
  let visible = window.parent === window;

  function loadProgress() {
    const key = storageKey(profile);
    storageAvailable = true;
    if (!key) return {};
    try {
      return restoreProgress(scenarios, localStorage.getItem(key));
    } catch (_) {
      storageAvailable = false;
      return {};
    }
  }

  function recordResult() {
    const key = storageKey(profile);
    if (key) {
      try {
        const latest = restoreProgress(scenarios, localStorage.getItem(key));
        for (const [id, score] of Object.entries(latest)) {
          progress[id] = Math.max(progress[id] ?? 0, score);
        }
        progress = saveResult(progress, run);
        localStorage.setItem(key, JSON.stringify(progress));
        storageAvailable = true;
        return;
      } catch (_) {
        storageAvailable = false;
      }
    }
    progress = saveResult(progress, run);
  }

  function node(tag, css = "", text = "") {
    const element = document.createElement(tag);
    if (css) element.className = css;
    if (text) element.textContent = text;
    return element;
  }

  function button(text, action, style = "") {
    const control = node("button", style, text);
    control.type = "button";
    control.addEventListener("click", action);
    return control;
  }

  function heading(tag, text) {
    const title = node(tag, "", text);
    title.tabIndex = -1;
    return title;
  }

  function musicButton() {
    const control = button("", () => {
      sound.toggle();
      app.querySelectorAll(".lab-music").forEach(updateMusicButton);
    }, "lab-button lab-music");
    updateMusicButton(control);
    return control;
  }

  function updateMusicButton(control) {
    control.setAttribute("aria-pressed", String(sound.enabled));
    control.textContent = sound.enabled ? "♪ Music on" : "♪ Music off";
    control.title = run ? "Toggle music and sound effects" : "Music starts when you begin a case";
  }

  function setView(elements, focus) {
    floor?.dispose();
    floor = null;
    simulator = null;
    app.replaceChildren(...elements);
    window.scrollTo(0, 0);
    focus?.focus({ preventScroll: true });
  }

  function showLibrary(focus = true) {
    run = null;
    sound.setActive(false);
    const title = heading("h1", "Support Lab");
    const intro = node("div", "lab-intro");
    const next = scenarios.find(scenario => progress[scenario.id] === undefined) || scenarios[0];
    intro.append(node("p", "lab-label", "L1 / L1.5 technical support"), title,
      node("p", "lab-intro-copy", "Each case is a different IT simulation. Play directly or find the case clues on the 2D floor."));
    const heroActions = node("div", "lab-hero-actions");
    heroActions.append(button("▶  Play " + (Object.keys(progress).length ? "next case" : "first case"), () => begin(next), "lab-button lab-play"),
      musicButton());
    intro.append(heroActions);

    const hero = node("header", "lab-hero");
    const count = Object.keys(progress).length;
    const meter = node("progress");
    meter.max = scenarios.length;
    meter.value = count;
    meter.setAttribute("aria-label", "Cases completed");
    const progressPanel = node("section", "lab-progress");
    const progressCopy = storageKey(profile) && storageAvailable ? "Saved to your profile in this browser." : "Available for this session.";
    progressPanel.append(node("h2", "", "Your progress"),
      node("p", "lab-progress-count", count + " of " + scenarios.length + " cases completed"),
      meter, node("p", "lab-progress-note", progressCopy));
    hero.append(arcade.preview(), intro, progressPanel);

    const catalog = node("section", "lab-catalog");
    const catalogTitle = node("h2", "", "Choose a case");
    catalogTitle.id = "lab-catalog-title";
    catalog.setAttribute("aria-labelledby", catalogTitle.id);
    const grid = node("ul", "lab-grid");
    for (const scenario of scenarios) {
      const card = node("li", "lab-card");
      card.dataset.area = scenario.area;
      const meta = node("div", "lab-meta");
      meta.append(node("span", "lab-area", scenario.area), node("span", "lab-level", scenario.level));
      const best = progress[scenario.id];
      const foot = node("div", "lab-card-footer");
      const play = button(best === undefined ? "Start case" : "Replay case", () => begin(scenario), "lab-button lab-outlined");
      play.setAttribute("aria-label", play.textContent + " · " + scenario.title);
      const explore = button("2D route", () => begin(scenario, true), "lab-button lab-outlined");
      explore.setAttribute("aria-label", "2D route · " + scenario.title);
      const actions = node("div", "lab-card-actions");
      actions.append(play, explore);
      const status = best === undefined ? scenario.decisions.length + " decisions" : "Best " + best + "/" + scenario.decisions.length;
      foot.append(node("span", "lab-muted", status), actions);
      card.append(meta, node("h3", "", scenario.title), node("p", "", scenario.summary),
        node("p", "lab-card-mission", puzzles[scenario.id].label), foot);
      grid.append(card);
    }
    catalog.append(catalogTitle, grid);
    setView([hero, catalog], focus ? title : null);
  }

  function begin(scenario, useArcade = false) {
    run = { scenario, answers: [], useArcade };
    sound.setActive(visible);
    const title = heading("h1", scenario.title);
    const header = caseHeader(useArcade ? "Collect the evidence" : puzzles[scenario.id].label, title);
    const room = node("section", useArcade ? "arcade-room" : "mission-console");
    setView([header, room], title);
    if (useArcade) {
      floor = arcade.mount(room, scenario, { onDispatch: showPuzzle, sound, active: visible, musicButton: musicButton() });
      room.querySelector("canvas")?.focus({ preventScroll: true });
      return;
    }
    const top = node("header", "arcade-console-header");
    const stage = node("p", "arcade-console-stage");
    stage.setAttribute("role", "status");
    top.append(node("h2", "", "Case console"), stage);
    const body = node("div", "arcade-console-body");
    room.append(top, body);
    simulator = { stage, body };
    showPuzzle();
  }

  function evidencePanel() {
    const evidence = node("aside", "lab-evidence lab-panel");
    evidence.setAttribute("aria-label", "Case evidence");
    const list = node("dl");
    for (const [label, content] of run.scenario.evidence) {
      list.append(node("dt", "", label), node("dd", "", content));
    }
    for (const answer of run.answers) {
      if (answer.evidence) list.append(node("dt", "", "Evidence update"), node("dd", "", answer.evidence));
    }
    evidence.append(node("h2", "", "Case evidence"), list);
    return evidence;
  }

  function caseHeader(stage, title) {
    const header = node("header", "lab-case-header");
    const bar = node("div", "lab-case-bar");
    bar.append(button("← All cases", () => showLibrary(), "lab-button lab-outlined"), node("p", "lab-label", stage));
    bar.append(musicButton());
    header.append(bar, node("p", "lab-label", run.scenario.area + " · " + run.scenario.level),
      title, node("p", "lab-brief", run.scenario.brief));
    return header;
  }

  function showConsoleStage(stage, panel, focus) {
    const files = node("details", "arcade-case-file");
    files.append(node("summary", "", "Review case clues"), evidencePanel());
    if (floor) {
      floor.renderConsole(stage, [files, panel], focus);
      return;
    }
    simulator.stage.textContent = stage;
    simulator.body.replaceChildren(files, panel);
    focus.focus({ preventScroll: false });
  }

  function showPuzzle() {
    const puzzle = puzzles[run.scenario.id];
    const { panel, title } = window.SupportLabPuzzle.render(puzzle, sound, () => showDecision(0));
    showConsoleStage("Case simulation", panel, title);
  }

  function showDecision(index) {
    const decision = run.scenario.decisions[index];
    const panel = node("section", "lab-panel lab-task");
    const title = heading("h2", decision.prompt);
    const form = node("form", "lab-decision");
    const fieldset = node("fieldset");
    const legend = node("legend", "lab-sr-only", "Choose one answer");
    fieldset.append(legend);

    for (const [choiceIndex, [label]] of decision.choices.entries()) {
      const option = node("label", "lab-choice");
      const radio = node("input");
      radio.type = "radio";
      radio.name = "answer";
      radio.value = String(choiceIndex);
      radio.required = true;
      option.append(radio, node("span", "", label));
      fieldset.append(option);
    }

    const submit = node("button", "lab-button lab-primary", "Check answer");
    submit.type = "submit";
    form.append(fieldset, submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const selected = fieldset.querySelector("input:checked");
      if (!selected) return;
      const answer = answerDecision(run, index, Number(selected.value));
      if (!answer) return;

      fieldset.disabled = true;
      selected.parentElement.classList.add(answer.correct ? "lab-choice-correct" : "lab-choice-review");
      submit.remove();
      const feedback = node("div", answer.correct ? "lab-feedback lab-correct" : "lab-feedback lab-review");
      feedback.tabIndex = -1;
      feedback.append(node("strong", "", answer.correct ? "Good call" : "Review this decision"),
        node("p", "", answer.feedback));
      if (answer.evidence) feedback.append(node("p", "lab-outcome", answer.evidence));
      sound.effect(answer.correct ? "clue" : "review");
      const next = index + 1;
      const hasNextDecision = next < run.scenario.decisions.length;
      panel.append(feedback, hasNextDecision
        ? button("Continue", () => showDecision(next), "lab-button lab-primary")
        : button("Write your response", showWriting, "lab-button lab-primary"));
      feedback.focus();
    });
    panel.append(title, form);
    showConsoleStage("Decision " + (index + 1) + " of " + run.scenario.decisions.length, panel, title);
  }

  function showWriting() {
    const { writing, id } = run.scenario;
    const panel = node("section", "lab-panel lab-task");
    const title = heading("h2", writing.title);
    const draft = node("textarea", "lab-draft");
    draft.id = "response-" + id;
    draft.rows = 6;
    draft.maxLength = 3000;
    const label = node("label", "lab-draft-label", "Your practice response");
    label.htmlFor = draft.id;
    draft.setAttribute("aria-describedby", "lab-draft-note");
    const note = node("p", "lab-muted", "Use your own words. The quiz score comes from the decisions.");
    note.id = "lab-draft-note";
    const rubric = node("details", "lab-checklist");
    const list = node("ul");
    for (const item of writing.checklist) {
      const li = node("li");
      const criterion = node("label");
      const check = node("input");
      check.type = "checkbox";
      criterion.append(check, node("span", "", item));
      li.append(criterion);
      list.append(li);
    }
    rubric.append(node("summary", "", "Check your response"), list);
    const example = node("details", "lab-checklist");
    example.append(node("summary", "", "Reveal a sample response"), node("p", "lab-example", writing.example));
    panel.append(title, node("p", "lab-muted", writing.prompt), label, note, draft, rubric, example,
      button("Finish case", () => showResult(draft.value.trim()), "lab-button lab-primary"));
    showConsoleStage("Write the handoff", panel, title);
  }

  function showResult(draft) {
    recordResult();
    sound.effect("clear");
    const { scenario, answers, useArcade } = run;
    const panel = node("section", "lab-panel lab-task lab-cleared");
    const title = heading("h2", "Case complete");
    const total = scenario.decisions.length;
    const progressNote = node("p", "lab-muted", "Best score " + progress[scenario.id] + "/" + total
      + (storageAvailable || profile === "guest" ? "" : " · Saved for this session only"));
    panel.append(title, node("p", "lab-result-score", scoreRun(run) + "/" + total + " correct"), progressNote);

    if (answers.every(answer => answer.correct)) {
      panel.append(node("p", "", "You chose the evidence-supported action at every decision."));
    } else {
      const review = node("ul", "lab-review-list");
      answers.forEach((answer, index) => {
        if (answer.correct) return;
        const decision = scenario.decisions[index];
        const item = node("li");
        item.append(node("strong", "", decision.prompt), node("p", "", decision.choices[decision.answer][0]),
          node("p", "lab-muted", decision.choices[decision.answer][1]));
        review.append(item);
      });
      panel.append(node("h3", "", "Decisions to review"), review);
    }

    if (draft) {
      const response = node("details", "lab-checklist");
      response.append(node("summary", "", "Read your practice response"), node("p", "lab-example", draft));
      panel.append(response);
    }
    const actions = node("div", "lab-result-actions");
    actions.append(button("Replay case", () => begin(scenario, useArcade), "lab-button lab-primary"),
      button("Choose another case", () => showLibrary(), "lab-button lab-outlined"));
    panel.append(node("p", "lab-reference", "Based on " + scenario.reference + "."), actions);
    showConsoleStage("Case complete", panel, title);
  }

  window.addEventListener("message", event => {
    if (event.source !== window.parent || (location.protocol !== "file:" && event.origin !== location.origin)) return;
    const message = event.data;
    if (message?.type === "MAU_APPEARANCE") document.body.classList.toggle("theme-dark", Boolean(message.dark));
    if (message?.type === "MAU_LAB_VISIBILITY") {
      visible = Boolean(message.active);
      floor?.setActive(visible);
      sound.setActive(visible && Boolean(run));
    }
    if (message?.type === "MAU_LAB_PROFILE" && typeof message.profileId === "string" && message.profileId !== profile) {
      profile = message.profileId;
      progress = loadProgress();
      showLibrary(false);
    }
  });

  showLibrary(false);
})();
