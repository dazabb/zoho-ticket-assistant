(function () {
  "use strict";

  function checkPuzzle(puzzle, selection) {
    const { answer, mode } = puzzle;
    if (selection.length !== answer.length || new Set(selection).size !== answer.length) return false;
    if (mode === "select") return answer.every(id => selection.includes(id));
    return answer.every((id, index) => selection[index] === id);
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { checkPuzzle };
    return;
  }

  function node(tag, text = "", css = "") {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (css) element.className = css;
    return element;
  }

  function button(text, css, action) {
    const element = node("button", text, css);
    element.type = "button";
    element.addEventListener("click", action);
    return element;
  }

  function render(puzzle, sound, next) {
    const panel = node("section", "", "lab-panel lab-task puzzle-panel");
    const title = node("h2", puzzle.title);
    title.tabIndex = -1;
    const form = node("form", "", "puzzle-form");
    const fields = node("fieldset", "", "puzzle-fields");
    const legend = node("legend", "Construct your answer", "lab-sr-only");
    fields.append(legend);
    const meter = node("p", "", "puzzle-meter");
    meter.setAttribute("role", "status");
    const result = node("p", "", "puzzle-result");
    result.tabIndex = -1;
    result.hidden = true;

    const check = node("button", "Check puzzle", "lab-button lab-primary");
    check.type = "submit";
    const hint = node("details", "", "puzzle-hint");
    hint.append(node("summary", "Hint"), node("p", puzzle.hint));
    form.append(fields, meter, hint, check, result);
    panel.append(title, node("p", puzzle.prompt, "lab-muted"), form);

    let values;
    if (puzzle.mode === "order") values = orderInput(fields, puzzle, sync, check);
    if (puzzle.mode === "select") values = filterInput(fields, puzzle, sync);
    if (puzzle.mode === "match") values = matchInput(fields, puzzle, sync);
    sync();

    function sync() {
      const count = values().filter(Boolean).length;
      const total = puzzle.answer.length;
      const verb = { order: "placed", select: "selected", match: "connected" }[puzzle.mode];
      meter.textContent = count + " / " + total + " " + verb;
      check.disabled = count !== total;
      result.hidden = true;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (check.disabled) return;
      result.hidden = false;
      if (checkPuzzle(puzzle, values())) {
        fields.disabled = true;
        if (puzzle.mode === "order") {
          fields.querySelector(".puzzle-tiles").remove();
          fields.querySelectorAll(".puzzle-remove").forEach(control => control.remove());
        }
        check.disabled = true;
        check.hidden = true;
        hint.hidden = true;
        result.className = "puzzle-result lab-feedback lab-correct";
        result.textContent = "Puzzle solved. " + puzzle.explanation;
        sound.effect("clear");
        form.append(button("Start decisions", "lab-button lab-primary", next));
      } else {
        result.className = "puzzle-result lab-feedback lab-review";
        result.textContent = {
          order: "The sequence is still out of order. Check the dates and times.",
          select: "Some selections don’t match the evidence. Review the clue file or open the hint.",
          match: "At least one field has the wrong value. Check each connection against the clues."
        }[puzzle.mode];
        sound.effect("review");
      }
      result.focus();
    });
    return { panel, title };
  }

  function orderInput(fields, { tiles }, sync, check) {
    const choices = node("div", "", "puzzle-tiles");
    const timeline = node("ol", "", "puzzle-timeline");
    timeline.setAttribute("aria-label", "Your timeline, earliest first");
    const placed = [];
    const labels = new Map(tiles);
    const buttons = new Map(tiles.map(([id, text]) => [id, button(text, "puzzle-tile", () => {
      placed.push(id);
      updateTimeline();
      const next = [...buttons.values()].find(control => !control.disabled) || check;
      next.focus();
    })]));
    choices.append(...buttons.values());
    fields.append(choices, node("h3", "Your timeline"), timeline);

    function updateTimeline() {
      timeline.replaceChildren();
      for (const [index, id] of placed.entries()) {
        const item = node("li");
        const remove = button("Remove", "puzzle-remove", () => {
          placed.splice(index, 1);
          updateTimeline();
          buttons.get(id).focus();
        });
        remove.setAttribute("aria-label", "Remove " + labels.get(id));
        item.append(node("span", labels.get(id)), remove);
        timeline.append(item);
      }
      for (const [id, control] of buttons) control.disabled = placed.includes(id);
      sync();
    }
    return () => placed;
  }

  function filterInput(fields, { tiles }, sync) {
    const choices = node("div", "", "puzzle-tiles");
    const inputs = tiles.map(([id, text]) => {
      const label = node("label", "", "puzzle-tile puzzle-select");
      const input = node("input");
      input.type = "checkbox";
      input.value = id;
      label.append(input, node("span", text));
      choices.append(label);
      input.addEventListener("change", sync);
      return input;
    });
    fields.append(choices);
    return () => inputs.filter(input => input.checked).map(input => input.value);
  }

  function matchInput(fields, puzzle, sync) {
    const rows = node("div", "", "puzzle-matches");
    const inputs = puzzle.fields.map(name => {
      const row = node("label", "", "puzzle-match");
      const input = node("select");
      input.append(new Option("Choose a value", ""));
      for (const [id, text] of puzzle.tiles) input.append(new Option(text, id));
      row.append(node("span", name), input);
      rows.append(row);
      input.addEventListener("change", sync);
      return input;
    });
    fields.append(rows);
    return () => inputs.map(input => input.value);
  }

  window.SupportLabPuzzle = { render };
})();
