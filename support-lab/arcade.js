(function () {
  "use strict";

  const width = 480;
  const height = 232;
  const ground = 204;
  const entrance = 24;
  const dispatch = { x: 449, y: ground };
  const runSpeed = 118;
  const jumpSpeed = 278;
  const gravity = 690;

  const layouts = {
    "Ticket intake": {
      name: "Records room", accent: "#5ee3ce", wall: "#15354a",
      decks: [[0, 480, ground], [194, 316, 164], [329, 425, 126]],
      stations: [{ x: 103, y: ground }, { x: 250, y: 164 }, { x: 381, y: 126 }]
    },
    "Incident triage": {
      name: "Monitoring floor", accent: "#ffc86f", wall: "#263449",
      decks: [[0, 140, ground], [177, 313, ground], [350, 480, ground], [44, 126, 165], [160, 274, 128], [310, 412, 164]],
      stations: [{ x: 88, y: 165 }, { x: 235, y: 128 }, { x: 368, y: 164 }]
    },
    "Managed Services": {
      name: "Field workshop", accent: "#e7a8ff", wall: "#31374d",
      decks: [[0, 166, ground], [206, 480, ground], [182, 282, 165], [305, 374, 138], [381, 450, 109]],
      stations: [{ x: 96, y: ground }, { x: 243, y: 165 }, { x: 421, y: 109 }]
    },
    "Reporting": {
      name: "Reporting tower", accent: "#9dcaff", wall: "#19354e",
      decks: [[0, 272, ground], [312, 480, ground], [45, 140, 167], [174, 285, 129], [321, 416, 163]],
      stations: [{ x: 91, y: 167 }, { x: 240, y: 129 }, { x: 370, y: 163 }]
    }
  };

  function createPlayer() {
    return { x: entrance, y: ground, vy: 0, grounded: true, face: 1, walking: false };
  }

  function advance(player, decks, direction, jump, dt) {
    if (direction) player.face = direction;
    player.walking = direction !== 0;
    player.x = Math.min(width - 10, Math.max(10, player.x + direction * runSpeed * dt));
    if (jump && player.grounded) {
      player.vy = -jumpSpeed;
      player.grounded = false;
    }

    player.vy += gravity * dt;
    const destination = player.y + player.vy * dt;
    let surface = Infinity;
    if (player.vy >= 0) {
      for (const [left, right, y] of decks) {
        if (player.x + 4 > left && player.x - 4 < right && player.y <= y && destination >= y) {
          surface = Math.min(surface, y);
        }
      }
    }
    player.grounded = Number.isFinite(surface);
    player.y = player.grounded ? surface : destination;
    if (player.grounded) player.vy = 0;
    if (player.y <= height + 20) return true;
    Object.assign(player, createPlayer());
    return false;
  }

  function withinReach(player, target, reach = 23) {
    return player.grounded && Math.abs(player.x - target.x) <= reach && Math.abs(player.y - target.y) < 4;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { layouts, dispatch, createPlayer, advance, withinReach };
    return;
  }

  function pixel(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function technician(ctx, player, t) {
    const cycle = player.walking && player.grounded ? Math.floor(t * 12) % 4 : 0;
    const stride = [0, 2, 0, -2][cycle];
    ctx.save();
    ctx.translate(Math.round(player.x), Math.round(player.y));
    ctx.scale(player.face, 1);
    pixel(ctx, "#0c1b2a", -11, 1, 22, 2);
    pixel(ctx, "#1e2a43", -7 - stride, -8, 6, 7);
    pixel(ctx, "#1e2a43", 1 + stride, -8, 6, 7);
    pixel(ctx, "#8194b1", -8 - stride, -3, 7, 3);
    pixel(ctx, "#b6c9dc", 1 + stride, -3, 7, 3);
    pixel(ctx, "#13314c", -9, -21, 18, 13);
    pixel(ctx, "#239197", -6, -21, 13, 12);
    pixel(ctx, "#6cdebf", -5, -21, 10, 3);
    pixel(ctx, "#e4f7eb", 2, -16, 3, 3);
    pixel(ctx, "#0c2940", -4, -34, 10, 3);
    pixel(ctx, "#43b7ca", -7, -31, 16, 6);
    pixel(ctx, "#f2bc9b", -5, -25, 13, 5);
    pixel(ctx, "#ffddba", 3, -25, 6, 5);
    pixel(ctx, "#0b2a3e", 6, -25, 2, 2);
    pixel(ctx, "#163653", -7, -26, 5, 7);
    pixel(ctx, "#ffe28b", -6, -25, 2, 4);
    pixel(ctx, "#163653", -3, -20, 5, 2);
    ctx.restore();
  }

  function background(ctx, room, t) {
    pixel(ctx, "#0b1829", 0, 0, width, height);
    pixel(ctx, room.wall, 0, 35, width, 155);
    pixel(ctx, "#13263b", 0, 9, width, 29);
    pixel(ctx, "#38505e", 0, 36, width, 3);
    pixel(ctx, "#0e2438", 0, 192, width, 12);
    pixel(ctx, "#143147", 0, 184, width, 7);
    for (let x = 0; x < width; x += 96) {
      pixel(ctx, "#0c2134", x + 12, 49, 74, 105);
      pixel(ctx, "#2c485c", x + 12, 153, 75, 3);
      pixel(ctx, "#0b1a2d", x + 17, 55, 64, 92);
      pixel(ctx, "#15354d", x + 18, 81, 62, 65);
      for (let i = 0; i < 5; i++) {
        const roof = 72 + ((x + i * 19) % 43);
        pixel(ctx, i % 2 ? "#193d53" : "#245064", x + 19 + i * 12, roof, 11, 147 - roof);
        for (let y = roof + 7; y < 143; y += 9) {
          pixel(ctx, (y + i) % 4 === 0 ? "#7a7970" : "#3e6878", x + 22 + i * 12, y, 3, 2);
        }
      }
      pixel(ctx, "#345467", x + 48, 54, 3, 96);
      pixel(ctx, "#263d4d", x + 4, 112, 5, 69);
      pixel(ctx, "#406372", x + 4, 114, 2, 12);
      pixel(ctx, "#223b4e", x + 19, 23, 56, 5);
      pixel(ctx, "#6499a2", x + 23, 23, 48, 2);
      pixel(ctx, "#2d5265", x + 17, 174, 11, 3);
      pixel(ctx, Math.floor(t * 2 + x / 96) % 4 === 0 ? room.accent : "#406777", x + 20, 174, 3, 2);
    }
    for (let x = 0; x < width; x += 24) pixel(ctx, "#1a2a41", x + 3, 222, 13, 2);
  }

  function signal(ctx, station, index, collected, accent, t) {
    const { x, y } = station;
    const hue = collected ? "#75efd1" : accent;
    pixel(ctx, "#0a182d", x - 14, y - 27, 29, 27);
    pixel(ctx, "#3c5d73", x - 12, y - 26, 25, 25);
    pixel(ctx, "#101f33", x - 9, y - 23, 19, 14);
    pixel(ctx, hue, x - 6, y - 20, 13, 2);
    pixel(ctx, hue, x - 6, y - 15, collected ? 7 : 10, 2);
    pixel(ctx, "#69859d", x - 9, y - 6, 16, 2);
    pixel(ctx, collected ? "#75efd1" : "#ffbd6d", x + 8, y - 6, 2, 2);
    const bob = Math.round(Math.sin(t * 3 + index) * 2);
    pixel(ctx, "#0d2639", x - 7, y - 45 + bob, 15, 13);
    ctx.fillStyle = hue;
    ctx.font = "bold 10px monospace";
    ctx.fillText(collected ? "✓" : String(index + 1), x - 3, y - 35 + bob);
  }

  function paint(ctx, room, stations, clues, player, time, particles = []) {
    background(ctx, room, time);
    for (const [left, right, y] of room.decks) {
      pixel(ctx, "#0c172a", left, y, right - left, y === ground ? 25 : 10);
      pixel(ctx, "#3c697f", left, y, right - left, 2);
      pixel(ctx, "#254459", left + 1, y + 3, right - left - 2, 4);
      for (let x = left + 4; x < right - 6; x += 13) pixel(ctx, "#172e46", x, y + 4, 5, 2);
    }
    const unlocked = clues.size === stations.length;
    const x = dispatch.x;
    pixel(ctx, "#0c192b", x - 14, ground - 42, 28, 42);
    pixel(ctx, unlocked ? "#419e90" : "#647387", x - 13, ground - 40, 26, 39);
    pixel(ctx, unlocked ? "#183f48" : "#243046", x - 9, ground - 35, 18, 35);
    pixel(ctx, unlocked ? "#b4ffe4" : "#f4ab6b", x - 4, ground - 31, 8, 3);
    pixel(ctx, "#a5c2d0", x + 5, ground - 16, 3, 3);
    pixel(ctx, unlocked ? "#75efd1" : "#bb8254", x - 9, ground - 47, 18, 2);
    ctx.fillStyle = unlocked ? "#b4ffe4" : "#f3c28d";
    ctx.font = "bold 8px monospace";
    ctx.fillText("DISPATCH", x - 19, ground - 53);
    stations.forEach((station, index) => signal(ctx, station, index, clues.has(index), room.accent, time));
    technician(ctx, player, time);
    for (const particle of particles) pixel(ctx, particle.color, particle.x, particle.y, 2, 2);
  }

  function element(tag, css = "", text = "") {
    const item = document.createElement(tag);
    if (css) item.className = css;
    if (text) item.textContent = text;
    return item;
  }

  function control(text, action, css = "lab-button lab-outlined") {
    const button = element("button", css, text);
    button.type = "button";
    if (action) button.addEventListener("click", action);
    return button;
  }

  function createCanvas() {
    const canvas = element("canvas", "arcade-canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function preview() {
    const canvas = createCanvas();
    canvas.classList.add("arcade-preview");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    const room = layouts.Reporting;
    if (ctx) {
      paint(ctx, room, room.stations, new Set([0]), { ...createPlayer(), x: 241, y: 129 }, 0);
    }
    return canvas;
  }

  function mount(container, scenario, { onDispatch, sound, active, musicButton }) {
    const room = layouts[scenario.area];
    const stations = room.stations.slice(0, scenario.evidence.length);
    const clues = new Set();
    const player = createPlayer();
    const canvas = createCanvas();
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inputs = new Set();
    const particles = [];
    let frame;
    let lastTime = 0;
    let jump = false;
    let tapDirection = 0;
    let tapUntil = 0;
    let returnFocus;

    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", room.name + " platform game");
    canvas.setAttribute("aria-describedby", "arcade-instructions");
    canvas.textContent = "Use the clue list below to read the evidence.";

    const header = element("header", "arcade-top");
    header.append(element("h2", "", room.name));
    const count = element("p", "arcade-count");
    header.append(count);
    const board = element("div", "arcade-board");
    const prompt = element("p", "arcade-prompt");
    board.append(canvas, prompt);
    const help = element("p", "arcade-instructions", "Move with A / D or ← / →. Jump with Space or ↑. Press E at a terminal.");
    help.id = "arcade-instructions";
    const status = element("p", "arcade-status");
    status.setAttribute("role", "status");
    const keys = element("div", "arcade-controls");
    const left = control("←", null);
    const right = control("→", null);
    left.setAttribute("aria-label", "Move left");
    right.setAttribute("aria-label", "Move right");
    const jumpButton = control("Jump", event => {
      if (event.detail === 0) requestJump();
    });
    jumpButton.addEventListener("pointerdown", event => {
      event.preventDefault();
      requestJump();
    });
    keys.append(left, right, jumpButton, control("Inspect", interact, "lab-button lab-primary"));

    const accessible = element("details", "arcade-access");
    accessible.append(element("summary", "", "Use terminals without movement"));
    const evidenceButtons = element("div", "arcade-access-choices");
    const access = scenario.evidence.map(([label], index) =>
      control(label, event => inspect(index, event.currentTarget)));
    const openDispatch = control("Open dispatch", event => dispatchCase(event.currentTarget), "lab-button lab-primary");
    evidenceButtons.append(...access, openDispatch);
    accessible.append(evidenceButtons);

    const dialog = element("dialog", "arcade-clue");
    const title = element("h2");
    title.id = "arcade-clue-title";
    dialog.setAttribute("aria-labelledby", title.id);
    const body = element("p");
    const done = control("Back to the floor", () => dialog.close(), "lab-button lab-primary");
    dialog.append(title, body, done);
    dialog.addEventListener("close", restoreFocus);

    const consoleDialog = element("dialog", "arcade-console");
    const consoleHeader = element("header", "arcade-console-header");
    const consoleTitle = element("h2", "", "Dispatch console");
    consoleTitle.id = "arcade-console-title";
    consoleDialog.setAttribute("aria-labelledby", consoleTitle.id);
    const stage = element("p", "arcade-console-stage");
    const badge = element("div", "arcade-console-label");
    badge.append(consoleTitle, stage);
    const consoleActions = element("div", "arcade-console-actions");
    consoleActions.append(musicButton, control("Return to floor", () => consoleDialog.close()));
    const consoleBody = element("div", "arcade-console-body");
    consoleHeader.append(badge, consoleActions);
    consoleDialog.append(consoleHeader, consoleBody);
    consoleDialog.addEventListener("close", restoreFocus);

    function restoreFocus() {
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    }
    container.append(header, board, keys, help, status, accessible, dialog, consoleDialog);
    if (!ctx) {
      accessible.open = true;
      board.hidden = keys.hidden = help.hidden = true;
    }

    function refresh() {
      count.textContent = clues.size + " / " + stations.length + " clues";
      access.forEach((button, index) => {
        button.textContent = scenario.evidence[index][0] + (clues.has(index) ? " · read" : "");
      });
      openDispatch.disabled = clues.size !== stations.length;
    }

    function emit(x, y, color) {
      if (reducedMotion) return;
      for (let i = 0; i < 10; i++) {
        const angle = i * Math.PI / 5;
        particles.push({ x, y, vx: Math.cos(angle) * 35, vy: Math.sin(angle) * 40, life: 0.55, color });
      }
    }

    function inspect(index, opener) {
      if (dialog.open || consoleDialog.open) return;
      if (!clues.has(index)) {
        clues.add(index);
        const { x, y } = stations[index];
        emit(x, y - 25, room.accent);
        sound.effect(clues.size === stations.length ? "clear" : "clue");
        status.textContent = clues.size === stations.length ? "All clues collected. Dispatch unlocked." : "Clue added to the case file.";
      }
      const [label, content] = scenario.evidence[index];
      returnFocus = opener;
      title.textContent = label;
      body.textContent = content;
      resetInput();
      refresh();
      dialog.showModal();
      done.focus();
    }

    function dispatchCase(opener) {
      if (clues.size !== stations.length) {
        status.textContent = "Read the remaining clues to unlock dispatch.";
        return;
      }
      if (dialog.open || consoleDialog.open) return;
      returnFocus = opener;
      resetInput();
      consoleDialog.showModal();
      if (!consoleBody.childElementCount) {
        sound.effect("clue");
        onDispatch();
      } else {
        consoleBody.querySelector("h2[tabindex]")?.focus({ preventScroll: true });
      }
    }

    function interact() {
      if (!active || dialog.open || consoleDialog.open) return;
      const index = stations.findIndex(station => withinReach(player, station));
      if (index !== -1) {
        inspect(index, canvas);
      } else if (withinReach(player, dispatch, 27)) {
        dispatchCase(canvas);
      } else {
        status.textContent = "Move closer to a terminal to inspect it.";
      }
    }

    function resetInput() {
      inputs.clear();
      jump = false;
      tapUntil = 0;
    }

    function requestJump() {
      if (active && !dialog.open && !consoleDialog.open && player.grounded) {
        jump = true;
        sound.effect("jump");
      }
    }

    function bindDirection(button, direction) {
      button.addEventListener("pointerdown", event => {
        event.preventDefault();
        inputs.add(direction);
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener("lostpointercapture", () => inputs.delete(direction));
      button.addEventListener("click", event => {
        if (event.detail === 0) {
          tapDirection = direction;
          tapUntil = performance.now() + 175;
        }
      });
    }

    bindDirection(left, -1);
    bindDirection(right, 1);
    const movementKeys = new Map([["a", -1], ["arrowleft", -1], ["d", 1], ["arrowright", 1]]);
    canvas.addEventListener("keydown", event => {
      const key = event.key.toLowerCase();
      const direction = movementKeys.get(key);
      if (!direction && ![" ", "w", "arrowup", "e", "enter"].includes(key)) return;
      event.preventDefault();
      if (direction) inputs.add(key);
      else if (!event.repeat) {
        if (key === "e" || key === "enter") interact();
        else requestJump();
      }
    });
    canvas.addEventListener("keyup", event => inputs.delete(event.key.toLowerCase()));
    canvas.addEventListener("blur", resetInput);
    const events = new AbortController();
    window.addEventListener("blur", resetInput, { signal: events.signal });
    document.addEventListener("visibilitychange", sync, { signal: events.signal });

    function tick(now) {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.03) : 0;
      lastTime = now;
      if (!dialog.open && !consoleDialog.open) {
        const held = [...inputs].map(key => movementKeys.get(key) || key);
        const direction = (Number(held.includes(1)) - Number(held.includes(-1))) || (now < tapUntil ? tapDirection : 0);
        if (!advance(player, room.decks, direction, jump, dt)) {
          status.textContent = "Back at the entrance. Your collected clues are safe.";
          emit(player.x, player.y - 10, room.accent);
        }
        jump = false;
      }

      const index = stations.findIndex(station => withinReach(player, station));
      const message = index >= 0 ? "Inspect · " + scenario.evidence[index][0]
        : withinReach(player, dispatch, 27) ? (clues.size === stations.length ? "Inspect · Open dispatch" : "Dispatch locked · Collect the clues")
        : "Collect the clues, then reach dispatch";
      if (prompt.textContent !== message) prompt.textContent = message;
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 45 * dt;
        if (particle.life <= 0) particles.splice(i, 1);
      }
      paint(ctx, room, stations, clues, player, reducedMotion ? 0 : now / 1000, particles);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      resetInput();
      lastTime = 0;
      if (active && !document.hidden && ctx) frame = requestAnimationFrame(tick);
    }

    refresh();
    sync();
    return {
      setActive(value) { active = value; sync(); },
      renderConsole(label, nodes, focus) {
        stage.textContent = label;
        consoleBody.replaceChildren(...nodes);
        consoleBody.scrollTop = 0;
        if (label === "Case complete") {
          status.textContent = "Case complete. Reopen dispatch to review your results.";
          emit(dispatch.x, dispatch.y - 27, "#a8fbe0");
        }
        focus?.focus({ preventScroll: true });
      },
      dispose() { events.abort(); cancelAnimationFrame(frame); }
    };
  }

  window.SupportLabArcade = { mount, preview };
})();
