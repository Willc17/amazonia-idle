import { validateAqua } from "./aquarium.js";
import { validateFeatures } from "./features.js";
import { rodChance, rodSize, inSanctuary, sanctuaryPool, sanctuaryWeight, FRAGMENT_CHANCE } from "./relics.js";
import { seasonAt, petBonus, GOLDEN_CHANCE } from "./seasons.js";
import { LUCK_MAX, REST_AWAY_MS, REST_MS, DIARY_MIN_MS, MOON_BONUS, moonFavored, restActive, weatherAt, isNight, ALBINO_CHANCE, ENCANTADO_CHANCE, VARIANTS } from "./week1.js";
import { hitBoss } from "./bosses.js";
import { eventAt } from "./events.js";
import { syncQuests, claimQuest } from "./progress.js";
import { gradeOf } from "./quality.js";
import { premiumMult } from "./premium.js";
import { scoreCup, claimCupTier } from "./cup.js";
import { environmentAt } from "./environment.js";
import {
  claimMilestone,
  deliverContract,
  claimExpedition,
  completeProject,
} from "./journey.js";
import { expeditions, milestones } from "./content.js";
import {
  freshJourney,
  validateJourney,
  profile,
  poolWeights,
  prepareBait,
  guardAttempt,
  routeCapture,
  updateActivities,
  offlineLimit,
  stopRun,
} from "./journey.js";
import { fish, fishAt, areas, recipes, FISH_MAX, AREA_MAX, gearEff, gearGate, gearCost, GEAR_MAX, ESSENCE_DROP } from "./data.js";

// Pesca mais difícil: piso de chance de captura e XP de consolação quando o peixe escapa.
// Captura difícil (1.9): cada raridade tem chance-base e teto próprios; equipamento multiplica.
// Captura muito difícil (1.10): lendário começa em 0,15% e chega no máximo a 1% com tudo no topo.
// Captura no molde da referência (08/12/2026, pedido do dono): 0,3–2,9% por tentativa, teto 10%.
export const CATCH_BASE = [0.03, 0.03, 0.022, 0.016, 0.01, 0.004], // ×2 a pedido do dono (09/12/2026); nota e qualidade não mudam
  CATCH_CAP = [0.15, 0.15, 0.12, 0.09, 0.05, 0.015],
  ESCAPE_FLOOR = 0.0005, ESCAPE_XP = 0.6, XP_MULT = 3;
export const catchChance = (rarity, bonus) => {
  const r = Math.max(1, Math.min(5, rarity | 0)), base = CATCH_BASE[r];
  return Math.max(ESCAPE_FLOOR, Math.min(CATCH_CAP[r], base * (1 + 2.5 * Math.max(-0.5, bonus))));
};
export const fresh = () => ({
  version: 2,
  ...freshJourney(),
  name: "Explorador",
  coins: 120,
  xp: 0,
  area: 0,
  unlocked: [0],
  gear: { rod: 1, reel: 1, line: 1, hook: 1, bait: 1 },
  materials: { madeira: 6, metal: 6, fibra: 6 },
  essences: {},
  bag: [],
  records: {},
  caught: 0,
  released: 0,
  sold: 0,
  home: 0,
  dock: 0,
  boat: 0,
  claims: [],
  baitStock: 0,
  useBait: false,
  specialization: "explorer",
  tutorial: false,
  auto: false,
  last: Date.now(),
  tournament: {
    day: "",
    score: 0,
    count: 0,
    species: [],
    claims: [],
    claimed: false,
  },
  log: [],
});
export const level = (s) => 1 + Math.floor(Math.sqrt(s.xp / 35));
export const power = (s) =>
  recipes.reduce((sum, r) => sum + gearGate(s.gear[r.id]), 0) / 5;
// Força só para a chance de captura (curva espalhada pelos 1000 níveis).
export const catchPower = (s) => recipes.reduce((sum, r) => sum + gearEff(s.gear[r.id]), 0) / 5;
export const capacity = (s) =>
  200 + s.dock * 50 + (s.improvements?.hold || 0) * 50;
export const cycleSeconds = (s) =>
  Math.max(6, Math.round((12 - s.dock) * profile(s).time));
const dayOf = (now) => new Date(now).toISOString().slice(0, 10);
export function syncDaily(s, now = Date.now()) {
  const day = dayOf(now);
  // Rewinding the clock must never reopen a previously completed day.
  if (!s.tournament.day || day > s.tournament.day) {
    s.tournament = {
      day,
      score: 0,
      count: 0,
      species: [],
      claims: [],
      claimed: false,
    };
  }
  return s.tournament;
}
export function dailyEvent(now = Date.now()) {
  return Math.floor(now / 86400000) % 2
    ? {
        id: "research",
        name: "Dia de pesquisa",
        text: "+20% de XP por captura registrada.",
      }
    : {
        id: "supplies",
        name: "Mutirão do porto",
        text: "Um componente adicional a cada 5 capturas.",
      };
}
export const categories = [
  {
    id: "weight",
    name: "Peso acumulado",
    goal: 25,
    reward: 150,
    unit: "kg",
    value: (s) => s.tournament.score,
  },
  {
    id: "count",
    name: "Constância",
    goal: 20,
    reward: 120,
    unit: "capturas",
    value: (s) => s.tournament.count,
  },
  {
    id: "species",
    name: "Diversidade",
    goal: 5,
    reward: 180,
    unit: "espécies",
    value: (s) => s.tournament.species.length,
  },
];
// Fisgada manual: sem VIP, TODO peixe fisgado fica "na linha" e só entra se o jogador puxar a tempo.
export const PULL_RARITY = 1, PULL_MS = 20000;
// Pontos de pesca na água (0–4). Um deles tem cardume, trocando a cada 10 min por área;
// pescar no ponto do cardume soma SHOAL_BONUS (0,01 ponto percentual) à chance de captura.
export const SPOTS = 5, SHOAL_MS = 600000, SHOAL_BONUS = 0.0001;
export const shoalSpot = (area, now = Date.now()) => (Math.floor(now / SHOAL_MS) * 7 + (area | 0) * 3) % SPOTS;
export const onShoal = (s, now = Date.now()) => Number.isInteger(s.spot) && s.spot === shoalSpot(s.area, now);
export function setSpot(s, i) { i = Number(i); if (!Number.isInteger(i) || i < 0 || i >= SPOTS) return false; s.spot = i; return true; }
// Marcador da barra de tensão: função só do tempo desde a fisgada (servidor e tela calculam igual).
export const PULL_SPEED = [0, 900, 900, 900, 750, 600], PULL_ZONE = [0, 20, 20, 20, 14, 10], PULL_LAG = 400, PULL_MISS_MS = 700;
export const pullMarker = (h, t) => 50 + 46 * Math.sin((t - h.at) / PULL_SPEED[fish[h.id]?.rarity || 3]);
export const pullInZone = (h, t) => Math.abs(pullMarker(h, t) - 50) <= PULL_ZONE[fish[h.id]?.rarity || 3] / 2 + 1.5;
// Testes/simulações que modelam um jogador que sempre puxa a tempo desligam a regra.
export const PULL_RULE = { on: true };
export const needsPull = (s, f, now, options = {}) => PULL_RULE.on && !options.forced && options.pull !== false && !!s.wallet && f.rarity >= PULL_RARITY && !premiumMult(now).vip;
// Soma de bônus de captura (pura: não consome isca nem RNG). Usada pelo motor e pela explicação na tela.
// Sorteio da essência: hash do instante + estado (não usa o rng, então sementes e replays continuam iguais).
function essenceRoll(now, s) {
  let h = 2166136261 ^ (s.area | 0);
  for (const v of [Math.floor(now / 1000), now % 1000, s.xp | 0, s.caught | 0]) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619); }
  return ((h >>> 0) % 1000000) / 1000000;
}
export function catchBonus(s, now = Date.now(), baitBonus = 0) {
  const pet = s.activities ? petBonus(s) : { chance: 0 };
  return catchPower(s) * 0.055 + baitBonus + rodChance(s) + eventAt(now).chance + pet.chance + profile(s).chance + environmentAt(now, s.area).chance + (s.research.ranks?.[s.area] || 0) * 0.005;
}
// Explicação por espécie do ponto atual: chance de aparecer (peso no sorteio) e de capturar (sem isca).
export function areaOdds(s, now = Date.now()) {
  const pool = fishAt(s.area), w = poolWeights(s, pool), tot = w.reduce((n, x) => n + x, 0) || 1, bonus = catchBonus(s, now, 0);
  return pool.map((f, i) => ({ id: f.id, rarity: f.rarity, encounter: w[i] / tot, capture: catchChance(f.rarity, bonus), pull: f.rarity >= PULL_RARITY }));
}
export function catchFish(s, rng = Math.random, options = {}) {
  const now = options.now ?? Date.now();
  const sanctuary = s.supplies ? inSanctuary(s) : false;
  const pool = options.forced ? [fish[options.forced.id]] : sanctuary ? sanctuaryPool() : fishAt(s.area);
  const bait = options.forced ? { used: false, spent: 0, id: "", bonus: 0, size: 0 } : prepareBait(s),
    baited = bait.used;
  const weights = sanctuary
    ? pool.map(sanctuaryWeight)
    : poolWeights(s, pool, bait);
  let choice = rng() * weights.reduce((n, w) => n + w, 0),
    f = pool.at(-1);
  for (let i = 0; i < pool.length; i++) {
    choice -= weights[i];
    if (choice < 0) {
      f = pool[i];
      break;
    }
  }
  const setup = profile(s),
    world = eventAt(now),
    season = seasonAt(now),
    pet = s.activities ? petBonus(s) : { xp: 1, chance: 0, gold: 1 },
    wx = weatherAt(now);
  // Mais difícil (1.9): base menor, raridade pesa mais, teto 92% e piso 15% (nunca impossível).
  // Primeiro peixe da conta (tutorial): captura garantida e sem precisar puxar.
  const firstFish = !options.forced && (s.caught | 0) === 0;
  const chance = firstFish ? 1 : catchChance(f.rarity, catchBonus(s, now, bait.bonus)) + (onShoal(s, now) ? SHOAL_BONUS : 0);
  // Essência do mapa: drop raríssimo em qualquer briga fora do santuário (não usa o rng do sorteio, para não mudar sementes).
  if (!options.forced && !sanctuary && essenceRoll(now, s) < ESSENCE_DROP) { s.essences ||= {}; s.essences[s.area] = (s.essences[s.area] || 0) + 1; s.lastEssence = { area: s.area, at: now }; }
  // Sem VIP a linha só segura um peixe por vez: se já há um esperando o puxão, o novo escapa.
  const pullIt = !firstFish && needsPull(s, f, now, options), lineBusy = pullIt && s.hooked && now < s.hooked.exp;
  const prem = premiumMult(now);
  const xpFull = () =>
    (12 + f.rarity * 5) * XP_MULT *
    (s.specialization === "explorer" ? 1.15 : 1) *
    (dailyEvent(now).id === "research" ? 1.2 : 1) *
    world.xp *
    (season?.xp || 1) *
    pet.xp *
    prem.xp *
    (restActive(s, now) ? 2 : 1) *
    wx.xp *
    (1 + (s.improvements?.lab || 0) * 0.08 + (s.research.ranks?.[s.area] || 0) * 0.02);
  const hookWeight = () => +(
    f.max *
    Math.min(
      0.98,
      (0.12 + rng() * 0.7) *
        setup.size *
        rodSize(s) *
        (bait.used && bait.size ? bait.size : 1) *
        (sanctuary ? 1.25 : 1) *
        world.size *
        prem.size *
        wx.size *
        (season?.size || 1),
    )
  ).toFixed(2);
  const caught = options.forced || rng() <= chance;
  if (!caught || lineBusy || pullIt) {
    // Consolação: a briga ensina algo — 60% do XP que o peixe daria (gemas de nível continuam valendo).
    const before = s.xp;
    s.xp += Math.round(xpFull() * ESCAPE_XP);
    const up = s.wallet ? level(s) - (1 + Math.floor(Math.sqrt(before / 35))) : 0;
    if (up > 0) s.wallet.gems += up * 2;
    // Ouro da briga (como o ouro de cada abate da referência): captura é rara, o ouro não depende dela.
    const gold = Math.ceil((f.max * 1.8 + f.rarity * 4) * pet.gold * prem.gold * (season?.gold || 1));
    s.coins += gold;
    if (s.stats) s.stats.goldEarned += gold;
    if (caught && pullIt && !lineBusy) {
      // Fisgou! A briga já pagou ouro/XP; o peixe só entra se o jogador clicar em PUXAR a tempo.
      s.hooked = { id: f.id, weight: hookWeight(), at: now, exp: now + PULL_MS };
      return { escaped: true, hooked: true, coinsGain: gold, id: f.id, xpGain: s.xp - before, gems: up > 0 ? up * 2 : 0, name: f.name, rarity: f.rarity, baited, baitType: bait.id, spent: bait.spent, fallback: bait.fallback || false };
    }
    return {
      escaped: true,
      coinsGain: gold,
      id: f.id,
      rarity: f.rarity,
      xpGain: s.xp - before,
      gems: up > 0 ? up * 2 : 0,
      name: f.name,
      baited,
      baitType: bait.id,
      spent: bait.spent,
      fallback: bait.fallback || false,
    };
  }
  const weight = options.forced ? options.forced.weight : hookWeight();
  const length = +(Math.cbrt(weight) * 26).toFixed(1);
  const c = {
    id: f.id,
    weight,
    length,
    value: Math.ceil((weight * 6 + f.rarity * 4) * gradeOf(f.id, weight).mult * (season?.gold || 1) * pet.gold * prem.gold * wx.gold),
    grade: gradeOf(f.id, weight).id,
    uid: now + "-" + rng(),
    area: s.area,
    protected: false,
    tag: "",
  };
  if (s.supplies && rng() < FRAGMENT_CHANCE * world.fragments) {
    s.supplies.fragments = (s.supplies.fragments || 0) + 1;
    c.fragment = true;
  }
  const event = dailyEvent(now);
  s.caught++;
  const xpBefore = s.xp;
  s.xp += Math.round(xpFull());
  c.xpGain = s.xp - xpBefore;
  // Peixe dourado: variante colecionável rara (mais comum em evento sazonal), vale 3× mais.
  // Sem consumir o RNG (não altera a sequência das demais capturas): hash estável da própria captura.
  const goldRoll = (Math.abs(Math.sin(weight * 7919.13 + f.id * 104.729 + (now % 1e7) * 0.001)) * 1e6) % 1;
  if (moonFavored(f.id, now)) { c.value = Math.ceil(c.value * MOON_BONUS); c.moon = true; }
  // Medidor de sorte: depois de LUCK_MAX capturas sem dourado, o próximo sai dourado.
  const lucky = s.activities && (s.luck | 0) + 1 >= LUCK_MAX;
  if (s.activities && (lucky || goldRoll < GOLDEN_CHANCE * (season?.golden || 1) * wx.golden)) {
    c.golden = true;
    s.luck = 0;
    c.value *= 3;
    if (!s.activities.golden.includes(f.id)) s.activities.golden.push(f.id);
  } else if (s.activities) s.luck = (s.luck | 0) + 1;
  // Albino (1/20.000) e Encantado (1/100.000, só à noite): acima do dourado.
  const varRoll = (Math.abs(Math.sin(weight * 3571.7 + f.id * 917.31 + (now % 1e7) * 0.0013)) * 1e6) % 1;
  const variant = s.activities ? (isNight(now) && varRoll < ENCANTADO_CHANCE ? "encantado" : varRoll < ALBINO_CHANCE ? "albino" : null) : null;
  if (variant) {
    c.variant = variant;
    c.value *= VARIANTS[variant].mult;
    s.variants ||= { albino: [], encantado: [] };
    if (!s.variants[variant].includes(f.id)) s.variants[variant].push(f.id);
  }
  if (s.stats) {
    if (c.grade === "S") s.stats.sGrade++;
    else if (c.grade === "A") s.stats.aGrade++;
  }
  // Gemas: 2 por nível alcançado e 1 por exemplar nota S.
  if (s.wallet) {
    const up = level(s) - (1 + Math.floor(Math.sqrt(xpBefore / 35)));
    c.gems = Math.max(0, up) * 2 + (c.grade === "S" ? 1 : 0);
    s.wallet.gems += c.gems;
  }
  // Offline catches are sold directly, so an existing full bag is never shifted/popped.
  if (options.directSell) {
    s.coins += c.value;
    if (s.stats) s.stats.goldEarned += c.value;
    s.sold++;
  } else if (options.store !== false) {
    const { grade: _grade, fragment: _fragment, xpGain: _xp, gems: _gems, golden: _golden, moon: _moon, variant: _variant, ...stored } = c;
    s.bag.push(stored);
    if (s.bag.length > capacity(s)) {
      s.bag.shift();
      s.coins += 5;
    }
  }
  const newSpecies = !s.records[f.id],
    record =
      newSpecies ||
      weight > s.records[f.id].weight ||
      length > s.records[f.id].length;
  const rec = s.records[f.id] || { count: 0, weight: 0, length: 0 };
  rec.count++;
  rec.weight = Math.max(weight, rec.weight);
  rec.length = Math.max(length, rec.length);
  s.records[f.id] = rec;
  const material = ["madeira", "metal", "fibra"][Math.floor(rng() * 3)];
  const amount =
    1 +
    (s.caught % 5 === 0
      ? (event.id === "supplies" ? 1 : 0) +
        (s.specialization === "artisan" ? 1 : 0)
      : 0);
  s.materials[material] += amount;
  const daily = syncDaily(s, now);
  // Older offline intervals never backfill the current day's competition.
  if (daily.day === dayOf(now)) {
    daily.score += weight;
    daily.count++;
    if (!daily.species.includes(f.id)) daily.species.push(f.id);
  }
  return {
    ...c,
    name: f.name,
    material,
    amount,
    baited,
    baitType: bait.id,
    spent: bait.spent,
    fallback: bait.fallback || false,
    newSpecies,
    record,
  };
}
export function upgrade(s, id) {
  const r = recipes.find((r) => r.id === id);
  if (!r) return false;
  const n = s.gear[id], c = gearCost(r, n), cost = c.coins, mat = c.mat;
  const ess = c.essence, have = ess === null ? 0 : s.essences?.[ess] || 0;
  // Confere tudo antes de debitar.
  if (n >= GEAR_MAX || s.coins < cost || s.materials[r.mat] < mat || (ess !== null && have < c.essQty)) return false;
  s.coins -= cost;
  s.materials[r.mat] -= mat;
  if (ess !== null) s.essences[ess] = have - c.essQty;
  s.gear[id]++;
  return true;
}
export function buy(s, id) {
  if (id === "bait") {
    if (s.coins < 20) return false;
    s.coins -= 20;
    s.baitStock += 10;
    return true;
  }
  if (!["madeira", "metal", "fibra"].includes(id) || s.coins < 30) return false;
  s.coins -= 30;
  s.materials[id] += 5;
  return true;
}
export function improveHome(s) {
  const cost = 250 * (s.home + 1);
  if (s.home >= 5 || s.coins < cost) return false;
  s.coins -= cost;
  s.home++;
  return true;
}
export function improveDock(s) {
  const cost = 180 * (s.dock + 1),
    wood = 4 * (s.dock + 1);
  if (s.dock >= 3 || s.coins < cost || s.materials.madeira < wood) return false;
  s.coins -= cost;
  s.materials.madeira -= wood;
  s.dock++;
  return true;
}
export function buildBoat(s) {
  if (
    s.boat ||
    s.coins < 400 ||
    s.materials.madeira < 12 ||
    s.materials.fibra < 6
  )
    return false;
  s.coins -= 400;
  s.materials.madeira -= 12;
  s.materials.fibra -= 6;
  s.boat = 1;
  return true;
}
export function unlock(s, id) {
  const a = areas[id];
  if (
    !Number.isInteger(id) ||
    !a ||
    s.unlocked.includes(id) ||
    level(s) < a[1] ||
    s.coins < a[2] ||
    (id >= 3 && !s.boat)
  )
    return false;
  s.coins -= a[2];
  s.unlocked.push(id);
  return true;
}
export function travel(s, id) {
  if (!Number.isInteger(id) || !s.unlocked.includes(id)) return false;
  if (
    s.activities.expedition?.status === "active" &&
    id !== expeditions.find((e) => e.id === s.activities.expedition.id).area
  )
    return false;
  s.area = id;
  s.plan.area = id;
  if (s.plan.target !== -1 && fish[s.plan.target]?.area !== id)
    s.plan.target = -1;
  return true;
}
export function sell(s, includeProtected = false) {
  const items = s.bag.filter((c) => includeProtected || !c.protected),
    total = items.reduce((n, c) => n + c.value, 0);
  s.sold += items.length;
  s.coins += total;
  if (s.stats) s.stats.goldEarned += total;
  s.bag = s.bag.filter((c) => !includeProtected && c.protected);
  return total;
}
export function release(s, includeProtected = false) {
  const n = s.bag.filter((c) => includeProtected || !c.protected).length;
  s.released += n;
  s.xp += n * (s.specialization === "guardian" ? 15 : 10);
  s.coins += n * (s.specialization === "guardian" ? 10 : 8);
  s.bag = s.bag.filter((c) => !includeProtected && c.protected);
  return n;
}
// Puxar a linha: só vale dentro da janela. O peixe entra como uma captura normal (XP, mochila, registros).
// `at` = instante do toque informado pela tela; o servidor só aceita até PULL_LAG ms no passado.
export function pullHooked(s, rng = Math.random, now = Date.now(), at = now) {
  const h = s.hooked;
  if (!h) return { err: "Nenhum peixe na linha." };
  if (now > h.exp) { s.hooked = null; return { err: "Tarde demais: o peixe escapou." }; }
  if (h.miss && now < h.miss) return { err: "Linha frouxa! Espere um instante." };
  const t = Number.isFinite(at) && at <= now && at >= now - PULL_LAG && at >= h.at ? at : now;
  if (!pullInZone(h, t)) { h.miss = now + PULL_MISS_MS; return { err: "Linha frouxa! Puxe com o marcador na faixa verde.", miss: true }; }
  s.hooked = null;
  const c = catchFish(s, rng, { now, store: false, forced: h });
  const route = routeCapture(s, c, { capacity: capacity(s), offline: false });
  updateActivities(s, c, now);
  return { c, route };
}
export function performAttempt(
  s,
  rng = Math.random,
  now = Date.now(),
  away = false,
) {
  if (!s.auto)
    return { stopped: true, reason: s.run.report.reason || "manual" };
  if (!guardAttempt(s, capacity(s)))
    return { stopped: true, reason: s.run.report.reason };
  syncQuests(s, now);
  const beforeXP = s.xp,
    beforeResearch = s.research.points,
    beforeCoins = s.coins,
    c = catchFish(s, rng, { now, store: false });
  const report = s.run.report;
  if (!report.startedAt) report.startedAt = now;
  report.attempts++;
  report.lastAt = now;
  s.run.status = "running";
  let route = null;
  if (c.escaped) report.escaped++;
  else {
    route = routeCapture(s, c, { capacity: capacity(s), offline: away });
    report.captures++;
    report.weight += c.weight;
    report[
      route.action === "keep"
        ? "kept"
        : route.action === "sell"
          ? "sold"
          : "released"
    ]++;
    if (route.protected) report.protected++;
    if (route.why === "reserved") report.reserved = (report.reserved || 0) + 1;
    if (route.why === "overflow") report.overflow = (report.overflow || 0) + 1;
    report.species[c.id] = (report.species[c.id] || 0) + 1;
    if (c.newSpecies) report.newSpecies++;
    if (c.record) report.records++;
    report.materials[c.material] += c.amount;
    if (
      s.plan.enabled &&
      s.plan.mode === "research" &&
      route.action === "release"
    ) {
      s.research.points++;
      s.research.studies[c.id] = (s.research.studies[c.id] || 0) + 1;
    }
  }
  if (c.baited) report.baitUsed[c.baitType]++;
  report.coinsOut += c.spent;
  updateActivities(s, c, now);
  const bossHit = hitBoss(s, !c.escaped);
  if (bossHit) c.boss = bossHit;
  if (s.plan.enabled && s.plan.mode === "sanctuary" && s.sanctuary.left > 0) {
    s.sanctuary.left--;
    if (!s.sanctuary.left && s.auto) stopRun(s, "sanctuary-end", true);
  }
  if (scoreCup(s, c, route?.action, now) && s.auto)
    stopRun(s, "cup-limit", true);
  if (s.plan.enabled && s.plan.autoObjectives) {
    for (let i = 0; i < s.activities.quests.items.length; i++) claimQuest(s, i, now);
    if (s.plan.mode === "cup")
      for (let i = 0; i < 3; i++) claimCupTier(s, i, now);
    if (s.run.report.reason === "contract") deliverContract(s, now);
    if (s.activities.expedition?.status === "complete") claimExpedition(s);
    if (s.plan.mode === "tournament")
      for (const item of categories) claimTournament(s, item.id, now);
    for (let area = 0; area <= AREA_MAX; area++) completeProject(s, area);
    for (const item of milestones) claimMilestone(s, item.id);
  }
  report.coinsIn += Math.max(0, s.coins - beforeCoins + c.spent);
  report.xp += s.xp - beforeXP;
  report.research += s.research.points - beforeResearch;
  if (
    s.auto &&
    s.plan.enabled &&
    s.bag.length >= capacity(s) &&
    (s.plan.stopOnFull ||
      s.plan.protectNew ||
      s.plan.protectRecords ||
      s.plan.protectRare)
  )
    stopRun(s, "full", true);
  return { ...c, route: route?.action, why: route?.why || "", protected: route?.protected || false };
}
export function advanceSimulation(
  s,
  now = Date.now(),
  rng = Math.random,
  { away = false } = {},
) {
  if (!Number.isFinite(now) || now < 0) now = s.last;
  const end = Math.max(s.last, now),
    raw = Math.max(0, end - s.last),
    elapsed = Math.min(raw, offlineLimit(s) * 3600000);
  s.last = end;
  const before = { coins: s.coins, xp: s.xp, caught: s.caught },
    results = [];
  let attempts = 0,
    credited = 0;
  const goldens = [], diary = { n: 0, best: null, golden: 0, moon: 0 };
  if (s.auto) {
    const startingCarry = s.run.carryMs;
    let remaining = startingCarry + elapsed,
      cursor = end - remaining;
    while (s.auto && remaining >= cycleSeconds(s) * 1000) {
      const step = cycleSeconds(s) * 1000;
      remaining -= step;
      cursor += step;
      const c = performAttempt(s, rng, cursor, away);
      if (c.stopped) {
        remaining = 0;
        break;
      }
      attempts++;
      credited += step;
      if (c.variant) goldens.push({ id: c.id, kind: c.variant }); else if (c.golden) goldens.push({ id: c.id, kind: "dourado" });
      if (!c.escaped && c.id !== undefined) {
        diary.n++; if (c.golden) diary.golden++; if (c.moon) diary.moon++;
        const r = fish[c.id]?.rarity || 0;
        if (!diary.best || r > diary.best.r || (r === diary.best.r && c.weight > diary.best.weight)) diary.best = { id: c.id, weight: c.weight, r, at: cursor };
      }
      results.push(c);
      if (results.length > 8) results.shift();
    }
    if (raw > elapsed) s.run.report.limited = (s.run.report.limited || 0) + (raw - elapsed) / 1000;
    if (s.auto) {
      s.run.carryMs = remaining;
      s.run.report.elapsed += elapsed / 1000;
    } else {
      s.run.carryMs = 0;
      s.run.report.elapsed +=
        Math.max(0, Math.min(elapsed, credited - startingCarry)) / 1000;
    }
  }
  syncDaily(s, end);
  if (away && raw >= REST_AWAY_MS) s.restUntil = end + REST_MS;
  if (away && elapsed >= DIARY_MIN_MS && diary.n) s.diary = { at: end, from: end - raw, n: diary.n, golden: diary.golden, moon: diary.moon, best: diary.best ? { id: diary.best.id, weight: diary.best.weight, at: diary.best.at } : null };
  return {
    goldens,
    attempts,
    coins: s.coins - before.coins,
    xp: s.xp - before.xp,
    captures: s.caught - before.caught,
    seconds: elapsed / 1000,
    ignoredSeconds: (raw - elapsed) / 1000,
    results,
    reason: s.run.report.reason,
  };
}
export function offline(s, now = Date.now(), rng = Math.random) {
  return advanceSimulation(s, now, rng, { away: true });
}
export const missions = [
  {
    id: "first",
    name: "Primeiros passos",
    text: "Registre 3 capturas",
    goal: 3,
    value: (s) => s.caught,
    reward: 90,
  },
  {
    id: "release",
    name: "De volta ao rio",
    text: "Solte 5 peixes",
    goal: 5,
    value: (s) => s.released,
    reward: 120,
  },
  {
    id: "catalog",
    name: "Olhar de pesquisador",
    text: "Conheça 5 espécies",
    goal: 5,
    value: (s) => Object.keys(s.records).length,
    reward: 200,
  },
  {
    id: "craft",
    name: "Feito à mão",
    text: "Eleve qualquer equipamento a nível 3",
    goal: 3,
    value: (s) => Math.max(...Object.values(s.gear)),
    reward: 180,
  },
  {
    id: "journey",
    name: "Novos caminhos",
    text: "Desbloqueie 3 ambientes",
    goal: 3,
    value: (s) => s.unlocked.length,
    reward: 400,
  },
  {
    id: "master",
    name: "Guardião das águas",
    text: "Solte 50 peixes",
    goal: 50,
    value: (s) => s.released,
    reward: 1000,
  },
];
export function claimMission(s, id) {
  const m = missions.find((m) => m.id === id);
  if (!m || m.value(s) < m.goal || s.claims.includes(id)) return false;
  s.claims.push(id);
  s.coins += m.reward;
  return true;
}
export function claimTournament(s, id, now = Date.now()) {
  syncDaily(s, now);
  const c = categories.find((c) => c.id === id);
  if (!c || c.value(s) < c.goal || s.tournament.claims.includes(id))
    return false;
  s.tournament.claims.push(id);
  s.coins += c.reward;
  s.tournament.claimed = s.tournament.claims.includes("weight");
  return true;
}
export function specialize(s, id) {
  if (!["explorer", "guardian", "artisan"].includes(id)) return false;
  s.specialization = id;
  return true;
}

// Whitelist and rebuild every nested object; never spread untrusted save fields.
export function validate(o) {
  if (
    !o ||
    typeof o !== "object" ||
    Array.isArray(o) ||
    ![1, 2].includes(o.version)
  )
    throw Error("Versão de save incompatível");
  const fail = (field) => {
    throw Error("Save inválido: " + field);
  };
  const integer = (v, max = 1e12) =>
    Number.isSafeInteger(v) && v >= 0 && v <= max;
  const number = (v, max = 1e12) => Number.isFinite(v) && v >= 0 && v <= max;
  const object = (v) => v && typeof v === "object" && !Array.isArray(v);
  const s = fresh();
  for (const k of ["coins", "xp", "caught", "released", "sold", "last"]) {
    if (!integer(o[k], k === "last" ? 4102444800000 : 1e12)) fail(k);
    s[k] = o[k];
  }
  for (const [k, max] of [
    ["area", AREA_MAX],
    ["home", 5],
    ["boat", 6],
    ["dock", 3],
    ["baitStock", 1e9],
  ]) {
    const value =
      ["dock", "baitStock"].includes(k) && o[k] === undefined ? s[k] : o[k];
    if (!integer(value, max)) fail(k);
    s[k] = value;
  }
  if (typeof o.name !== "string" || o.name.length > 30) fail("nome");
  s.name = o.name;
  for (const k of ["auto", "useBait", "tutorial"]) {
    if (o[k] !== undefined && typeof o[k] !== "boolean") fail(k);
    s[k] = o[k] ?? s[k];
  }
  s.specialization = o.specialization ?? s.specialization;
  if (!["explorer", "guardian", "artisan"].includes(s.specialization))
    fail("especialização");
  if (!object(o.gear) || !object(o.materials)) fail("equipamento/material");
  for (const r of recipes) {
    if (!integer(o.gear[r.id], GEAR_MAX) || o.gear[r.id] < 1) fail("equipamento");
    s.gear[r.id] = o.gear[r.id];
  }
  for (const k of ["madeira", "metal", "fibra"]) {
    if (!integer(o.materials[k], 1e9)) fail("material");
    s.materials[k] = o.materials[k];
  }
  if (!Array.isArray(o.bag) || o.bag.length > 500) fail("inventário");
  s.bag = o.bag.map((c) => {
    if (
      !object(c) ||
      !integer(c.id, FISH_MAX) ||
      !integer(c.value, 1e6) ||
      !number(c.weight, 1000) ||
      !number(c.length, 2000) ||
      typeof c.uid !== "string" ||
      c.uid.length > 100 ||
      (c.protected !== undefined && typeof c.protected !== "boolean") ||
      (c.area !== undefined &&
        (!Number.isInteger(c.area) || c.area < 0 || c.area > AREA_MAX)) ||
      (c.tag !== undefined && (typeof c.tag !== "string" || c.tag.length > 30))
    )
      fail("captura");
    return {
      id: c.id,
      value: c.value,
      weight: c.weight,
      length: c.length,
      uid: c.uid,
      area: c.area ?? fish[c.id].area,
      protected: c.protected ?? false,
      tag: c.tag ?? "",
    };
  });
  if (
    !Array.isArray(o.unlocked) ||
    !o.unlocked.includes(0) ||
    !o.unlocked.includes(s.area) ||
    o.unlocked.some((id) => !integer(id, AREA_MAX)) ||
    new Set(o.unlocked).size !== o.unlocked.length
  )
    fail("mapa");
  s.unlocked = [...o.unlocked];
  if (s.unlocked.some((id) => id >= 3) && !s.boat) fail("barco necessário");
  if (
    !Array.isArray(o.claims) ||
    o.claims.some((id) => !missions.some((m) => m.id === id)) ||
    new Set(o.claims).size !== o.claims.length
  )
    fail("missões");
  s.claims = [...o.claims];
  if (!object(o.records)) fail("registros");
  for (const [id, r] of Object.entries(o.records)) {
    if (
      !/^(0|[1-9]\d*)$/.test(id) ||
      !fish[id] ||
      !object(r) ||
      !integer(r.count) ||
      !number(r.weight, 1000) ||
      !number(r.length, 2000)
    )
      fail("recorde");
    s.records[id] = { count: r.count, weight: r.weight, length: r.length };
  }
  const t = o.tournament;
  if (
    !object(t) ||
    typeof t.day !== "string" ||
    (t.day !== "" &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(t.day) ||
        !Number.isFinite(Date.parse(t.day)) ||
        new Date(t.day).toISOString().slice(0, 10) !== t.day)) ||
    !number(t.score) ||
    typeof t.claimed !== "boolean"
  )
    fail("torneio");
  s.tournament = {
    day: t.day,
    score: t.score,
    claimed: t.claimed,
    count: t.count ?? 0,
    species: t.species ?? [],
    claims: t.claims ?? (t.claimed ? ["weight"] : []),
  };
  if (
    !integer(s.tournament.count) ||
    !Array.isArray(s.tournament.species) ||
    s.tournament.species.some((id) => !integer(id, FISH_MAX)) ||
    new Set(s.tournament.species).size !== s.tournament.species.length ||
    !Array.isArray(s.tournament.claims) ||
    s.tournament.claims.some((id) => !categories.some((c) => c.id === id)) ||
    new Set(s.tournament.claims).size !== s.tournament.claims.length
  )
    fail("categoria do torneio");
  s.tournament.species = [...s.tournament.species];
  s.tournament.claims = [...s.tournament.claims];
  validateJourney(o, s);
  if (o.aqua !== undefined) s.aqua = validateAqua(o.aqua);
  const hk = o.hooked;
  if (hk && typeof hk === "object" && Number.isInteger(hk.id) && fish[hk.id] && Number.isFinite(hk.weight) && hk.weight > 0 && hk.weight <= fish[hk.id].max && Number.isSafeInteger(hk.exp) && Number.isSafeInteger(hk.at)) s.hooked = { id: hk.id, weight: hk.weight, at: hk.at, exp: Math.min(hk.exp, hk.at + PULL_MS), ...(Number.isSafeInteger(hk.miss) ? { miss: hk.miss } : {}) };
  if (o.essences !== undefined) {
    if (!object(o.essences)) fail("essências");
    s.essences = {};
    for (const [k, v] of Object.entries(o.essences)) { const i = +k; if (!Number.isInteger(i) || i < 0 || i >= areas.length || !integer(v, 1e6)) fail("essências"); if (v) s.essences[i] = v; }
  }
  if (Number.isInteger(o.spot) && o.spot >= 0 && o.spot < SPOTS) s.spot = o.spot;
  if (o.variants !== undefined) {
    if (!object(o.variants)) fail("variantes");
    s.variants = { albino: [], encantado: [] };
    for (const k of ["albino", "encantado"]) { const v = o.variants[k] ?? []; if (!Array.isArray(v) || v.length > fish.length || v.some((id) => !Number.isInteger(id) || !fish[id]) || new Set(v).size !== v.length) fail("variantes"); s.variants[k] = [...v]; }
  }
  if (o.luck !== undefined) { if (!integer(o.luck, LUCK_MAX)) fail("sorte"); s.luck = o.luck; }
  if (o.restUntil !== undefined) { if (!integer(o.restUntil, 4102444800000)) fail("descanso"); s.restUntil = o.restUntil; }
  const dy = o.diary;
  if (dy && object(dy) && integer(dy.at, 4102444800000) && integer(dy.from, 4102444800000) && integer(dy.n, 1e7) && integer(dy.golden | 0, 1e7) && integer(dy.moon | 0, 1e7)) {
    const b = dy.best && object(dy.best) && Number.isInteger(dy.best.id) && fish[dy.best.id] && number(dy.best.weight, fish[dy.best.id].max) && integer(dy.best.at, 4102444800000) ? { id: dy.best.id, weight: dy.best.weight, at: dy.best.at } : null;
    s.diary = { at: dy.at, from: dy.from, n: dy.n, golden: dy.golden | 0, moon: dy.moon | 0, best: b };
  }
  validateFeatures(o, s);
  if (s.bag.length > capacity(s)) fail("capacidade");
  return s;
}
