// Short chime for timers. Browsers (iOS especially) only allow audio that
// was started from a tap, so call unlockAudio() inside a tap handler first;
// chime() can then play later, e.g. when a countdown ends.
let ctx = null;

export function unlockAudio() {
  try {
    if (!ctx) {
      let AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    // A silent blip keeps iOS from blocking the first real sound.
    let o = ctx.createOscillator();
    let g = ctx.createGain();
    g.gain.value = 0;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.01);
  } catch {}
}

// Two rising beeps, plus a buzz on phones that support it.
export function chime() {
  try {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch {}
  try {
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    let now = ctx.currentTime;
    [
      [880, 0],
      [1318.5, 0.18],
    ].forEach(([freq, at]) => {
      let o = ctx.createOscillator();
      let g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(0.35, now + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(now + at);
      o.stop(now + at + 0.32);
    });
  } catch {}
}
