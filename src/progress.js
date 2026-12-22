// Missões diárias dinâmicas e conquistas. Tudo derivado de contadores do save (sem RNG de gameplay).
import { fish, areas, regions, regionOf } from "./data.js?v=2.0.0-03a89e73";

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
// 1.9: metas bem mais altas (jogo de progresso lento). Faixas já ganhas continuam valendo.
export const achievements = [
  T("fisher", "Pescador", "rodpix", "caught", [5000, 50000, 500000], "peixes"),
  T("collector", "Colecionador", "search", "species", [100, 500, 1000], "espécies"),
  T("perfect", "Peixe perfeito", "star", "sGrade", [50, 1000, 20000], "nota S"),
  T("merchant", "Comerciante", "coin", "gold", [500000, 20000000, 500000000], "ouro"),
  T("guardian", "Guardião do rio", "net", "released", [2500, 50000, 500000], "soltos"),
  T("scholar", "Cientista", "researchbook", "studies", [1000, 20000, 200000], "estudos"),
  T("explorer", "Explorador", "mappix", "spots", [10, 30, 50], "pontos"),
  T("globetrotter", "Volta ao mundo", "compass", "regions", [4, 7, 10], "regiões"),
  T("veteran", "Veterano", "energy", "level", [100, 400, 1000], "nível"),
  T("curator", "Curador", "trophy", "trophies", [3, 8, 13], "troféus"),
  T("decorator", "Decorador", "house", "furniture", [3, 7, 10], "móveis"),
  T("captain", "Capitão", "canoe", "boat", [2, 4, 6], "barco"),
  T("courier", "Entregador", "kit", "orders", [25, 250, 2500], "encomendas"),
  T("pioneer", "Desbravador", "anchor", "expeditions", [10, 100, 1000], "expedições"),
];
export const tierNames = ["Bronze", "Prata", "Ouro"];
export const tierGems = [15, 60, 250];
// Prêmio de cada faixa (nunca diamantes): ouro + pérolas.
export const tierGold = [5000, 75000, 1000000];
export const tierReward = (t) => ({ gold: tierGold[t], gems: tierGems[t] });
// Concede automaticamente as faixas alcançadas. Devolve a lista de novas faixas (para avisos).
export function checkAchievements(s) {
  const got = (s.activities.ach ??= {}),
    out = [];
  for (const a of achievements) {
    const v = metrics[a.metric](s);
    let t = got[a.id] || 0;
    while (t < 3 && v >= a.goals[t]) {
      s.wallet.gems += tierGems[t];
      s.coins += tierGold[t];
      out.push({ a, tier: t, goal: a.goals[t], reward: tierReward(t) });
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
