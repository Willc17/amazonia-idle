// Semana 1 do plano IdleHub: nota 0–100, medidor de sorte, fase da lua, bônus de descanso e diário da noite.
import { qualityRatio } from "./quality.js";
export const LUCK_MAX = 150; // capturas sem dourado até o próximo dourado garantido
export const REST_AWAY_MS = 12 * 3600000, REST_MS = 30 * 60000; // fora 12 h+ → XP em dobro por 30 min
export const DIARY_MIN_MS = 30 * 60000;
export const MOON_BONUS = 1.5;
export const scoreOf = (id, weight) => Math.round(qualityRatio(id, weight) * 100);
const SYNODIC = 29.530588853, NEW_MOON = 947182440000; // lua nova de 06/01/2000 18:14 UTC
const PHASES = [["Lua nova", "🌑"], ["Lua crescente", "🌒"], ["Quarto crescente", "🌓"], ["Crescente gibosa", "🌔"], ["Lua cheia", "🌕"], ["Minguante gibosa", "🌖"], ["Quarto minguante", "🌗"], ["Lua minguante", "🌘"]];
export function moonPhase(now = Date.now()) {
  const age = (((now - NEW_MOON) / 864e5) % SYNODIC + SYNODIC) % SYNODIC;
  const i = Math.floor((age / SYNODIC) * 8 + 0.5) % 8;
  return { i, name: PHASES[i][0], icon: PHASES[i][1] };
}
// Cada dia 1 em cada 8 espécies "sobe com a lua" e vale +50%.
export const moonDay = (now = Date.now()) => Math.floor(now / 864e5);
export const moonFavored = (id, now = Date.now()) => (id + moonDay(now)) % 8 === 0;
export const restActive = (s, now = Date.now()) => (s.restUntil || 0) > now;
