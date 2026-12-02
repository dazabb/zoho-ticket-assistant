(function () {
  "use strict";

  const { checks } = window.SupportLabMissionRules;

  function node(tag, text = "", css = "") {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (css) element.className = css;
    return element;
  }

  function button(text, action, css = "lab-button lab-outlined") {
    const element = node("button", text, css);
    element.type = "button";
    element.addEventListener("click", action);
    return element;
  }

  function press(button, selected) {
    button.setAttribute("aria-pressed", String(selected));
  }

  function card(title, detail, action) {
    const control = button("", action, "mission-choice");
    control.append(node("strong", title), node("span", detail));
    return control;
  }

  function render(puzzle, sound, next) {
    const panel = node("section", "", "lab-task mission-panel");
    const title = node("h2", puzzle.title);
    title.tabIndex = -1;
    const form = node("form", "", "mission-form");
    const controls = node("fieldset", "", "mission-controls");
    controls.append(node("legend", puzzle.label, "lab-sr-only"));
    const check = node("button", "Check answer", "lab-button lab-primary");
    check.type = "submit";
    const result = node("p", "", "mission-result");
    result.setAttribute("role", "status");
    result.hidden = true;

    const game = games[puzzle.mode](controls, puzzle, changed);
    check.hidden = Boolean(game.instant);
    check.disabled = !game.ready();
    form.append(controls, check, result);
    panel.append(title, node("p", puzzle.prompt, "mission-instruction"), form);
    form.addEventListener("submit", event => {
      event.preventDefault();
      validate();
    });

    function changed() {
      result.hidden = true;
      check.disabled = !game.ready();
      if (game.instant) validate();
    }

    function validate() {
      if (controls.disabled || !game.ready()) return;
      const passed = checks[puzzle.mode](puzzle, game.value());
      result.hidden = false;
      result.className = "mission-result lab-feedback " + (passed ? "lab-correct" : "lab-review");
      result.textContent = passed ? puzzle.explanation : game.retry?.() || puzzle.retry;
      sound.effect(passed ? "clear" : "review");
      if (!passed) {
        result.scrollIntoView({ block: "nearest" });
        return;
      }
      controls.disabled = true;
      check.hidden = true;
      const proceed = button("Continue to questions", next, "lab-button lab-primary");
      form.append(proceed);
      proceed.focus();
    }
    return { panel, title };
  }

  function orderedCards(controls, entries, total, changed, describe) {
    const picks = [];
    const choices = node("div", "", "mission-choices");
    const sequence = node("ol", "", "mission-sequence");
    sequence.setAttribute("aria-label", "Your order");
    const count = node("p", "", "mission-caption");
    count.setAttribute("role", "status");
    const options = entries.map(entry => card(entry.title, entry.detail, () => {
      picks.push(entry);
      update(true);
      (options.find(control => !control.disabled) || undo).focus({ preventScroll: true });
    }));
    choices.append(...options);
    const undo = button("Undo last", () => {
      const entry = picks.pop();
      update(true);
      options[entries.indexOf(entry)]?.focus();
    });
    controls.append(choices, count, sequence, undo);

    function update(notify = false) {
      sequence.replaceChildren(...describe(picks).map(text => node("li", text)));
      for (const [index, control] of options.entries()) {
        control.disabled = picks.includes(entries[index]) || picks.length === total;
      }
      count.textContent = picks.length + " of " + total + " selected";
      undo.disabled = picks.length === 0;
      if (notify) changed();
    }
    update();
    return { value: () => picks.map(entry => entry.id), ready: () => picks.length === total };
  }

  function timeline(controls, puzzle, changed) {
    const entries = puzzle.events.map(([id, title, detail]) => ({ id, title, detail }));
    return orderedCards(controls, entries, puzzle.answer.length, changed, picks => picks.map(entry => entry.title + " · " + entry.detail));
  }

  function lookup(controls, puzzle, changed) {
    let selected = "";
    const required = node("p", "", "mission-highlight");
    required.append(node("strong", "This ticket"), node("span", puzzle.target.layout + "  ·  " + puzzle.target.workload));
    const choices = node("div", "", "mission-choices");
    const options = puzzle.accounts.map(account => card(account.name, account.layout + "  ·  " + account.workload + "  ·  " + account.id, () => {
      selected = account.id;
      options.forEach((control, index) => press(control, puzzle.accounts[index].id === selected));
      changed();
    }));
    options.forEach(control => press(control, false));
    choices.append(...options);
    controls.append(required, choices);
    return {
      instant: true, value: () => selected, ready: () => Boolean(selected),
      retry() {
        const account = puzzle.accounts.find(account => account.id === selected);
        return account.layout !== puzzle.target.layout
          ? "This one is in Managed Shared Service. The ticket is in SANDZ."
          : "This is the DR workload. Pick the exact workload shown above.";
      }
    };
  }

  function triage(controls, puzzle, changed) {
    const selected = new Set();
    const choices = node("div", "", "mission-choices");
    const notes = node("ul", "", "mission-notes");
    const options = puzzle.views.map(([id, title]) => card(title, "", () => {
      if (selected.has(id)) selected.delete(id);
      else if (selected.size < puzzle.answer.length) selected.add(id);
      update();
      changed();
    }));
    choices.append(...options);
    controls.append(choices, notes);

    function update() {
      options.forEach((control, index) => {
        const chosen = selected.has(puzzle.views[index][0]);
        press(control, chosen);
        control.disabled = !chosen && selected.size === puzzle.answer.length;
      });
      notes.replaceChildren(...puzzle.views.filter(([id]) => selected.has(id))
        .map(([, title, text]) => node("li", title + " · " + text)));
    }
    update();
    return { value: () => selected, ready: () => selected.size === puzzle.answer.length };
  }

  function trace(controls, puzzle, changed) {
    const outcomes = [];
    const paths = node("div", "", "mission-pairs");
    for (const [index, drive] of puzzle.drives.entries()) {
      const branch = node("section", "", "mission-pair");
      branch.append(node("h3", "Stage 2 → " + drive));
      const choices = puzzle.options.map(([id, text]) => button(text, () => {
        outcomes[index] = id;
        choices.forEach((control, optionIndex) => press(control, puzzle.options[optionIndex][0] === id));
        changed();
      }));
      choices.forEach(control => press(control, false));
      branch.append(...choices);
      paths.append(branch);
    }
    controls.append(paths);
    return { value: () => outcomes, ready: () => outcomes.filter(Boolean).length === puzzle.drives.length };
  }

  function clock(minutes) {
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  }

  function schedule(controls, puzzle, changed) {
    const entries = puzzle.tasks.map(task => ({ ...task, title: task.text, detail: task.duration + " min" }));
    const budget = node("p", "", "mission-caption");
    budget.setAttribute("role", "status");
    controls.append(budget);
    return orderedCards(controls, entries, puzzle.answer.length, changed, picks => {
      let minutes = puzzle.startMinute;
      const lines = picks.map(entry => {
        const start = minutes;
        minutes += entry.duration;
        return clock(start) + "–" + clock(minutes) + " · " + entry.text;
      });
      budget.textContent = (minutes - puzzle.startMinute) + " / " + puzzle.limit + " minutes used";
      return lines;
    });
  }

  function join(controls, puzzle, changed) {
    let current = 0;
    const links = {};
    const list = node("div", "", "mission-pairs");
    const candidates = node("div", "", "mission-choices");
    const title = node("h3", "Pick an alert");
    const alerts = puzzle.alerts.map(alert => card(alert.time + " · " + alert.name, alert.site + " · " + alert.level, () => {
      links[puzzle.vpgs[current].id] = alert.id;
      update();
      changed();
    }));
    const sources = puzzle.vpgs.map((vpg, index) => card(vpg.name, vpg.site + " · " + vpg.level, () => {
      current = index;
      update();
    }));
    list.append(...sources);
    candidates.append(...alerts);
    controls.append(list, title, candidates);

    function update() {
      const active = puzzle.vpgs[current];
      title.textContent = "Pick an alert for " + active.name;
      sources.forEach((control, index) => {
        press(control, index === current);
        const id = links[puzzle.vpgs[index].id];
        control.querySelector("span").textContent = puzzle.vpgs[index].site + " · " + puzzle.vpgs[index].level
          + (id ? " · Alert chosen" : "");
      });
      alerts.forEach((control, index) => press(control, links[active.id] === puzzle.alerts[index].id));
    }
    update();
    return { value: () => links, ready: () => Object.keys(links).length === puzzle.vpgs.length };
  }

  function audit(controls, puzzle, changed) {
    let opened = -1;
    let retry = -1;
    const listing = node("div", "", "mission-choices");
    const preview = node("section", "", "mission-file-preview");
    preview.hidden = true;
    const options = puzzle.files.map((file, index) => card(file.file, "Open report", () => {
      opened = index;
      options.forEach((control, i) => press(control, i === opened));
      preview.hidden = false;
      preview.replaceChildren(node("h3", file.vpg), node("p", "Report month: " + file.month),
        button("Retry this report", () => {
          retry = opened;
          changed();
        }, "lab-button lab-primary"));
    }));
    options.forEach(control => press(control, false));
    listing.append(...options);
    controls.append(node("p", "Expected month: " + puzzle.month, "mission-highlight"), listing, preview);
    return { value: () => retry, ready: () => retry >= 0, instant: true };
  }

  function queue(controls, puzzle, changed) {
    let selected = "";
    const assignments = {};
    const incoming = node("div", "", "mission-choices");
    const board = node("div", "", "mission-queue");
    const cards = new Map(puzzle.tickets.map(ticket => [ticket.id, card("#" + ticket.id + " · " + ticket.status, ticket.note, () => {
      selected = ticket.id;
      update();
    })]));
    incoming.append(...cards.values());
    const lanes = new Map(puzzle.lanes.map(([id, title]) => {
      const lane = node("section", "", "mission-lane");
      const destination = button(title, () => {
        if (!selected) return;
        const moved = cards.get(selected);
        assignments[selected] = id;
        lane.append(moved);
        selected = "";
        update();
        changed();
        moved.focus({ preventScroll: true });
      });
      lane.append(destination);
      board.append(lane);
      return [id, destination];
    }));
    controls.append(incoming, board);

    function update() {
      for (const [id, control] of cards) press(control, id === selected);
      for (const destination of lanes.values()) destination.disabled = !selected;
    }
    update();
    return { value: () => assignments, ready: () => Object.keys(assignments).length === puzzle.tickets.length };
  }

  const games = { timeline, lookup, triage, trace, schedule, join, audit, queue };
  window.SupportLabPuzzle = { render };
})();
