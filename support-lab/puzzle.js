(function () {
  "use strict";

  const rules = window.SupportLabMissionRules;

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

  function field(label, input) {
    const row = node("label", "", "mission-field");
    row.append(node("span", label), input);
    return row;
  }

  function select(options, placeholder = "Choose a value") {
    const input = node("select");
    input.append(new Option(placeholder, ""));
    for (const [value, name] of options) input.append(new Option(name, value));
    return input;
  }

  function live(text = "") {
    const element = node("p", text, "mission-status");
    element.setAttribute("role", "status");
    return element;
  }

  function pressed(element, value) {
    element.setAttribute("aria-pressed", String(value));
  }

  function render(puzzle, sound, next) {
    const panel = node("section", "", "lab-panel lab-task mission-panel");
    const title = node("h2", puzzle.title);
    title.tabIndex = -1;
    const form = node("form", "", "mission-form");
    const controls = node("fieldset", "", "mission-controls");
    controls.append(node("legend", puzzle.label, "lab-sr-only"));
    const hint = node("details", "", "mission-hint");
    hint.append(node("summary", "Show hint"), node("p", puzzle.hint));
    const check = node("button", "Check mission", "lab-button lab-primary");
    check.type = "submit";
    const result = node("p", "", "mission-result");
    result.tabIndex = -1;
    result.hidden = true;

    const instance = games[puzzle.mode](controls, puzzle, () => { result.hidden = true; });
    form.append(controls, hint, check, result);
    panel.append(node("p", puzzle.label, "mission-mode"), title, node("p", puzzle.prompt, "lab-muted"), form);

    function feedback(text, incorrect = false) {
      result.hidden = false;
      result.className = "mission-result lab-feedback " + (incorrect ? "lab-review" : "lab-correct");
      result.textContent = text;
      result.focus();
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (controls.disabled) return;
      const error = instance.check();
      if (error) {
        feedback(error, true);
        sound.effect("review");
        return;
      }
      controls.disabled = true;
      check.hidden = true;
      sound.effect("clear");
      if (instance.hasNext?.()) {
        const advance = button("Load next shift", () => {
          controls.disabled = false;
          check.hidden = false;
          result.hidden = true;
          advance.remove();
          instance.advance();
        }, "lab-button lab-primary");
        form.append(advance);
        feedback("First shift correct. Load the next snapshot and review what changed.");
        return;
      }
      hint.hidden = true;
      form.append(button("Start decisions", next, "lab-button lab-primary"));
      feedback("Mission cleared. " + puzzle.explanation);
    });
    return { panel, title };
  }

  function timeline(controls, puzzle, changed) {
    const logs = node("div", "", "mission-log");
    const order = node("input");
    order.placeholder = "Enter log IDs separated by spaces";
    order.autocomplete = "off";
    order.spellcheck = false;
    order.maxLength = 64;
    const opening = select(puzzle.events.map(event => [event.id, event.id + " · " + event.text]), "Choose the new request");
    for (const event of puzzle.events) {
      const append = button("", () => {
        order.value = [order.value.trim(), event.id].filter(Boolean).join(" ");
        changed();
      }, "mission-log-line");
      append.append(node("strong", event.id), node("time", event.stamp), node("span", event.text));
      logs.append(append);
    }
    order.addEventListener("input", changed);
    opening.addEventListener("change", changed);
    controls.append(logs, field("Chronological log IDs", order), field("Current ticket starts at", opening));
    return { check: () => rules.checks.timeline(puzzle, { order: order.value, opening: opening.value }) };
  }

  function lookup(controls, puzzle, changed) {
    const name = node("input");
    name.type = "search";
    name.placeholder = "Company or alias";
    const workload = node("input");
    workload.placeholder = "Full asset ID";
    workload.spellcheck = false;
    const layout = select(puzzle.layouts.map(layout => [layout, layout]), "All layouts");
    const filters = node("div", "", "mission-filterbar");
    filters.append(field("Account search", name), field("Ticket layout", layout), field("Exact workload", workload));

    const results = node("ul", "", "mission-records");
    const total = live();
    let selected = "";
    const criteria = () => ({ name: name.value, workload: workload.value, layout: layout.value });
    controls.append(filters, total, results);
    name.addEventListener("input", refresh);
    workload.addEventListener("input", refresh);
    layout.addEventListener("change", refresh);

    function refresh() {
      selected = "";
      const rows = rules.accountMatches(puzzle.accounts, criteria());
      total.textContent = rows.length === 1 ? "1 record found. Review it before attaching." : rows.length + " records found.";
      results.replaceChildren();
      for (const account of rows) {
        const row = node("li");
        const detail = node("div");
        detail.append(node("strong", account.name), node("p", account.id + " · " + account.layout + " · " + account.workload, "lab-muted"));
        const attach = button("Attach record", () => {
          selected = account.id;
          pressed(attach, true);
          attach.textContent = "Attached";
          changed();
        });
        attach.disabled = rows.length !== 1;
        pressed(attach, false);
        row.append(detail, attach);
        results.append(row);
      }
      changed();
    }
    refresh();
    return { check: () => rules.checks.lookup(puzzle, { filters: criteria(), selected }) };
  }

  function triage(controls, puzzle, changed) {
    const visited = new Set();
    const log = node("dl", "", "mission-diagnostics");
    const available = node("div", "", "mission-command-grid");
    const budget = live();
    const fields = puzzle.fields.map(item => {
      const input = select(item.options);
      input.addEventListener("change", changed);
      return input;
    });
    const viewButtons = new Map(puzzle.views.map(([id, name, notes]) => {
      const act = button(name, () => {
        if (visited.size >= puzzle.limit || visited.has(id)) return;
        visited.add(id);
        log.append(node("dt", name), node("dd", notes));
        refresh();
      });
      return [id, act];
    }));
    available.append(...viewButtons.values());
    const reset = button("Reset diagnostic checks", () => {
      visited.clear();
      log.replaceChildren();
      fields.forEach(input => { input.value = ""; });
      refresh();
      viewButtons.values().next().value.focus();
    });
    const handoff = node("div", "", "mission-filterbar");
    handoff.append(...fields.map((input, index) => field(puzzle.fields[index].label, input)));
    controls.append(budget, available, log, reset, handoff);

    function refresh() {
      budget.textContent = (puzzle.limit - visited.size) + " diagnostic checks left";
      for (const [id, control] of viewButtons) control.disabled = visited.has(id) || visited.size >= puzzle.limit;
      reset.disabled = visited.size === 0;
      changed();
    }
    refresh();
    return { check: () => rules.checks.triage(puzzle, { views: visited, fields: fields.map(input => input.value) }) };
  }

  function trace(controls, puzzle, changed) {
    const grid = node("div", "", "mission-trace-grid");
    const paths = puzzle.routes.map(route => {
      const path = ["source"];
      const pane = node("section", "", "mission-trace");
      const hops = node("ol", "", "mission-path");
      const options = node("div", "", "mission-command-grid");
      const end = node("p", "End of recorded path", "lab-muted");
      const rewind = button("Undo last hop", () => {
        path.pop();
        refresh(true);
      });
      pane.append(node("h3", route.label), hops, options, end, rewind);
      grid.append(pane);

      function refresh(focus = false) {
        hops.replaceChildren(...path.map(id => node("li", puzzle.nodes[id].text)));
        const links = puzzle.nodes[path.at(-1)].next;
        options.replaceChildren(...links.map(id => button(puzzle.nodes[id].text, () => {
          path.push(id);
          refresh(true);
        })));
        end.hidden = links.length > 0;
        rewind.disabled = path.length < 2;
        changed();
        if (focus) (options.firstElementChild || rewind).focus();
      }
      refresh();
      return path;
    });
    controls.append(grid);
    return { check: () => rules.checks.trace(puzzle, paths) };
  }

  function time(minutes) {
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  }

  function schedule(controls, puzzle, changed) {
    const tasks = new Map(puzzle.tasks.map(task => [task.id, task]));
    const order = [];
    const choices = node("div", "", "mission-command-grid");
    const slots = node("ol", "", "mission-schedule");
    slots.tabIndex = -1;
    const meter = node("progress");
    meter.max = puzzle.limit;
    meter.setAttribute("aria-label", "Time reserved for the visit");
    const totals = live();
    const options = new Map(puzzle.tasks.map(task => [task.id, button(task.text + " · " + task.duration + " min", () => {
      order.push(task.id);
      draw();
      slots.focus();
    })]));
    choices.append(...options.values());
    controls.append(meter, totals, choices, slots);

    function edit(index, offset) {
      const id = order[index];
      order.splice(index, 1);
      if (offset) order.splice(index + offset, 0, id);
      draw();
      slots.focus();
    }

    function draw() {
      slots.replaceChildren();
      let clock = puzzle.startMinute;
      order.forEach((id, index) => {
        const task = tasks.get(id);
        const end = clock + task.duration;
        const row = node("li");
        const text = node("div");
        text.append(node("time", time(clock) + "–" + time(end)), node("span", task.text));
        const actions = node("div", "", "mission-small-actions");
        const earlier = button("↑", () => edit(index, -1));
        const later = button("↓", () => edit(index, 1));
        const remove = button("Remove", () => edit(index, 0));
        earlier.setAttribute("aria-label", "Move earlier: " + task.text);
        later.setAttribute("aria-label", "Move later: " + task.text);
        remove.setAttribute("aria-label", "Remove " + task.text);
        earlier.disabled = index === 0;
        later.disabled = index === order.length - 1;
        actions.append(earlier, later, remove);
        row.append(text, actions);
        slots.append(row);
        clock = end;
      });
      for (const [id, option] of options) option.disabled = order.includes(id);
      const used = clock - puzzle.startMinute;
      meter.value = used;
      totals.textContent = used + " / " + puzzle.limit + " minutes" + (used > puzzle.limit ? " · over the reserved window" : "");
      changed();
    }
    draw();
    return { check: () => rules.checks.schedule(puzzle, order) };
  }

  function join(controls, puzzle, changed) {
    let selected;
    const links = {};
    const board = node("div", "", "mission-join");
    const left = node("section");
    const right = node("section");
    left.append(node("h3", "VPG export"));
    right.append(node("h3", "Alert export"));
    const state = live("Select a VPG to make a connection.");
    const fullLabel = alert => alert.time + " · " + alert.name + " · " + alert.site + " · " + alert.level;
    const alerts = [...puzzle.alerts.map(alert => [alert.id, fullLabel(alert)]), ["none", "No matching alert"]];
    const names = new Map(alerts);
    const sources = new Map(puzzle.vpgs.map(vpg => {
      const control = button("", () => {
        selected = vpg.id;
        draw();
        changed();
      }, "mission-vpg");
      left.append(control);
      return [vpg.id, control];
    }));
    const choices = alerts.map(([id, text]) => {
      const control = button(text, () => {
        if (!selected) return;
        links[selected] = id;
        draw();
        changed();
      }, "mission-alert");
      right.append(control);
      return [id, control];
    });
    board.append(left, right);
    controls.append(state, board);

    function draw() {
      for (const vpg of puzzle.vpgs) {
        const control = sources.get(vpg.id);
        pressed(control, selected === vpg.id);
        control.replaceChildren(node("strong", vpg.name), node("span", vpg.site + " · " + vpg.level),
          node("span", links[vpg.id] ? "→ " + names.get(links[vpg.id]) : "Unlinked", "mission-link"));
      }
      for (const [id, control] of choices) {
        control.disabled = !selected;
        pressed(control, Boolean(selected && links[selected] === id));
      }
      if (selected) {
        const vpg = puzzle.vpgs.find(vpg => vpg.id === selected);
        state.textContent = "Linking " + vpg.name + " · " + Object.keys(links).length + " / " + puzzle.vpgs.length + " linked";
      }
    }
    draw();
    return { check: () => rules.checks.join(puzzle, links) };
  }

  function audit(controls, puzzle, changed) {
    const status = {};
    let selected;
    const explorer = node("div", "", "mission-explorer");
    const listing = node("div", "", "mission-file-list");
    const viewer = node("section", "", "mission-pdf");
    const fileButtons = new Map(puzzle.files.map(file => {
      const control = button("", () => {
        selected = file;
        draw();
      }, "mission-file");
      listing.append(control);
      return [file.id, control];
    }));
    const retry = node("div", "", "mission-retry");
    retry.append(node("h3", "Queue for retry"));
    const retries = puzzle.manifest.map(vpg => {
      const label = node("label");
      const check = node("input");
      check.type = "checkbox";
      check.value = vpg;
      check.addEventListener("change", changed);
      label.append(check, node("span", vpg));
      retry.append(label);
      return check;
    });
    explorer.append(listing, viewer);
    controls.append(explorer, retry);

    function setReview(value) {
      status[selected.id] = value;
      const chosen = selected;
      draw();
      fileButtons.get(chosen.id).focus();
      changed();
    }

    function draw() {
      for (const [id, control] of fileButtons) {
        const file = puzzle.files.find(file => file.id === id);
        const label = { accept: "Accepted", aside: "Set aside" }[status[id]] || "Unreviewed";
        control.replaceChildren(node("strong", file.file), node("span", label));
        pressed(control, selected?.id === id);
      }
      viewer.replaceChildren();
      if (!selected) {
        viewer.append(node("p", "Open a file to inspect its report header."));
        return;
      }
      const page = node("div", "", "mission-pdf-page");
      const metadata = node("dl");
      metadata.append(node("dt", "Virtual Protection Group"), node("dd", selected.vpg),
        node("dt", "Reporting period"), node("dd", selected.start + " – " + selected.end));
      page.append(node("h3", "RPO History"), metadata);
      const actions = node("div", "", "mission-small-actions");
      const accept = button("Accept", () => setReview("accept"));
      const aside = button("Set aside", () => setReview("aside"));
      pressed(accept, status[selected.id] === "accept");
      pressed(aside, status[selected.id] === "aside");
      actions.append(accept, aside);
      viewer.append(node("p", selected.file, "lab-muted"), page, actions);
    }
    draw();
    return { check: () => rules.checks.audit(puzzle, { status, retry: new Set(retries.filter(input => input.checked).map(input => input.value)) }) };
  }

  const shiftDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });

  function queue(controls, puzzle, changed) {
    let round = 0;
    let assignments;
    let selected;
    let dragging;
    const clock = node("p", "", "mission-shift");
    clock.tabIndex = -1;
    const table = node("div", "", "mission-queue");
    const unassigned = node("section", "", "mission-lane");
    const tray = node("div", "", "mission-lane-cards");
    unassigned.append(node("h3", "Incoming CSV"), tray);
    const board = node("div", "", "mission-board");
    const status = live();
    const lanes = new Map();
    for (const [id, name] of puzzle.lanes) {
      const lane = node("section", "", "mission-lane");
      const cards = node("div", "", "mission-lane-cards");
      const destination = button(name, () => {
        if (selected) move(selected, id);
      }, "mission-lane-heading");
      lane.addEventListener("dragover", event => {
        if (dragging) event.preventDefault();
      });
      lane.addEventListener("drop", event => {
        if (!dragging) return;
        event.preventDefault();
        move(dragging, id);
        dragging = "";
      });
      lane.append(destination, cards);
      lanes.set(id, { name, destination, cards });
      board.append(lane);
    }
    table.append(unassigned, board);
    controls.append(clock, status, table);
    let tickets;
    let cards;

    function resetBoard() {
      const snapshot = puzzle.snapshots[round];
      tickets = snapshot.tickets;
      selected = "";
      assignments = {};
      clock.textContent = "Shift " + (round + 1) + " of " + puzzle.snapshots.length + " · " + snapshot.label;
      cards = tickets.map(ticket => {
        const card = button("", () => {
          selected = ticket.id;
          updateSelection();
        }, "mission-ticket");
        card.draggable = true;
        card.dataset.ticketId = ticket.id;
        card.addEventListener("dragstart", event => {
          dragging = ticket.id;
          event.dataTransfer.setData("text/plain", ticket.id);
        });
        card.addEventListener("dragend", () => { dragging = ""; });
        const date = ticket.closed ? "Closed " + shiftDate.format(new Date(ticket.closed))
          : ticket.due ? "Due " + shiftDate.format(new Date(ticket.due)) : "Closed Time missing";
        card.append(node("strong", "#" + ticket.id), node("span", ticket.status), node("span", date, "lab-muted"));
        return card;
      });
      tray.replaceChildren(...cards);
      for (const lane of lanes.values()) lane.cards.replaceChildren();
      updateSelection();
      changed();
    }

    function updateSelection() {
      status.textContent = selected ? "Move #" + selected + " to a queue." : "Select a ticket or drag it to a queue.";
      for (const lane of lanes.values()) lane.destination.disabled = !selected;
      for (const card of cards) pressed(card, card.dataset.ticketId === selected);
    }

    function move(ticketId, laneId) {
      if (controls.disabled) return;
      const lane = lanes.get(laneId);
      const card = cards.find(item => item.dataset.ticketId === ticketId);
      assignments[ticketId] = laneId;
      lane.cards.append(card);
      selected = "";
      updateSelection();
      status.textContent = "#" + ticketId + " moved to " + lane.name + ".";
      card.focus({ preventScroll: true });
      changed();
    }

    resetBoard();
    return {
      check: () => rules.checks.queue(puzzle.snapshots[round], assignments),
      hasNext: () => round + 1 < puzzle.snapshots.length,
      advance() {
        round++;
        resetBoard();
        clock.focus();
      }
    };
  }

  const games = { timeline, lookup, triage, trace, schedule, join, audit, queue };
  window.SupportLabPuzzle = { render };
})();
