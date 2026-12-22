// Semana 1 do plano IdleHub: nota 0–100, medidor de sorte, fase da lua, bônus de descanso e diário da noite.
import { qualityRatio } from "./quality.js?v=2.0.0-f6fa7732";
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
// Raridades acima do dourado (sorteio por hash da captura, sem gastar o RNG).
export const ALBINO_CHANCE = 1 / 20000, ENCANTADO_CHANCE = 1 / 100000;
export const VARIANTS = { albino: { name: "Albino", icon: "🤍", mult: 6 }, encantado: { name: "Encantado", icon: "🔮", mult: 12 } };
export const amazonHour = (now) => new Date(now - 4 * 3600000).getUTCHours(); // horário de Manaus
export const isNight = (now) => { const h = amazonHour(now); return h >= 18 || h < 6; };
// Clima igual para todos: muda a cada hora, sorteio fixo pela hora (o mesmo em todo aparelho e no servidor).
export const WEATHERS = [
  { id: "limpo", name: "Céu limpo", icon: "☀️", text: "Sem efeito.", xp: 1, size: 1, gold: 1, golden: 1 },
  { id: "chuva", name: "Chuva", icon: "🌧️", text: "+15% XP.", xp: 1.15, size: 1, gold: 1, golden: 1 },
  { id: "cheia", name: "Rio cheio", icon: "🌊", text: "Peixes 10% maiores.", xp: 1, size: 1.1, gold: 1, golden: 1 },
  { id: "seca", name: "Vazante", icon: "🏜️", text: "+15% ouro.", xp: 1, size: 1, gold: 1.15, golden: 1 },
  { id: "friagem", name: "Friagem", icon: "🌬️", text: "Dourados 50% mais frequentes.", xp: 1, size: 1, gold: 1, golden: 1.5 },
];
let wxHour = NaN, wxNow = null;
export function weatherAt(now = Date.now()) {
  const h = Math.floor(now / 3600000);
  if (h === wxHour) return wxNow;
  const x = Math.abs(Math.sin(h * 12.9898 + 78.233) * 43758.5453) % 1;
  const w = x < 0.3 ? 0 : x < 0.55 ? 1 : x < 0.72 ? 2 : x < 0.88 ? 3 : 4;
  wxHour = h;
  return (wxNow = Object.freeze({ ...WEATHERS[w], ends: (h + 1) * 3600000 }));
}
// Lendário da semana: um peixe de raridade máxima vale o dobro por 7 dias (troca na segunda, UTC).
import { fish as FISH_ALL } from "./data.js?v=2.0.0-f6fa7732";
const LEGENDS = FISH_ALL.filter((f) => f.rarity >= 5);
export const LEGEND_MULT = 2;
export const legendWeek = (now = Date.now()) => Math.floor((Math.floor(now / 864e5) + 3) / 7);
export const legendOfWeek = (now = Date.now()) => LEGENDS.length ? LEGENDS[(legendWeek(now) * 7919) % LEGENDS.length] : null;
export const legendEnds = (now = Date.now()) => (legendWeek(now) + 1) * 7 * 864e5 - 3 * 864e5;
// Selo do álbum: bronze = registrada, prata = nota 60+, ouro = nota 90+.
export const medalOf = (id, r) => { if (!r) return null; const n = scoreOf(id, r.weight); return n >= 90 ? { id: "ouro", icon: "🥇" } : n >= 60 ? { id: "prata", icon: "🥈" } : { id: "bronze", icon: "🥉" }; };
