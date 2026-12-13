// Synthesised sound: WebAudio only, no files. Cast whoosh, bobber
// plip, bite alarm, reel clicks that quicken with tension, line
// creaks in the red, splash and fanfare on the catch.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, seconds, type, gain, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const now = ac.currentTime;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    amp.gain.setValueAtTime(gain || 0.08, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  function noise(seconds, gain, filterFreq) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const length = Math.floor(ac.sampleRate * seconds);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ac.createBufferSource();
    source.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 900;
    const amp = ac.createGain();
    amp.gain.value = gain || 0.12;
    source.connect(filter).connect(amp).connect(ac.destination);
    source.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    cast() { noise(0.32, 0.1, 1600); tone(520, 0.3, 'sine', 0.04, 900); },
    plip() { tone(740, 0.12, 'sine', 0.07, 380); noise(0.14, 0.06, 900); },
    bite() {
      tone(1180, 0.1, 'square', 0.06);
      setTimeout(() => tone(1180, 0.14, 'square', 0.07), 120);
    },
    hook() { tone(300, 0.16, 'triangle', 0.1, 620); noise(0.25, 0.14, 700); },
    reelClick(tension) { tone(900 + tension * 9, 0.03, 'square', 0.025); },
    creak() { tone(140 + Math.random() * 60, 0.22, 'sawtooth', 0.035, 90); },
    splash(big) { noise(big ? 0.55 : 0.3, big ? 0.2 : 0.12, 650); tone(280, 0.3, 'sine', 0.06, 120); },
    snap() { tone(1600, 0.09, 'square', 0.1, 300); noise(0.2, 0.12, 2400); },
    caught(rarity) {
      const base = [523, 659, 784, 1046, 1318];
      const notes = rarity >= 2 ? base : base.slice(0, 3);
      notes.forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.1), i * 115));
      noise(0.7, 0.05, 2600);
    },
    escape() { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.08), i * 150)); },
    click() { tone(660, 0.06, 'triangle', 0.05); },
  };
}
