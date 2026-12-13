// Synthesised sound for Tidebound Relics: card swishes, hits, coins and a victory swell,
// all WebAudio oscillators — no audio files to load.
export function createAudio() {
  let context = null;
  let muted = false;
  function ensure() {
    if (!context) {
      const Factory = window.AudioContext || window.webkitAudioContext;
      if (Factory) context = new Factory();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }
  function tone(freq, seconds, type = 'sine', gain = 0.1, delay = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    card() { tone(620, 0.09, 'triangle', 0.07, 0, 980); },
    hit() { tone(160, 0.16, 'sawtooth', 0.1, 0, 70); },
    block() { tone(340, 0.14, 'square', 0.05, 0, 240); },
    coin() { tone(1320, 0.1, 'sine', 0.08); tone(1760, 0.16, 'sine', 0.07, 0.07); },
    hurt() { tone(300, 0.22, 'sawtooth', 0.09, 0, 140); },
    turn() { tone(440, 0.12, 'triangle', 0.07); tone(587, 0.14, 'triangle', 0.06, 0.08); },
    win() { [392, 523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.36, 'triangle', 0.12, i * 0.13)); },
    lose() { [392, 330, 262, 196].forEach((freq, i) => tone(freq, 0.4, 'triangle', 0.1, i * 0.18)); },
  };
}
