// Original synthesized cues. No samples, tracking, network or autoplay.
export function createSound({ enabled = false, volume = 0.35 } = {}) {
  let context = null;
  const settings = { enabled, volume };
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
  function play(kind = "capture") {
    if (!settings.enabled || !context || context.state !== "running")
      return false;
    const notes =
      kind === "capture"
        ? [
            [523, 0, 0.1],
            [659, 0.1, 0.12],
            [784, 0.22, 0.18],
          ]
        : kind === "escape"
          ? [
              [330, 0, 0.12],
              [220, 0.12, 0.2],
            ]
          : kind === "complete"
            ? [
                [392, 0, 0.12],
                [523, 0.12, 0.12],
                [659, 0.24, 0.25],
              ]
            : [[440, 0, 0.06]];
    try {
      for (const [freq, offset, duration] of notes) {
        const oscillator = context.createOscillator(),
          gain = context.createGain(),
          start = context.currentTime + offset;
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(
          0.065 * settings.volume,
          start + 0.012,
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
      }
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
