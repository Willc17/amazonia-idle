// Missões diárias dinâmicas e conquistas. Tudo derivado de contadores do save (sem RNG de gameplay).
import { fish, areas, regions, regionOf } from "./data.js";

const lvl = (s) => 1 + Math.floor(Math.sqrt(s.xp / 35));
const studiesTotal = (s) => Object.values(s.research.studies || {}).reduce((n, v) => n + v, 0);
export const blankStats = () => ({ sGrade: 0, aGrade: 0, goldEarned: 0 });
// Métricas usadas por missões e conquistas.
export const metrics = {
  caught: (s) => s.caught,
  sold: (s) => s.sold,
  released: (s) => s.released,
  topGrade: (s) => (s.stats?.sGrade || 0) + (s.stats?.aGrade || 0),
  sGrade: (s) => s.stats?.sGrade || 0,
  species: (s) => Object.keys(s.records).length,
  studies: studiesTotal,
  gold: (s) => s.stats?.goldEarned || 0,
  level: lvl,
  spots: (s) => s.unlocked.length,
  regions: (s) => new Set(s.unlocked.map(regionOf)).size,
  trophies: (s) => s.activities.trophies?.length || 0,
  furniture: (s) => s.activities.decor?.owned.length || 0,
  boat: (s) => s.boat,
  orders: (s) => s.activities.ordersDone || 0,
  expeditions: (s) => s.activities.expeditionsDone || 0,
};

// ---------- Missões diárias ----------
const QUEST_KINDS = [
  { kind: "caught", text: (g) => `Pesque ${g} peixes`, icon: "rodpix", goal: (L) => 20 + L * 3 },
  { kind: "sold", text: (g) => `Venda ${g} peixes`, icon: "coin", goal: (L) => 15 + L * 2 },
  { kind: "topGrade", text: (g) => `Pegue ${g} peixes nota A ou S`, icon: "star", goal: (L) => 2 + Math.floor(L / 8) },
  { kind: "released", text: (g) => `Solte ou estude ${g} peixes`, icon: "net", goal: (L) => 8 + L },
  { kind: "gold", text: (g) => `Ganhe ${g} de ouro vendendo`, icon: "chest", goal: (L) => 300 + L * 120 },
  { kind: "species", text: (g) => `Registre ${g} espécie${g > 1 ? "s" : ""} nova${g > 1 ? "s" : ""}`, icon: "search", goal: () => 1 },
];
const dayOf = (now) => Math.floor(now / 86400000);
function pick(day, L, n = 3) {
  const order = QUEST_KINDS.map((q, i) => [((day * 7919 + i * 104729 + L * 31) % 997), q]).sort((a, b) => a[0] - b[0]);
  return order.slice(0, n).map(([, q]) => q);
}
export function syncQuests(s, now = Date.now()) {
  const day = dayOf(now),
    q = s.activities.quests;
  if (q && q.day >= day) return q;
  const L = lvl(s);
  s.activities.quests = {
    day,
    items: pick(day, L).map((k) => ({ kind: k.kind, goal: k.goal(L), base: metrics[k.kind](s), claimed: false })),
  };
  return s.activities.quests;
}
export function questView(s, item) {
  const def = QUEST_KINDS.find((k) => k.kind === item.kind),
    L = lvl(s),
    progress = Math.max(0, Math.min(item.goal, metrics[item.kind](s) - item.base));
  return { ...item, text: def.text(item.goal), icon: def.icon, progress, done: progress >= item.goal, reward: { coins: 80 + L * 25, gems: 1 + (item.kind === "topGrade" || item.kind === "species" ? 1 : 0) } };
}
export function claimQuest(s, index, now = Date.now()) {
  const q = syncQuests(s, now),
    it = q.items[index];
  if (!it || it.claimed || q.day !== dayOf(now)) return false;
  const v = questView(s, it);
  if (!v.done) return false;
  it.claimed = true;
  s.coins += v.reward.coins;
  s.wallet.gems += v.reward.gems;
  return v.reward;
}

// ---------- Conquistas ----------
const T = (id, name, icon, metric, goals, unit = "") => ({ id, name, icon, metric, goals, unit });
export const achievements = [
  T("fisher", "Pescador", "rodpix", "caught", [100, 1000, 10000]),
  T("collector", "Colecionador", "search", "species", [25, 250, 1000], "espécies"),
  T("perfect", "Peixe perfeito", "star", "sGrade", [1, 25, 250], "nota S"),
  T("merchant", "Comerciante", "coin", "gold", [5000, 100000, 2000000], "ouro"),
  T("guardian", "Guardião do rio", "net", "released", [50, 500, 5000], "soltos"),
  T("scholar", "Cientista", "researchbook", "studies", [25, 300, 3000], "estudos"),
  T("explorer", "Explorador", "mappix", "spots", [5, 25, 50], "pontos"),
  T("globetrotter", "Volta ao mundo", "compass", "regions", [3, 6, 10], "regiões"),
  T("veteran", "Veterano", "energy", "level", [10, 50, 150], "nível"),
  T("curator", "Curador", "trophy", "trophies", [1, 7, 13], "troféus"),
  T("decorator", "Decorador", "house", "furniture", [1, 5, 10], "móveis"),
  T("captain", "Capitão", "canoe", "boat", [1, 3, 6], "barco"),
  T("courier", "Entregador", "kit", "orders", [1, 10, 50], "encomendas"),
  T("pioneer", "Desbravador", "anchor", "expeditions", [1, 5, 25], "expedições"),
];
export const tierNames = ["Bronze", "Prata", "Ouro"];
export const tierGems = [3, 8, 20];
// Concede automaticamente as faixas alcançadas. Devolve a lista de novas faixas (para avisos).
export function checkAchievements(s) {
  const got = (s.activities.ach ??= {}),
    out = [];
  for (const a of achievements) {
    const v = metrics[a.metric](s);
    let t = got[a.id] || 0;
    while (t < 3 && v >= a.goals[t]) {
      s.wallet.gems += tierGems[t];
      out.push({ a, tier: t });
      t++;
    }
    got[a.id] = t;
  }
  return out;
}
export function validateProgress(stats, quests, ach) {
  const int = (v) => Number.isSafeInteger(v) && v >= 0;
  const st = stats ?? blankStats();
  if (!st || typeof st !== "object" || !["sGrade", "aGrade", "goldEarned"].every((k) => int(st[k] ?? 0))) throw new Error("Save inválido: estatísticas");
  let q = null;
  if (quests) {
    if (!int(quests.day) || !Array.isArray(quests.items) || quests.items.length > 5) throw new Error("Save inválido: missões");
    q = { day: quests.day, items: quests.items.map((it) => {
      if (!QUEST_KINDS.some((k) => k.kind === it.kind) || !int(it.goal) || !int(it.base) || typeof it.claimed !== "boolean") throw new Error("Save inválido: missão");
      return { kind: it.kind, goal: it.goal, base: it.base, claimed: it.claimed };
    }) };
  }
  const a = {};
  for (const [k, v] of Object.entries(ach ?? {})) {
    if (!achievements.some((x) => x.id === k) || !Number.isInteger(v) || v < 0 || v > 3) throw new Error("Save inválido: conquista");
    a[k] = v;
  }
  return { stats: { sGrade: st.sGrade ?? 0, aGrade: st.aGrade ?? 0, goldEarned: st.goldEarned ?? 0 }, quests: q, ach: a };
}
