import { visitorWants } from "./visitor.js?v=2.0.0-03a89e73";
import { validateRetention } from "./retention.js?v=2.0.0-03a89e73";
import { fish, fishAt, areas, FISH_MAX, AREA_MAX, regionOf, gearGate } from "./data.js?v=2.0.0-03a89e73";
import {
  techniques,
  baitTypes,
  traits,
  crafting,
  improvements,
  contracts,
  expeditions,
  milestones,
  modes,
  boats,
  researchThresholds,
} from "./content.js?v=2.0.0-03a89e73";
import { validateSeasonal } from "./seasons.js?v=2.0.0-03a89e73";
import { premiumMult } from "./premium.js?v=2.0.0-03a89e73";
import { validateBosses, bossUnlocked } from "./bosses.js?v=2.0.0-03a89e73";
import { validateProgress } from "./progress.js?v=2.0.0-03a89e73";
import { validateDecor } from "./decor.js?v=2.0.0-03a89e73";
import { validateRelics } from "./relics.js?v=2.0.0-03a89e73";
import { validateTrophies } from "./trophies.js?v=2.0.0-03a89e73";
import { blankCup, validateCup, cupAllowed } from "./cup.js?v=2.0.0-03a89e73";
const rank = (s) => 1 + Math.floor(Math.sqrt(s.xp / 35));
const strength = (s) =>
  ["rod", "reel", "line", "hook", "bait"].reduce((n, k) => n + gearGate(s.gear[k]), 0) /
  5;
export const blankReport = () => ({
  startedAt: 0,
  lastAt: 0,
  elapsed: 0,
  attempts: 0,
  captures: 0,
  escaped: 0,
  kept: 0,
  sold: 0,
  released: 0,
  protected: 0,
  reserved: 0,
  overflow: 0,
  limited: 0,
  xp: 0,
  coinsIn: 0,
  coinsOut: 0,
  weight: 0,
  newSpecies: 0,
  records: 0,
  research: 0,
  kitsUsed: 0,
  materials: { madeira: 0, metal: 0, fibra: 0 },
  baitUsed: { ceva: 0, fruit: 0, live: 0, racao: 0 },
  species: {},
  reason: "",
});
export const freshJourney = () => ({
  plan: {
    enabled: false,
    area: 0,
    mode: "free",
    technique: "float",
    bait: "natural",
    target: -1,
    action: "keep",
    protectNew: true,
    protectRecords: true,
    protectRare: true,
    autoBuy: false,
    autoObjectives: false,
    spendLimit: 100,
    reserveCoins: 50,
    stopAfter: 0,
    stopOnFull: true,
    returnOnStop: true,
  },
  supplies: { kit: 0, parts: 0, fruit: 0, live: 0, racao: 0, fragments: 0 },
  relics: { rods: [], equipped: "" },
  sanctuary: { passes: 0, left: 0 },
  improvements: { hold: 0, lab: 0, hull: 0, compass: 0 },
  research: { points: 0, studies: {}, projects: [], ranks: {} },
  activities: {
    contract: null,
    contractsDone: {},
    expedition: null,
    ordersDone: 0,
    expeditionsDone: 0,
    cup: blankCup(),
    trophies: [],
    decor: { owned: [], hidden: [] },
    quests: null,
    ach: {},
    bosses: {},
    legends: [],
    pet: null,
    golden: [],
  },
  stats: { sGrade: 0, aGrade: 0, goldEarned: 0 },
  milestoneClaims: [],
  // 1.1: ouro = s.coins; gems = pérolas (ganhas jogando); blue/pink = gemas pagas (azul via Pix, rosa para
  // troca entre jogadores) — reservadas à versão online; sempre 0 localmente.
  wallet: { gems: 0, blue: 0, pink: 0 },
  run: {
    status: "idle",
    spent: 0,
    carryMs: 0,
    report: blankReport(),
    lastReport: null,
  },
});
export const offlineLimit = (s) =>
  Math.min(
    10,
    2 + s.home + (s.improvements?.compass || 0) + Math.max(0, s.boat - 1),
  );
export function profile(s) {
  const tech =
    techniques.find(
      (t) => t.id === (s.plan?.enabled ? s.plan.technique : "float"),
    ) || techniques[0];
  return {
    tech,
    time:
      tech.time *
      (1 - (s.improvements?.hull || 0) * 0.04) *
      (1 - Math.max(0, s.boat - 1) * 0.025),
    chance: tech.chance,
    size: tech.size,
  };
}
export function availableTechnique(s, id) {
  const t = techniques.find((t) => t.id === id);
  return !!t && rank(s) >= t.level && strength(s) >= t.power;
}
export function configurePlan(s, patch, now = Date.now()) {
  if (s.auto || !patch || typeof patch !== "object") return false;
  const p = { ...s.plan, ...patch, enabled: true };
  if (
    !s.unlocked.includes(p.area) ||
    !availableTechnique(s, p.technique) ||
    !modes.some(([id]) => id === p.mode) ||
    !baitTypes.some((b) => b.id === p.bait) ||
    !["keep", "sell", "release", "smart"].includes(p.action) ||
    !Number.isInteger(p.target) ||
    (p.target !== -1 && fish[p.target]?.area !== p.area)
  )
    return false;
  for (const k of [
    "protectNew",
    "protectRecords",
    "protectRare",
    "autoBuy",
    "autoObjectives",
    "stopOnFull",
    "returnOnStop",
  ])
    if (typeof p[k] !== "boolean") return false;
  for (const [k, max] of [
    ["spendLimit", 100000],
    ["reserveCoins", 1000000],
    ["stopAfter", 100000],
  ])
    if (!Number.isInteger(p[k]) || p[k] < 0 || p[k] > max) return false;
  if (
    s.activities.expedition?.status === "active" &&
    (p.mode !== "expedition" ||
      p.area !==
        expeditions.find((e) => e.id === s.activities.expedition.id).area)
  )
    return false;
  if (p.mode === "cup" && !cupAllowed(s, p.area, now)) return false;
  s.plan = p;
  s.area = p.area;
  s.run.carryMs = 0;
  s.run.status = "idle";
  return true;
}
// Ajuste ao vivo pelo painel lateral: aplica o patch sem perder relatório, gasto ou fração do ciclo.
// Se a rotina estava ativa, retoma imediatamente. Falha atômica: nada muda se o patch for inválido.
export function quickConfigure(s, patch, now = Date.now()) {
  const wasAuto = s.auto,
    run = structuredClone(s.run),
    plan = structuredClone(s.plan),
    area = s.area;
  s.auto = false;
  if (!configurePlan(s, patch, now)) {
    s.auto = wasAuto;
    s.run = run;
    s.plan = plan;
    s.area = area;
    return false;
  }
  s.run = structuredClone(run);
  if (wasAuto) {
    s.run.status = "paused";
    if (!startRun(s, now)) {
      s.run = run;
      s.plan = plan;
      s.area = area;
      s.auto = wasAuto;
      return false;
    }
  }
  return true;
}
// Entrar num mapa de pesca já começa a pescar (estilo idle). Modos que exigem atividade
// voltam para pesca livre quando não há atividade correspondente.
export function autoStart(s, now = Date.now()) {
  if (s.auto) return true;
  const needs = {
    contracts: () => !!s.activities.contract,
    expedition: () => s.activities.expedition?.status === "active",
    sanctuary: () => s.sanctuary?.left > 0,
    boss: () => bossUnlocked(s, regionOf(s.area)),
  };
  if (needs[s.plan.mode] && !needs[s.plan.mode]()) s.plan.mode = "free";
  if (s.plan.mode === "cup" && !startRun(structuredClone(s), now)) s.plan.mode = "free";
  if (!s.plan.enabled) s.plan.bait = s.useBait ? "ceva" : "natural";
  return startRun(s, now);
}
export function startRun(s, now = Date.now(), reset = false) {
  if (!s.unlocked.includes(s.area) || !availableTechnique(s, s.plan.technique))
    return false;
  if (
    s.plan.mode === "expedition" &&
    s.activities.expedition?.status !== "active"
  )
    return false;
  if (s.plan.mode === "contracts" && !s.activities.contract) return false;
  if (s.plan.mode === "cup" && !cupAllowed(s, s.area, now)) return false;
  if (s.plan.mode === "sanctuary" && !(s.sanctuary?.left > 0)) return false;
  if (s.plan.mode === "boss" && !bossUnlocked(s, regionOf(s.area))) return false;
  if (reset || s.run.status === "idle" || s.run.status === "finished") {
    if (s.run.report.attempts) s.run.lastReport = structuredClone(s.run.report);
    s.run.report = blankReport();
    s.run.report.startedAt = now;
    s.run.spent = 0;
    s.run.carryMs = 0;
  }
  s.plan.enabled = true;
  s.plan.area = s.area;
  s.run.status = "running";
  s.run.report.reason = "";
  s.auto = true;
  s.last = Math.max(s.last, now);
  return true;
}
export function stopRun(s, reason = "manual", finished = false) {
  s.auto = false;
  s.run.status = finished ? "finished" : "paused";
  s.run.report.reason = reason;
  if (finished) s.run.carryMs = 0;
  return true;
}
export function baitCount(s, id) {
  return id === "ceva"
    ? s.baitStock
    : id === "natural"
      ? Infinity
      : s.supplies[id] || 0;
}
export function buyBait(s, id) {
  const b = baitTypes.find((b) => b.id === id);
  if (!b || !b.cost || s.coins < b.cost) return false;
  s.coins -= b.cost;
  if (id === "ceva") s.baitStock += 10;
  else s.supplies[id] += 10;
  return true;
}
export function prepareBait(s) {
  const id = s.plan.enabled ? s.plan.bait : s.useBait ? "ceva" : "natural",
    b = baitTypes.find((b) => b.id === id) || baitTypes[0];
  if (id === "natural") return { ...b, used: false, spent: 0 };
  let spent = 0;
  if (
    baitCount(s, id) <= 0 &&
    s.plan.enabled &&
    s.plan.autoBuy &&
    s.run.spent + b.cost <= s.plan.spendLimit &&
    s.coins - b.cost >= s.plan.reserveCoins &&
    buyBait(s, id)
  ) {
    spent = b.cost;
    s.run.spent += spent;
  }
  if (baitCount(s, id) <= 0)
    return { ...baitTypes[0], used: false, spent: 0, fallback: true };
  if (id === "ceva") s.baitStock--;
  else s.supplies[id]--;
  return { ...b, used: true, spent };
}
export function poolWeights(s, pool, effectiveBait = null) {
  if (!s.plan.enabled) return pool.map(() => 1);
  const { tech } = profile(s),
    bait = baitTypes.find((b) => b.id === s.plan.bait) || baitTypes[0];
  return pool.map((f) => {
    let w = 1;
    const tr = traits(f.id);
    if (s.plan.enabled) {
      if (tech.affinity === "unknown")
        w *= 1 + 3 / (1 + (s.records[f.id]?.count || 0));
      else if (tr[tech.affinity]) w *= 2;
      if (s.plan.target === f.id) w *= 2.8;
      if (
        (effectiveBait?.used || baitCount(s, bait.id) > 0) &&
        tr[(effectiveBait || bait).affinity]
      )
        w *= 1.8;
    }
    return w;
  });
}
// O02: decisão única de destino (pura). Precedência: encomenda/proteção > modo pesquisa > destino do plano;
// mochila cheia transforma "guardar" em soltura (a rotina com proteções para antes via guardAttempt).
export function routeDecision(s, c, { capacity = 200, offline = false, now = s.last } = {}) {
  const p = s.plan,
    contract = contracts.find((x) => x.id === s.activities.contract?.id),
    reserved =
      !!contract &&
      c.id === contract.fish &&
      s.bag.filter((x) => x.id === c.id).length < contract.quantity,
    visit = !reserved && visitorWants(s, c, now);
  const why = !p.enabled
    ? reserved ? "reserved" : visit ? "visit" : offline ? "offline" : "manual"
    : reserved ? "reserved"
    : visit ? "visit"
    : p.protectNew && c.newSpecies ? "new"
    : p.protectRecords && c.record ? "record"
    : p.protectRare && (fish[c.id].rarity >= 5 || c.grade === "S") ? "rare"
    : p.mode === "research" ? "research"
    : p.action === "smart" ? (fish[c.id].rarity <= 2 ? "smart-common" : "smart-rare")
    : "plan";
  const protectedCatch = p.enabled && ["reserved", "visit", "new", "record", "rare"].includes(why);
  let action = p.enabled ? p.action : offline ? "sell" : "keep";
  if (p.enabled && p.mode === "research") action = "release";
  if (action === "smart") action = fish[c.id].rarity <= 2 ? "sell" : "release";
  if (protectedCatch || reserved || visit) action = "keep";
  let overflow = false;
  if (action === "keep" && s.bag.length >= capacity) {
    action = "release";
    overflow = true;
  }
  return { action, why: overflow ? "overflow" : why, protected: protectedCatch, reserved };
}
export const routeReasons = {
  manual: "pesca manual guarda",
  offline: "ausência sem plano vende",
  reserved: "reservado para a encomenda",
  visit: "guardado para o visitante",
  new: "protegido: espécie nova",
  record: "protegido: recorde",
  rare: "protegido: raro ou nota S",
  research: "modo pesquisa solta",
  "smart-common": "Auto: comum vendido",
  "smart-rare": "Auto: incomum solto",
  plan: "destino do plano",
  overflow: "mochila cheia: solto",
};
export function routeCapture(s, c, opts = {}) {
  const d = routeDecision(s, c, opts),
    protectedCatch = d.protected,
    reserved = d.reserved;
  let action = d.action;
  if (action === "keep") {
    const item = {
      id: c.id,
      weight: c.weight,
      length: c.length,
      value: c.value,
      uid: c.uid,
      area: s.area,
      protected: !!protectedCatch,
      tag: reserved
        ? "encomenda"
        : d.why === "visit"
        ? "visita"
        : c.newSpecies
          ? "nova espécie"
          : c.record
            ? "recorde"
            : fish[c.id].rarity >= 5
              ? "raro"
              : c.grade === "S"
                ? "nota S"
                : "",
    };
    s.bag.push(item);
    return { action, why: d.why, protected: !!protectedCatch, coins: 0, xp: 0 };
  }
  if (action === "sell") {
    s.coins += c.value;
    if (s.stats) s.stats.goldEarned += c.value;
    s.sold++;
    return { action, why: d.why, protected: false, coins: c.value, xp: 0 };
  }
  const xp = s.specialization === "guardian" ? 15 : 10,
    coins = s.specialization === "guardian" ? 10 : 8;
  s.xp += xp;
  s.coins += coins;
  s.released++;
  return { action: "release", why: d.why, protected: false, coins, xp };
}
export function guardAttempt(s, capacity) {
  if (
    s.plan.enabled &&
    s.bag.length >= capacity &&
    (s.plan.stopOnFull ||
      s.plan.protectNew ||
      s.plan.protectRecords ||
      s.plan.protectRare ||
      s.activities.contract)
  ) {
    stopRun(s, "full", true);
    return false;
  }
  if (
    s.plan.enabled &&
    s.plan.stopAfter > 0 &&
    s.run.report.attempts >= s.plan.stopAfter
  ) {
    stopRun(s, "limit", true);
    return false;
  }
  return true;
}
export function updateActivities(s, c, now) {
  const e = s.activities.expedition;
  if (e?.status === "active") {
    e.attempts++;
    if (!c.escaped) {
      e.caught++;
      e.weight += c.weight;
      if (!e.species.includes(c.id)) e.species.push(c.id);
    }
    const spec = expeditions.find((x) => x.id === e.id),
      value =
        spec.kind === "count"
          ? e.caught
          : spec.kind === "weight"
            ? e.weight
            : e.species.length;
    if (value >= spec.goal) {
      e.status = "complete";
      stopRun(s, "expedition", true);
    } else if (e.attempts >= spec.limit) {
      e.status = "ended";
      stopRun(s, "expedition-limit", true);
    }
  }
  const contract = contracts.find((x) => x.id === s.activities.contract?.id);
  if (
    s.plan.enabled &&
    s.plan.mode === "contracts" &&
    contract &&
    s.bag.filter((c) => c.id === contract.fish).length >= contract.quantity
  )
    stopRun(s, "contract", true);
  if (
    s.plan.enabled &&
    s.plan.stopAfter &&
    s.run.report.attempts >= s.plan.stopAfter
  )
    stopRun(s, "limit", true);
  s.run.report.lastAt = now;
}
export function craftItem(s, id) {
  const r = crafting.find((r) => r.id === id);
  if (
    !r ||
    s.coins < r.cost ||
    Object.entries(r.materials).some(([k, n]) => s.materials[k] < n)
  )
    return false;
  s.coins -= r.cost;
  for (const [k, n] of Object.entries(r.materials)) s.materials[k] -= n;
  s.supplies[id] += r.result;
  return true;
}
export function improveFacility(s, id) {
  const u = improvements.find((u) => u.id === id),
    n = s.improvements[id];
  if (
    !u ||
    n >= u.max ||
    (id === "hull" && !s.boat) ||
    s.coins < u.cost * (n + 1) ||
    s.supplies.parts < u.parts * (n + 1) ||
    s.research.points < u.research * (n + 1)
  )
    return false;
  s.coins -= u.cost * (n + 1);
  s.supplies.parts -= u.parts * (n + 1);
  s.research.points -= u.research * (n + 1);
  s.improvements[id]++;
  return true;
}
export function acceptContract(s, id, now = Date.now()) {
  const c = contracts.find((c) => c.id === id);
  if (
    !c ||
    s.activities.contract ||
    !s.unlocked.includes(c.area) ||
    now - (s.activities.contractsDone[id]?.lastAt || 0) < 1800000
  )
    return false;
  s.activities.contract = { id, acceptedAt: now };
  return true;
}
export function deliverContract(s, now = Date.now()) {
  const c = contracts.find((c) => c.id === s.activities.contract?.id);
  if (!c || s.bag.filter((f) => f.id === c.fish).length < c.quantity)
    return false;
  let left = c.quantity;
  s.bag = s.bag.filter((f) => {
    if (f.id === c.fish && left > 0) {
      left--;
      return false;
    }
    return true;
  });
  s.coins += c.reward;
  s.research.points += 4;
  s.activities.ordersDone++;
  const prior = s.activities.contractsDone[c.id]?.count || 0;
  s.activities.contractsDone[c.id] = { count: prior + 1, lastAt: now };
  s.activities.contract = null;
  if (s.plan.mode === "contracts") s.plan.mode = "free";
  return true;
}
export function abandonContract(s) {
  if (!s.activities.contract) return false;
  s.activities.contract = null;
  if (s.plan.mode === "contracts") s.plan.mode = "free";
  return true;
}
export function startExpedition(s, id, now = Date.now()) {
  const e = expeditions.find((e) => e.id === id);
  if (
    !e ||
    s.auto ||
    !availableTechnique(s, s.plan.technique) ||
    (s.activities.expedition?.status === "complete" &&
      !s.activities.expedition.claimed) ||
    rank(s) < e.level ||
    !s.unlocked.includes(e.area) ||
    s.supplies.kit < (e.kits || 1) ||
    s.boat < (e.boat || 0) ||
    s.activities.expedition?.status === "active" ||
    (e.area >= 3 && !s.boat)
  )
    return false;
  s.supplies.kit -= e.kits || 1;
  s.area = e.area;
  s.plan.area = e.area;
  s.plan.target = -1;
  s.plan.mode = "expedition";
  s.plan.enabled = true;
  s.activities.expedition = {
    id,
    startedAt: now,
    attempts: 0,
    caught: 0,
    weight: 0,
    species: [],
    status: "active",
    claimed: false,
  };
  const started = startRun(s, now, true);
  if (started) s.run.report.kitsUsed = e.kits || 1;
  return started;
}
export function claimExpedition(s) {
  const e = s.activities.expedition,
    spec = expeditions.find((x) => x.id === e?.id);
  if (!spec || e.status !== "complete" || e.claimed) return false;
  e.claimed = true;
  s.coins += spec.reward;
  s.research.points += spec.research;
  s.supplies.parts++;
  s.activities.expeditionsDone++;
  s.plan.mode = "free";
  return true;
}
export function abandonExpedition(s) {
  const e = s.activities.expedition;
  if (!e || e.status !== "active") return false;
  e.status = "ended";
  stopRun(s, "manual", true);
  s.plan.mode = "free";
  return true;
}
export function studyCapture(s, uid) {
  const index = s.bag.findIndex((c) => c.uid === uid);
  if (index < 0) return false;
  const c = s.bag[index];
  s.bag.splice(index, 1);
  s.released++;
  s.xp += 15;
  s.research.points += 3;
  s.research.studies[c.id] = (s.research.studies[c.id] || 0) + 1;
  return true;
}
export function researchProgress(s, area) {
  const rank =
      s.research.ranks?.[area] || (s.research.projects.includes(area) ? 1 : 0),
    // 1.4: pontos do mundo (10+) têm 20 espécies; metas menores para a maestria ser alcançável.
    table = area >= 10 ? [1, 3, 6, 12, 25] : researchThresholds,
    threshold = table[rank] ?? table[table.length - 1],
    pool = fishAt(area),
    done = pool.filter(
      (f) => (s.research.studies[f.id] || 0) >= threshold,
    ).length;
  return {
    rank,
    threshold,
    done,
    total: pool.length,
    canClaim: rank < researchThresholds.length && done === pool.length,
  };
}
export function completeProject(s, area) {
  if (!Number.isInteger(area) || area < 0 || area > AREA_MAX) return false;
  const progress = researchProgress(s, area);
  if (!progress.canClaim) return false;
  s.research.ranks ??= {};
  s.research.ranks[area] = progress.rank + 1;
  if (!s.research.projects.includes(area)) s.research.projects.push(area);
  s.research.points += 20 + progress.rank * 5;
  s.coins += 150 + progress.rank * 75;
  return true;
}
export function upgradeBoat(s) {
  const next = boats.find((b) => b.level === s.boat + 1);
  if (
    !next ||
    s.boat < 1 ||
    s.auto ||
    rank(s) < next.minLevel ||
    s.coins < next.cost ||
    s.supplies.parts < next.parts ||
    s.materials.madeira < next.wood ||
    s.materials.metal < next.metal ||
    s.research.points < next.research
  )
    return false;
  s.coins -= next.cost;
  s.supplies.parts -= next.parts;
  s.materials.madeira -= next.wood;
  s.materials.metal -= next.metal;
  s.research.points -= next.research;
  s.boat++;
  return true;
}
export function milestoneValue(s, kind) {
  if (kind === "mastery")
    return Object.values(s.research.studies).filter((n) => n >= 100).length;
  return kind === "species"
    ? Object.keys(s.records).length
    : kind === "orders"
      ? s.activities.ordersDone
      : kind === "expeditions"
        ? s.activities.expeditionsDone
        : kind === "studies"
          ? Object.values(s.research.studies).reduce((n, v) => n + v, 0)
          : s[kind] || 0;
}
export function claimMilestone(s, id) {
  const m = milestones.find((m) => m.id === id);
  if (
    !m ||
    s.milestoneClaims.includes(id) ||
    milestoneValue(s, m.kind) < m.goal
  )
    return false;
  s.milestoneClaims.push(id);
  s.coins += m.coins;
  if (s.wallet) s.wallet.gems += 3;
  s.research.points += m.research;
  return true;
}
export function tutorialSteps(s) {
  return [
    ["Conheça o porto", s.tutorial, "town"],
    ["Registre sua primeira captura", s.caught > 0, "fish"],
    ["Negocie ou devolva ao rio", s.sold + s.released > 0, "bag"],
    [
      "Melhore um equipamento",
      Object.values(s.gear).some((n) => n >= 2),
      "workshop",
    ],
    ["Configure seu plano AFK", s.plan.enabled, "afk"],
    ["Conheça um novo ambiente", s.unlocked.length >= 2, "map"],
    ["Faça uma entrega", s.activities.ordersDone > 0, "activities"],
    [
      "Participe de uma expedição",
      s.activities.expeditionsDone > 0,
      "activities",
    ],
  ];
}
export function estimatePlan(s) {
  const p = profile(s),
    cycle = Math.max(6, Math.round((12 - s.dock) * p.time));
  const attempts = Math.floor(3600 / cycle);
  return {
    cycle,
    attemptsPerHour: attempts,
    expectedChance: Math.max(
      0.25,
      Math.min(
        0.97,
        0.64 +
          strength(s) * 0.055 -
          2 * 0.035 +
          p.chance +
          (baitTypes.find((b) => b.id === s.plan.bait)?.bonus || 0),
      ),
    ),
    technique: p.tech.name,
    note: "Estimativa aproximada; espécie, sorte e consumo mudam o resultado.",
  };
}


// O01: prévia somente leitura do plano AFK. Deriva de estimatePlan/prepareBait/guardAttempt/premiumMult;
// não altera estado nem consome RNG. Um único `now` controla a projeção inteira.
export function planPreview(s, cap, now = Date.now()) {
  const est = estimatePlan(s),
    p = s.plan,
    bait = baitTypes.find((b) => b.id === p.bait) || baitTypes[0],
    stock = baitCount(s, bait.id),
    budgetLeft = Math.max(0, p.spendLimit - (s.run.spent || 0)),
    coinsFree = Math.max(0, s.coins - p.reserveCoins),
    packs = bait.cost && p.autoBuy ? Math.floor(Math.min(budgetLeft, coinsFree) / bait.cost) : 0,
    baitTries = bait.id === "natural" ? Infinity : stock + packs * 10,
    free = Math.max(0, cap - s.bag.length),
    bagStops = p.stopOnFull || p.protectNew || p.protectRecords || p.protectRare || !!s.activities?.contract,
    left = p.stopAfter > 0 ? Math.max(0, p.stopAfter - (s.run.report?.attempts || 0)) : Infinity,
    stops = [];
  if (Number.isFinite(left)) stops.push({ id: "limit", at: left, text: `Para após ${left} tentativas restantes.` });
  if (bagStops) stops.push({ id: "full", at: free, text: free ? `Para quando a mochila lotar · 🎒 ${free}` : "Mochila cheia: a rotina não começa até liberar espaço." });
  else if (!free) stops.push({ id: "full-pass", at: Infinity, text: "Mochila cheia: capturas não protegidas seguem o destino sem parar." });
  if (Number.isFinite(baitTries)) stops.push({ id: "bait", at: baitTries, soft: true, text: baitTries ? `${bait.name} rende ~${baitTries} tentativas (${stock} em estoque${packs ? ` + ${packs} pacote(s) dentro do orçamento` : ""}); depois segue com isca natural grátis.` : `Sem ${bait.name} disponível: pesca com isca natural grátis.` });
  stops.sort((a, b) => a.at - b.at);
  const hard = stops.find((x) => !x.soft && Number.isFinite(x.at)),
    m = premiumMult(now),
    prem = m.vip ? "VIP" : "boost",
    bonuses = [
      { from: "Técnica " + est.technique, text: `tempo ×${p.enabled ? (profile(s).tech.time).toFixed(2) : "1.00"}, chance ${signed(profile(s).chance)}` },
      { from: bait.name, text: bait.bonus ? `chance ${signed(bait.bonus)} enquanto houver estoque` : "sem bônus, sem custo" },
    ];
  if (s.dock) bonuses.push({ from: "Píer", text: `−${s.dock}s por ciclo` });
  if (s.improvements?.hull || s.boat > 1) bonuses.push({ from: "Barco", text: "ciclo mais curto" });
  if (m.xp > 1) bonuses.push({ from: "Loja (" + prem + ")", text: `XP ×${m.xp.toFixed(2)}` });
  if (m.gold > 1) bonuses.push({ from: "Loja (" + prem + ")", text: `ouro ×${m.gold.toFixed(2)}` });
  if (m.size > 1) bonuses.push({ from: "Loja (" + prem + ")", text: `tamanho ×${m.size.toFixed(2)}` });
  return {
    now,
    cycle: est.cycle,
    attemptsPerHour: est.attemptsPerHour,
    chance: est.expectedChance,
    spendMax: Math.min(budgetLeft, packs * bait.cost),
    budgetLeft,
    stops,
    firstStop: hard ? { ...hard, minutes: Math.ceil((hard.at * est.cycle) / 60) } : null,
    bonuses,
    policy: [
      s.activities?.contract ? "Encomenda ativa: exemplares pedidos ficam guardados até completar." : "",
      [p.protectNew && "espécies novas", p.protectRecords && "recordes", p.protectRare && "raros e nota S"].filter(Boolean).join(", ").replace(/^(.+)$/, "Sempre guardados: $1."),
      p.mode === "research" ? "Modo pesquisa: o resto é solto." : { keep: "O resto é guardado.", sell: "O resto é vendido.", release: "O resto é solto.", smart: "O resto: comuns (◆◆) vendidos, demais soltos." }[p.action] || "",
    ].filter(Boolean),
    note: "Estimativa: sorte, espécie e proteções mudam o resultado. Não é promessa de capturas.",
  };
}
const signed = (x) => (x >= 0 ? "+" : "−") + Math.round(Math.abs(x) * 100) + " pts";

// O03: da espécie ao próximo passo. Pura: não viaja, compra nem inicia; o rascunho é revalidado por configurePlan.
export function speciesRoute(s, id) {
  const f = fish[id];
  if (!f || !areas[f.area]) return { ok: false, reasons: ["Espécie sem ponto de pesca conhecido no jogo."] };
  const a = areas[f.area],
    reasons = [];
  if (!s.unlocked.includes(f.area)) {
    const need = [];
    if (rank(s) < a[1]) need.push("nível " + a[1]);
    if (f.area >= 3 && !s.boat) need.push("um barco");
    if (s.coins < a[2]) need.push(a[2] + " ouro");
    reasons.push(`${a[0]} está bloqueado${need.length ? ": precisa de " + need.join(", ") : ": desbloqueie no mapa"}.`);
  }
  return { ok: !reasons.length, area: f.area, areaName: a[0], target: id, reasons };
}

export function validateJourney(input, base) {
  const defaults = freshJourney(),
    fail = (k) => {
      throw Error("Save inválido: " + k);
    },
    obj = (v) => v && typeof v === "object" && !Array.isArray(v),
    num = (v, max = 1e12) => Number.isFinite(v) && v >= 0 && v <= max,
    int = (v, max = 1e12) => Number.isSafeInteger(v) && v >= 0 && v <= max;
  for (const name of Object.keys(defaults))
    if (input[name] === undefined) base[name] = defaults[name];
  const p = input.plan ?? defaults.plan;
  if (!obj(p)) fail("plano");
  const plan = {};
  for (const k of [
    "enabled",
    "protectNew",
    "protectRecords",
    "protectRare",
    "autoBuy",
    "autoObjectives",
    "stopOnFull",
    "returnOnStop",
  ]) {
    const value = k === "autoObjectives" ? (p[k] ?? false) : p[k];
    if (typeof value !== "boolean") fail("plano." + k);
    plan[k] = value;
  }
  for (const [k, max] of [
    ["area", AREA_MAX],
    ["spendLimit", 100000],
    ["reserveCoins", 1000000],
    ["stopAfter", 100000],
  ]) {
    if (!int(p[k], max)) fail("plano." + k);
    plan[k] = p[k];
  }
  for (const [k, valid] of [
    ["mode", modes.map((x) => x[0])],
    ["technique", techniques.map((x) => x.id)],
    ["bait", baitTypes.map((x) => x.id)],
    ["action", ["keep", "sell", "release", "smart"]],
  ]) {
    if (!valid.includes(p[k])) fail("plano." + k);
    plan[k] = p[k];
  }
  if (
    !Number.isInteger(p.target) ||
    (p.target !== -1 && (!fish[p.target] || fish[p.target].area !== p.area)) ||
    !base.unlocked.includes(p.area)
  )
    fail("alvo");
  plan.target = p.target;
  base.plan = plan;
  for (const [name, keys] of [
    ["supplies", ["kit", "parts", "fruit", "live", "racao", "fragments"]],
    ["improvements", ["hold", "lab", "hull", "compass"]],
  ]) {
    const o = input[name] ?? defaults[name];
    if (!obj(o)) fail(name);
    base[name] = {};
    for (const k of keys) {
      // Campos 0.6 opcionais: saves antigos não os possuem.
      if (o[k] === undefined && ["racao", "fragments"].includes(k)) {
        base[name][k] = 0;
        continue;
      }
      if (
        !int(
          o[k],
          name === "improvements"
            ? improvements.find((u) => u.id === k).max
            : 1e9,
        )
      )
        fail(name + "." + k);
      base[name][k] = o[k];
    }
  }
  const research = input.research ?? defaults.research;
  if (
    !obj(research) ||
    !num(research.points) ||
    !obj(research.studies) ||
    !Array.isArray(research.projects) ||
    research.projects.some((id) => !int(id, AREA_MAX)) ||
    new Set(research.projects).size !== research.projects.length
  )
    fail("pesquisa");
  base.research = {
    points: research.points,
    studies: {},
    projects: [...research.projects],
    ranks: {},
  };
  for (const [k, v] of Object.entries(research.studies)) {
    if (!/^\d+$/.test(k) || !fish[k] || !int(v)) fail("estudos");
    base.research.studies[k] = v;
  }
  if (research.ranks !== undefined && !obj(research.ranks)) fail("patamares");
  for (const id of research.projects) base.research.ranks[id] = 1;
  for (const [k, v] of Object.entries(research.ranks || {})) {
    if (
      !/^\d+$/.test(k) || +k > AREA_MAX ||
      !int(v, 5) ||
      (v > 0 && !research.projects.includes(+k))
    )
      fail("patamares");
    base.research.ranks[k] = v;
  }
  const a = input.activities ?? defaults.activities;
  if (
    !obj(a) ||
    !obj(a.contractsDone) ||
    !int(a.ordersDone) ||
    !int(a.expeditionsDone)
  )
    fail("atividades");
  base.activities = {
    contract: null,
    contractsDone: {},
    expedition: null,
    ordersDone: a.ordersDone,
    expeditionsDone: a.expeditionsDone,
    cup: validateCup(a.cup),
    trophies: validateTrophies(a.trophies),
    decor: validateDecor(a.decor),
    ...(() => {
      const p = validateProgress(input.stats, a.quests, a.ach);
      base.stats = p.stats;
      const bz = validateBosses(a.bosses, a.legends);
      const sz = validateSeasonal(a.pet, a.golden);
      return { quests: p.quests, ach: p.ach, bosses: bz.bosses, legends: bz.legends, pet: sz.pet, golden: sz.golden, ...validateRetention(a.login, a.weekly, a.track) };
    })(),
  };
  if (a.contract !== null) {
    if (
      !obj(a.contract) ||
      !contracts.some((c) => c.id === a.contract.id) ||
      !int(a.contract.acceptedAt, 4102444800000)
    )
      fail("encomenda");
    base.activities.contract = {
      id: a.contract.id,
      acceptedAt: a.contract.acceptedAt,
    };
  }
  for (const [k, v] of Object.entries(a.contractsDone)) {
    if (
      !contracts.some((c) => c.id === k) ||
      !obj(v) ||
      !int(v.count) ||
      !int(v.lastAt, 4102444800000)
    )
      fail("entregas");
    base.activities.contractsDone[k] = { count: v.count, lastAt: v.lastAt };
  }
  if (a.expedition !== null) {
    const e = a.expedition;
    if (
      !obj(e) ||
      !expeditions.some((x) => x.id === e.id) ||
      !int(e.startedAt, 4102444800000) ||
      !int(e.attempts, 100000) ||
      !int(e.caught, 100000) ||
      !num(e.weight, 1e9) ||
      !Array.isArray(e.species) ||
      e.species.some((id) => !int(id, FISH_MAX)) ||
      new Set(e.species).size !== e.species.length ||
      !["active", "complete", "ended"].includes(e.status) ||
      typeof e.claimed !== "boolean"
    )
      fail("expedição");
    const spec = expeditions.find(x => x.id === e.id);
    if (e.caught > e.attempts || e.attempts > spec.limit || (e.claimed && e.status !== "complete")) fail("progresso de expedição");
    base.activities.expedition = {
      id: e.id,
      startedAt: e.startedAt,
      attempts: e.attempts,
      caught: e.caught,
      weight: e.weight,
      species: [...e.species],
      status: e.status,
      claimed: e.claimed,
    };
  }
  const claims = input.milestoneClaims ?? [];
  if (
    !Array.isArray(claims) ||
    claims.some((id) => !milestones.some((m) => m.id === id)) ||
    new Set(claims).size !== claims.length
  )
    fail("marcos");
  base.milestoneClaims = [...claims];
  const w = input.wallet ?? { gems: 0 };
  if (!obj(w) || !int(w.gems ?? 0, 1e9)) fail("carteira");
  // Premium só pode existir com servidor/pagamento: save local nunca carrega saldo premium.
  base.wallet = { gems: w.gems ?? 0, blue: 0, pink: 0 };
  try {
    Object.assign(base, validateRelics(input.relics, input.sanctuary));
  } catch (e) {
    fail(e.message.replace("Save inválido: ", ""));
  }
  function report(o) {
    if (!obj(o)) fail("relatório");
    const result = blankReport();
    for (const k of Object.keys(result)) {
      if (["materials", "baitUsed", "species", "reason"].includes(k)) continue;
      if (["reserved", "overflow", "limited"].includes(k) && o[k] === undefined) continue;
      if (
        !num(o[k], k === "startedAt" || k === "lastAt" ? 4102444800000 : 1e12)
      )
        fail("relatório." + k);
      result[k] = o[k];
    }
    if (
      ![
        "",
        "manual",
        "full",
        "limit",
        "contract",
        "expedition",
        "expedition-limit",
        "cup-limit",
        "sanctuary-end",
        "lease",
        "budget",
      ].includes(o.reason)
    )
      fail("parada");
    result.reason = o.reason;
    for (const [name, keys] of [
      ["materials", ["madeira", "metal", "fibra"]],
      ["baitUsed", ["ceva", "fruit", "live", "racao"]],
    ]) {
      if (!obj(o[name])) fail("relatório." + name);
      for (const k of keys) {
        if (k === "racao" && o[name][k] === undefined) continue;
        if (!int(o[name][k])) fail("relatório." + k);
        result[name][k] = o[name][k];
      }
    }
    if (!obj(o.species)) fail("relatório.espécies");
    for (const [k, v] of Object.entries(o.species)) {
      if (!/^\d+$/.test(k) || !fish[k] || !int(v)) fail("relatório.espécies");
      result.species[k] = v;
    }
    return result;
  }
  const r = input.run ?? defaults.run;
  if (
    !obj(r) ||
    !["idle", "running", "paused", "finished"].includes(r.status) ||
    !num(r.spent, 100000) ||
    !num(r.carryMs, 60000)
  )
    fail("sessão");
  base.run = {
    status: r.status,
    spent: r.spent,
    carryMs: r.carryMs,
    report: report(r.report),
    lastReport: r.lastReport === null ? null : report(r.lastReport),
  };
  return base;
}

export function manageCapture(s, uid, action) {
  const index = s.bag.findIndex((c) => c.uid === uid);
  if (index < 0) return false;
  const c = s.bag[index];
  if (action === "protect") {
    c.protected = !c.protected;
    return true;
  }
  if (action === "study") return studyCapture(s, uid);
  if (!["sell", "release"].includes(action)) return false;
  if (c.protected) return false;
  s.bag.splice(index, 1);
  if (action === "sell") {
    s.coins += c.value;
    if (s.stats) s.stats.goldEarned += c.value;
    s.sold++;
  } else {
    s.coins += s.specialization === "guardian" ? 10 : 8;
    s.xp += s.specialization === "guardian" ? 15 : 10;
    s.released++;
  }
  return true;
}

// Protection commands are explicit and idempotent, unlike the single-item toggle.
export function manageSelection(s, ids, action) {
  const selected = new Set(ids), result = { changed: 0, coins: 0, protected: 0 };
  if (!["sell", "release", "protect", "unprotect"].includes(action)) return result;
  for (const c of [...s.bag]) {
    if (!selected.has(c.uid)) continue;
    if (action === "protect" || action === "unprotect") {
      const value = action === "protect";
      if (c.protected !== value) { c.protected = value; result.changed++; }
    } else if (c.protected) result.protected++;
    else if (manageCapture(s, c.uid, action)) {
      result.changed++;
      if (action === "sell") result.coins += c.value;
    }
  }
  return result;
}
