// Original synthesized cues. No samples, tracking, network or autoplay.
export function createSound({ enabled = false, volume = 0.35, music = true } = {}) {
  let context = null;
  const settings = { enabled, volume, music };
  function unlock() {
    if (!settings.enabled) return false;
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return false;
    try {
      context ??= new Audio();
      if (context.state === "suspended") context.resume();
      return true;
    } catch {
      return false;
    }
  }
  // Cada nota: [frequência, início, duração, forma, volume relativo]. Sons sintetizados, sem amostras.
  const SONGS = {
  // Alerta de fisgada: dois toques agudos subindo, curto e chamativo.
  hook: [[880, 0, 0.09, "square", 0.7], [1320, 0.11, 0.09, "square", 0.7], [880, 0.26, 0.09, "square", 0.7], [1320, 0.37, 0.14, "square", 0.8]],
    capture: [[523, 0, 0.1], [659, 0.1, 0.12], [784, 0.22, 0.18]],
    escape: [[330, 0, 0.12], [220, 0.12, 0.2]],
    complete: [[392, 0, 0.12], [523, 0.12, 0.12], [659, 0.24, 0.25]],
    // Raro (◆◆◆): sininho brilhante.
    rare: [[784, 0, 0.12, "sine"], [988, 0.08, 0.14, "sine"], [1319, 0.16, 0.3, "sine", 0.8]],
    // Épico (◆◆◆◆): arpejo ascendente + brilho.
    epic: [[523, 0, 0.12], [659, 0.09, 0.12], [784, 0.18, 0.12], [1047, 0.27, 0.32, "square", 0.55], [1568, 0.3, 0.5, "sine", 0.5], [2093, 0.42, 0.45, "sine", 0.35]],
    // Lendário/dourado (◆◆◆◆◆): fanfarra com acorde, grave e cintilado.
    legendary: [[98, 0, 0.7, "sine", 1.4], [392, 0, 0.16, "sawtooth", 0.5], [523, 0.14, 0.16, "sawtooth", 0.5], [659, 0.28, 0.16, "sawtooth", 0.5], [784, 0.42, 0.7, "square", 0.6], [988, 0.42, 0.7, "square", 0.45], [1175, 0.42, 0.7, "triangle", 0.6], [1568, 0.6, 0.35, "sine", 0.45], [2093, 0.72, 0.35, "sine", 0.4], [2637, 0.84, 0.5, "sine", 0.35]],
    // Nova espécie: "descoberta" curta.
    discover: [[659, 0, 0.1, "sine"], [880, 0.1, 0.1, "sine"], [1175, 0.2, 0.28, "triangle"]],
    // Item raro (ficha, pérola, fragmento, ovo, gemas): moedinha + sino.
    drop: [[1319, 0, 0.07, "square", 0.45], [1976, 0.07, 0.22, "sine", 0.8], [2637, 0.16, 0.3, "sine", 0.5]],
    // Vitória em chefe/arena.
    victory: [[392, 0, 0.12, "square", 0.6], [392, 0.13, 0.12, "square", 0.6], [392, 0.26, 0.12, "square", 0.6], [523, 0.4, 0.5, "square", 0.7], [659, 0.4, 0.5, "triangle", 0.6], [784, 0.4, 0.5, "triangle", 0.6]],
    defeat: [[392, 0, 0.2], [330, 0.2, 0.2], [262, 0.4, 0.45]],
    // Interface: virar página, janela, prêmio, bigorna e começo de evento.
    page: [[520, 0, 0.05, "sine", 0.35], [700, 0.04, 0.07, "sine", 0.3]],
    open: [[440, 0, 0.06, "sine", 0.4], [660, 0.05, 0.1, "sine", 0.4]],
    reward: [[784, 0, 0.08, "sine"], [988, 0.07, 0.08, "sine"], [1319, 0.14, 0.12, "sine"], [1760, 0.22, 0.3, "sine", 0.6]],
    forge: [[1480, 0, 0.09, "square", 0.45], [2220, 0, 0.16, "sine", 0.5], [1480, 0.2, 0.09, "square", 0.45], [2490, 0.2, 0.26, "sine", 0.6]],
    event: [[392, 0, 0.2, "triangle"], [587, 0.16, 0.2, "triangle"], [784, 0.32, 0.2, "triangle"], [1175, 0.48, 0.6, "sine", 0.8]],
    message: [[880, 0, 0.08, "sine"], [1175, 0.09, 0.14, "sine"]],
  };
  function sparkle(start, len) {
    // Chiado curto filtrado (brilho) para épicos e lendários.
    const n = Math.floor(context.sampleRate * len), buf = context.createBuffer(1, n, context.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = context.createBufferSource(), f = context.createBiquadFilter(), g = context.createGain();
    src.buffer = buf; f.type = "highpass"; f.frequency.value = 6000;
    g.gain.setValueAtTime(0.03 * settings.volume, start);
    src.connect(f); f.connect(g); g.connect(context.destination);
    src.start(start);
  }
  function play(kind = "capture") {
    if (!settings.enabled || !context || context.state !== "running")
      return false;
    const notes = SONGS[kind] || [[440, 0, 0.06]];
    try {
      for (const [freq, offset, duration, type = "triangle", vol = 1] of notes) {
        const oscillator = context.createOscillator(),
          gain = context.createGain(),
          start = context.currentTime + offset;
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.065 * vol * settings.volume, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
      }
      if (kind === "epic" || kind === "legendary") sparkle(context.currentTime + 0.3, kind === "legendary" ? 0.9 : 0.5);
      return true;
    } catch {
      return false;
    }
  }
  return {
    settings,
    unlock,
    play,
    configure(patch) {
      if (typeof patch.enabled === "boolean") settings.enabled = patch.enabled;
      if (typeof patch.music === "boolean") settings.music = patch.music;
      if (Number.isFinite(patch.volume))
        settings.volume = Math.max(0, Math.min(1, patch.volume));
      if (!settings.enabled && context?.state === "running")
        context.suspend?.();
    },
    dispose() {
      context?.close?.();
      context = null;
    },
  };
}

// Bipe do alerta de fisgada: independente do som geral (que começa desligado).
// O navegador só libera áudio depois de um toque/tecla, então o contexto é aberto no primeiro gesto.
let hookCtx = null;
export function unlockHookSound() {
  const A = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!A) return;
  try { hookCtx ??= new A(); if (hookCtx.state === "suspended") hookCtx.resume(); } catch {}
}
export function hookBeep(volume = 0.5) {
  if (!hookCtx) unlockHookSound();
  const c = hookCtx;
  if (!c) return false;
  try {
    if (c.state === "suspended") c.resume();
    for (const [f, t, d] of [[880, 0, 0.1], [1320, 0.12, 0.1], [880, 0.28, 0.1], [1320, 0.4, 0.18]]) {
      const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + 0.02 + t;
      o.type = "square"; o.frequency.setValueAtTime(f, s);
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.12 * volume, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + 0.02);
    }
    return true;
  } catch { return false; }
}
