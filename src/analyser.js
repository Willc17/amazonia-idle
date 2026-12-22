// Analisador de caça: amostra 400 tentativas numa CÓPIA do estado, com semente fixa e isca natural.
// Estimativa do seu equipamento atual; não altera o save nem consome iscas.
import { catchFish, cycleSeconds } from "./engine.js?v=2.0.0-14b7aeb7";
import { FRAGMENT_CHANCE } from "./relics.js?v=2.0.0-14b7aeb7";
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export function analyzeArea(state, area, now = Date.now(), samples = 400) {
  const s = structuredClone(state);
  s.area = area;
  s.auto = false;
  s.useBait = false;
  s.plan = { ...s.plan, area, bait: "natural", autoBuy: false, mode: "free", target: -1 };
  const rng = seeded(1234 + area),
    count = {};
  let caught = 0,
    coins = 0;
  const xp0 = s.xp;
  for (let i = 0; i < samples; i++) {
    const c = catchFish(s, rng, { now, store: false, pull: false });
    if (c.escaped) continue;
    caught++;
    coins += c.value;
    count[c.id] = (count[c.id] || 0) + 1;
  }
  const perHour = 3600 / cycleSeconds(state);
  return {
    area,
    captureRate: caught / samples,
    xpH: Math.round(((s.xp - xp0) / samples) * perHour),
    coinsH: Math.round((coins / samples) * perHour),
    attemptsH: Math.round(perHour),
    fragmentsH: +(perHour * (caught / samples) * FRAGMENT_CHANCE).toFixed(1),
    species: Object.entries(count)
      .map(([id, n]) => ({ id: +id, pct: (n / caught) * 100 }))
      .sort((a, b) => b.pct - a.pct),
  };
}
