// Tiny WebAudio garden sounds, made in code: a soft plip for
// watering, a pop for planting and a bright chime for a harvest.
// No audio files, no network, and silence until the player acts.

export function createAudio() {
  let context = null;
  function ensure() {
    if (!context) {
      try { context = new (window.AudioContext || window.webkitAudioContext)(); } catch { context = null; }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }
  function tone(freq, delay, length, type, gainValue) {
    const ctx = ensure(); if (!ctx) return;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(start); osc.stop(start + length);
  }
  return {
    unlock() { ensure(); },
    plant() { tone(320, 0, 0.12, 'sine', 0.12); tone(210, 0.05, 0.1, 'sine', 0.08); },
    water() { tone(720, 0, 0.09, 'sine', 0.07); tone(540, 0.07, 0.09, 'sine', 0.07); tone(880, 0.14, 0.1, 'sine', 0.06); },
    harvest() { tone(660, 0, 0.1, 'triangle', 0.12); tone(880, 0.08, 0.14, 'triangle', 0.12); },
    sell() { tone(990, 0, 0.09, 'triangle', 0.1); tone(1320, 0.08, 0.16, 'triangle', 0.1); },
    day() { tone(440, 0, 0.14, 'sine', 0.08); tone(554, 0.12, 0.2, 'sine', 0.08); },
  };
}
