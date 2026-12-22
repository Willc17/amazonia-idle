// Copa semanal: modalidade individual e local com regras que mudam a cada semana.
// Não há adversários: as faixas são metas fixas e o recorde é apenas do próprio jogador.
import { fish, areas, FISH_MAX } from "./data.js?v=2.0.0-f6fa7732";
import { traits } from "./content.js?v=2.0.0-f6fa7732";

const WEEK = 604800000;
// 1970-01-05 foi segunda-feira: as semanas começam segunda 00:00 UTC.
const MONDAY_OFFSET = 4 * 86400000;
export const CUP_ATTEMPTS = 120;
export const CUP_LEVEL = 3;

export const cupRules = [
  {
    id: "predators",
    name: "Copa dos Predadores",
    areas: [0, 1, 2],
    technique: "surface",
    summary:
      "Só predadores pontuam: 10 pontos por kg. Arremesso de superfície multiplica por 1,25.",
    tiers: [60, 180, 400],
  },
  {
    id: "variety",
    name: "Maratona da Várzea",
    areas: [0, 1, 3],
    technique: "survey",
    summary:
      "2 pontos por captura e 12 por espécie inédita nesta copa. Amostragem científica dá +1 por captura.",
    tiers: [50, 120, 200],
  },
  {
    id: "giants",
    name: "Gigantes do Fundo",
    areas: [3, 4, 5],
    technique: "bottom",
    summary:
      "Bagres pontuam: 3 por captura e 10 por kg do maior exemplar da semana. Pesca de fundo multiplica por 1,25.",
    tiers: [40, 150, 400],
  },
  {
    id: "release",
    name: "Soltura Consciente",
    areas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    technique: "survey",
    summary:
      "Somente capturas soltas ou estudadas pontuam: 3 + 2 por raridade. Amostragem científica multiplica por 1,25.",
    tiers: [40, 120, 260],
  },
];
export const cupRewards = [
  { coins: 150, research: 5, parts: 0, label: "Bronze" },
  { coins: 350, research: 12, parts: 1, label: "Prata" },
  { coins: 700, research: 25, parts: 2, label: "Ouro" },
];

export const cupWeek = (now = Date.now()) =>
  Math.floor((now - MONDAY_OFFSET) / WEEK);
export const ruleForWeek = (week) => cupRules[((week % 4) + 4) % 4];
export const weekEndsAt = (week) => (week + 1) * WEEK + MONDAY_OFFSET;
export const blankCup = () => ({
  week: 0,
  score: 0,
  attempts: 0,
  biggest: 0,
  species: [],
  claims: [],
  best: {},
});

export function syncCup(s, now = Date.now()) {
  if (!s.activities.cup) s.activities.cup = blankCup();
  const cup = s.activities.cup,
    week = cupWeek(now);
  if (week > cup.week) {
    Object.assign(cup, {
      week,
      score: 0,
      attempts: 0,
      biggest: 0,
      species: [],
      claims: [],
    });
  }
  return cup;
}

const level = (s) => 1 + Math.floor(Math.sqrt(s.xp / 35));
export function cupStatus(s, now = Date.now()) {
  const cup = syncCup(s, now),
    rule = ruleForWeek(cup.week),
    open = rule.areas.filter((a) => s.unlocked.includes(a));
  let blocker = "";
  if (level(s) < CUP_LEVEL) blocker = `Requer nível ${CUP_LEVEL}.`;
  else if (!open.length)
    blocker =
      "Desbloqueie " + rule.areas.map((a) => areas[a][0]).join(" ou ") + ".";
  return {
    cup,
    rule,
    open,
    blocker,
    left: Math.max(0, CUP_ATTEMPTS - cup.attempts),
    tier: rule.tiers.filter((t) => cup.score >= t).length,
    endsAt: weekEndsAt(cup.week),
  };
}

export function cupAllowed(s, area, now = Date.now()) {
  const st = cupStatus(s, now);
  return !st.blocker && st.left > 0 && st.rule.areas.includes(area);
}

// Pontua uma tentativa feita no modo Copa. Retorna true quando o limite semanal encerra a rotina.
export function scoreCup(s, c, routeAction, now = Date.now()) {
  if (!s.plan.enabled || s.plan.mode !== "cup") return false;
  const { cup, rule } = cupStatus(s, now);
  if (!rule.areas.includes(s.area) || cup.attempts >= CUP_ATTEMPTS)
    return true;
  cup.attempts++;
  if (!c.escaped) {
    const bonus = s.plan.technique === rule.technique;
    const t = traits(c.id);
    let gained = 0;
    if (rule.id === "predators" && t.predator)
      gained = c.weight * 10 * (bonus ? 1.25 : 1);
    if (rule.id === "variety") {
      gained = 2 + (bonus ? 1 : 0);
      if (!cup.species.includes(c.id)) gained += 12;
    }
    if (rule.id === "giants" && t.catfish) {
      gained = 3;
      if (c.weight > cup.biggest) {
        gained += (c.weight - cup.biggest) * 10 * (bonus ? 1.25 : 1);
        cup.biggest = c.weight;
      }
    }
    if (rule.id === "release" && routeAction === "release")
      gained = (3 + 2 * fish[c.id].rarity) * (bonus ? 1.25 : 1);
    if (!cup.species.includes(c.id)) cup.species.push(c.id);
    cup.score = Math.round((cup.score + gained) * 100) / 100;
    if (cup.score > (cup.best[rule.id] || 0)) cup.best[rule.id] = cup.score;
  }
  return cup.attempts >= CUP_ATTEMPTS;
}

export function claimCupTier(s, index, now = Date.now()) {
  const st = cupStatus(s, now),
    reward = cupRewards[index];
  if (
    !reward ||
    st.cup.claims.includes(index) ||
    st.cup.score < st.rule.tiers[index]
  )
    return false;
  st.cup.claims.push(index);
  s.coins += reward.coins;
  s.research.points += reward.research;
  s.supplies.parts += reward.parts;
  if (s.wallet) s.wallet.gems += [5, 10, 20][index];
  return true;
}

export function validateCup(c) {
  if (c === undefined || c === null) return blankCup();
  const int = (v, max = 1e9) => Number.isInteger(v) && v >= 0 && v <= max;
  const num = (v, max = 1e9) => Number.isFinite(v) && v >= 0 && v <= max;
  if (
    typeof c !== "object" ||
    !int(c.week, 1e7) ||
    !num(c.score) ||
    !int(c.attempts, CUP_ATTEMPTS) ||
    !num(c.biggest, 1e4) ||
    !Array.isArray(c.species) ||
    c.species.some((id) => !int(id, FISH_MAX)) ||
    new Set(c.species).size !== c.species.length ||
    !Array.isArray(c.claims) ||
    c.claims.some((i) => !int(i, 2)) ||
    new Set(c.claims).size !== c.claims.length ||
    !c.best ||
    typeof c.best !== "object"
  )
    throw new Error("Save inválido: copa");
  const best = {};
  for (const [k, v] of Object.entries(c.best)) {
    if (!cupRules.some((r) => r.id === k) || !num(v))
      throw new Error("Save inválido: copa.recorde");
    best[k] = v;
  }
  return {
    week: c.week,
    score: c.score,
    attempts: c.attempts,
    biggest: c.biggest,
    species: [...c.species],
    claims: [...c.claims],
    best,
  };
}
