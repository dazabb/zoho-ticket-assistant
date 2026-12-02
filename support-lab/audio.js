(function () {
  "use strict";

  const melody = [
    64, 67, null, 71, 74, null, 71, 67,
    62, 66, null, 69, 74, 72, null, 69,
    60, 64, null, 67, 71, null, 67, 64,
    59, 62, null, 66, 69, 67, null, 62,
    64, null, 71, 74, 76, 74, null, 71,
    66, null, 69, 74, 69, 67, null, 66,
    64, 67, null, 72, 76, null, 72, 67,
    62, null, 67, 71, 69, 67, null, null
  ];
  const bass = [40, 38, 36, 43];
  let context;
  let timer;
  let step = 0;
  let nextBeat = 0;
  let enabled = false;
  let active = true;

  function note(pitch, time, length, type, level) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(level, time + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + length);
  }

  function schedule() {
    if (context.state !== "running") return;
    nextBeat = Math.max(nextBeat, context.currentTime + 0.01);
    while (nextBeat < context.currentTime + 0.15) {
      const lead = melody[step % melody.length];
      if (lead) note(lead, nextBeat, 0.29, "triangle", 0.027);
      if (step % 4 === 0) note(bass[Math.floor(step / 8) % bass.length] + (step % 8 ? 7 : 0), nextBeat, 0.55, "sine", 0.042);
      nextBeat += 0.23;
      step++;
    }
  }

  function sync() {
    if (!context) return;
    clearInterval(timer);
    if (!enabled || !active || document.hidden) {
      context.suspend().catch(() => {});
      return;
    }
    context.resume().catch(() => {});
    nextBeat = context.currentTime + 0.02;
    timer = setInterval(schedule, 75);
    schedule();
  }

  async function toggle() {
    if (enabled) {
      enabled = false;
      sync();
      return false;
    }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      context ||= new Audio();
      await context.resume();
      enabled = context.state === "running";
      sync();
      return enabled;
    } catch (_) {
      return false;
    }
  }

  function effect(kind) {
    if (!enabled || !active || context?.state !== "running" || document.hidden) return;
    const notes = {
      jump: [55, 60],
      clue: [69, 76, 81],
      clear: [64, 67, 72, 79],
      review: [62, 59]
    }[kind];
    notes.forEach((pitch, index) => note(pitch, context.currentTime + index * 0.065, 0.18, "triangle", 0.04));
  }

  document.addEventListener("visibilitychange", sync);
  window.SupportLabSound = {
    toggle,
    effect,
    get enabled() { return enabled; },
    setActive(value) {
      if (active === value) return;
      active = value;
      sync();
    }
  };
})();
