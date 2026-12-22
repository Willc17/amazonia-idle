// Trilha e ambiente do rio, 100% sintetizados: água, chuva, pássaros, grilos e uma música calma
// que se compõe sozinha compasso a compasso. Sem amostras, sem rede. Só toca com o som ligado.
const SCALE = [0, 2, 4, 7, 9]; // pentatônica maior
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// Cada clima musical: tônica, compasso (s), acordes (graus em semitons) e quantas notas em média.
export const MOODS = {
  village: { root: 62, bar: 3.4, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], notes: 5, pad: 1 },
  river: { root: 57, bar: 4, chords: [[0, 7, 12], [5, 9, 16], [0, 4, 11], [7, 12, 14]], notes: 4, pad: 1 },
  night: { root: 53, bar: 5, chords: [[0, 7, 14], [9, 12, 16], [5, 12, 16], [2, 9, 12]], notes: 2.6, pad: 1.25 },
  battle: { root: 50, bar: 2.2, chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], notes: 7, pad: 0.8, drum: true },
};
export function moodFor({ tab = "", phase = "day", battle = false } = {}) {
  if (battle) return "battle";
  if (phase === "night") return "night";
  return tab === "fish" ? "river" : "village";
}
// Notas de um compasso: puro e testável. `rnd` devolve 0..1.
export function composeBar(mood, bar, rnd = Math.random) {
  const m = MOODS[mood] || MOODS.village, chord = m.chords[bar % m.chords.length], out = [], steps = 8;
  for (let i = 0; i < steps; i++) {
    const strong = i % 4 === 0;
    if (rnd() > (m.notes / steps) * (strong ? 1.5 : 0.85)) continue;
    // Tempo forte cai no acorde; o resto passeia pela escala.
    const deg = strong ? chord[Math.floor(rnd() * chord.length)] : SCALE[Math.floor(rnd() * SCALE.length)];
    const semis = m.drum && !strong ? chord[Math.floor(rnd() * 3)] : deg;
    out.push({ at: (i / steps) * m.bar, freq: hz(m.root + 12 + semis + (rnd() < 0.2 ? 12 : 0)), vol: strong ? 1 : 0.6 + rnd() * 0.25 });
  }
  return { bar: m.bar, pad: chord.map((c) => hz(m.root + c)), bass: hz(m.root - 12 + (chord[0] % 12)), notes: out, padVol: m.pad, drum: !!m.drum };
}
function noise(c, seconds = 3) {
  const n = Math.floor(c.sampleRate * seconds), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 6; }
  // Emenda sem estalo: funde o fim com o começo.
  const f = Math.floor(n * 0.08);
  for (let i = 0; i < f; i++) d[n - f + i] = d[n - f + i] * (1 - i / f) + d[i] * (i / f);
  return b;
}
// Monta os canais num contexto (real ou offline, para teste) e devolve quem agenda cada compasso.
export function buildScape(c) {
  const master = c.createGain(), music = c.createGain(), nature = c.createGain(), echo = c.createDelay(1), back = c.createGain(), wet = c.createGain();
  master.gain.value = 0; music.gain.value = 1.8; nature.gain.value = 1;
  echo.delayTime.value = 0.38; back.gain.value = 0.34; wet.gain.value = 0.3;
  music.connect(master); music.connect(echo); echo.connect(back); back.connect(echo); echo.connect(wet); wet.connect(master); nature.connect(master); master.connect(c.destination);
  const buf = noise(c);
  const bed = (type, freq, vol, rate = 1) => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; s.loop = true; s.playbackRate.value = rate; f.type = type; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(nature); s.start();
    return { f, g };
  };
  const water = bed("lowpass", 620, 0.07), ripple = bed("bandpass", 1500, 0.03, 1.7), rain = bed("highpass", 2600, 0, 2.6);
  const tone = (freq, at, len, vol, type = "sine", out = music, attack = 0.008) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.05);
    return o;
  };
  return {
    master, music, nature,
    // Um compasso inteiro de música, agendado a partir de `at`.
    bar(b, at) {
      for (const f of b.pad) for (const cents of [-4, 5]) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(f, at); o.detune?.setValueAtTime?.(cents, at);
        const v = 0.017 * b.padVol;
        g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + b.bar * 0.35); g.gain.linearRampToValueAtTime(0.0001, at + b.bar * 1.25);
        o.connect(g); g.connect(music); o.start(at); o.stop(at + b.bar * 1.3);
      }
      tone(b.bass, at, b.bar * 0.9, 0.07, "triangle", music, 0.03);
      // Kalimba: fundamental longa e um toque metálico que some logo.
      for (const n of b.notes) { tone(n.freq, at + n.at, 1.5, 0.062 * n.vol); tone(n.freq * 2.99, at + n.at, 0.16, 0.014 * n.vol); }
      if (b.drum) for (const k of [0, 0.375, 0.5, 0.875]) { const o = tone(k ? 92 : 74, at + k * b.bar, 0.26, k ? 0.1 : 0.16, "sine", music, 0.004); o.frequency.exponentialRampToValueAtTime?.(44, at + k * b.bar + 0.2); }
    },
    // Bichos do momento: pássaros de dia, grilos e sapo à noite.
    life(phase, wet, at, span, rnd = Math.random) {
      if (phase === "night") {
        for (let t = rnd() * 0.6; t < span; t += 0.9 + rnd() * 0.8) for (let k = 0; k < 4; k++) tone(4300 + rnd() * 60, at + t + k * 0.055, 0.045, 0.007, "sine", nature, 0.01);
        if (rnd() < 0.4) { const o = tone(170, at + rnd() * span * 0.7, 0.24, 0.035, "sawtooth", nature, 0.02); o.frequency.linearRampToValueAtTime?.(118, at + span); }
      } else if (!wet) {
        const calls = rnd() < 0.7 ? 1 + Math.floor(rnd() * 2) : 0;
        for (let i = 0; i < calls; i++) {
          const base = 2100 + rnd() * 1500, t = at + rnd() * span * 0.8, n = 2 + Math.floor(rnd() * 4);
          for (let k = 0; k < n; k++) { const s = t + k * 0.13, o = tone(base * (1 + rnd() * 0.12), s, 0.1, 0.012, "sine", nature, 0.015); o.frequency.exponentialRampToValueAtTime?.(base * (rnd() < 0.5 ? 1.35 : 0.8), s + 0.09); }
        }
      }
    },
    weather(wet, at) { rain.g.gain.setTargetAtTime(wet ? 0.2 : 0, at, 1.2); water.g.gain.setTargetAtTime(wet ? 0.09 : 0.07, at, 1.2); ripple.f.frequency.setTargetAtTime(1300 + Math.random() * 500, at, 1.5); },
  };
}

export function createSoundscape(get) {
  let c = null, rig = null, timer = 0, next = 0, bar = 0, seed = null, on = false;
  const wanted = () => { const g = get(); return g.enabled && !globalThis.document?.hidden ? g : null; };
  function loop() {
    const g = wanted();
    if (!g || !c) return stop();
    try {
      const now = c.currentTime;
      if (next < now) next = now + 0.1;
      if (next - now < 1.2) {
        const mood = moodFor(g);
        // Tema que se repete a cada 4 compassos e se renova a cada 16: vira melodia, não sorteio.
        if (!seed || seed.mood !== mood || bar % 16 === 0) seed = { mood, theme: [] };
        const slot = bar % 4, b = (seed.theme[slot] ??= composeBar(mood, slot));
        if (g.music !== false) rig.bar(b, next);
        rig.life(g.phase, g.weather === "rain", next, b.bar);
        rig.weather(g.weather === "rain", next);
        next += b.bar; bar++;
      }
      rig.master.gain.setTargetAtTime(g.volume * 1.5, now, 0.6);
    } catch { return stop(); }
    timer = setTimeout(loop, 400);
  }
  function stop() {
    clearTimeout(timer); on = false;
    try { if (c) { rig.master.gain.setTargetAtTime(0, c.currentTime, 0.08); setTimeout(() => { if (!on) c?.suspend?.(); }, 350); } } catch { /* áudio indisponível */ }
  }
  // Chamar num toque/tecla ou quando a preferência mudar.
  function sync() {
    if (!wanted()) { if (on) stop(); return false; }
    const A = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!A) return false;
    try {
      c ??= new A();
      rig ??= buildScape(c);
      if (c.state === "suspended") c.resume();
    } catch { return false; }
    if (!on) { on = true; next = 0; loop(); }
    return true;
  }
  globalThis.document?.addEventListener?.("visibilitychange", () => (globalThis.document.hidden ? stop() : c && sync()));
  return { sync, stop, get playing() { return on; } };
}
