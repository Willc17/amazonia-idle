// Peixes companheiros: identidade, status, aquário, time, caça, viveiros, evolução, refino e batalha.
// Puro e compartilhado (servidor autoritativo + interface). Regras e números em src/companions.js.
// Progressão (caça/viveiros) só é aplicada pelo servidor enquanto o jogador está conectado.
import { fish, fishAt, areas } from "./data.js?v=2.0.0-13251ee6";
import * as C from "./companions.js?v=2.0.0-13251ee6";

// ---------- Utilidades determinísticas ----------
function fnv(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function seeded(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}

export const AQUA_BASE = 30, AQUA_MAX = 120, TEAM_SIZE = 5, NURSERY_MAX = 4;
export const CAPTURE_SCALE = 0.01, CAPTURE_MAX = 0.01; // captura na caça: fração da chance de fisgada, nunca acima de 1%
// A equipe precisa ser forte: nível médio da equipe ÷ (raridade × 20). Lendário (5) só rende o máximo com média 100.
export const teamCaptureFactor = (s, rarity, members = party(s)) => {
  if (!members.length) return 0;
  const avg = members.reduce((t, c) => t + (c.lv || 1), 0) / members.length;
  return Math.max(0.02, Math.min(1, avg / (Math.max(1, rarity) * 20)));
};
export const huntCaptureChance = (s, rarity, hook, rod, members = party(s)) => Math.min(CAPTURE_MAX, C.catchChance(rarity, hook, rod) * CAPTURE_SCALE * teamCaptureFactor(s, rarity, members));
export const PRESENCE_MS = 90000;
export const ITEM_PRICES = {
  "anzol-ferro": 5, "anzol-aco": 20, "anzol-titanio": 50, "anzol-abissal": 130,
  "isca-porte": 60, "isca-genetica": 120, "isca-pura": 250, "isca-crescimento": 40, "isca-reluzente": 400,
  pocao: 25, "pocao-forte": 90, reanimar: 200,
};
export const ITEM_NAMES = {
  "anzol-ferro": "Anzol de ferro", "anzol-aco": "Anzol de aço", "anzol-titanio": "Anzol de titânio", "anzol-abissal": "Anzol abissal",
  "isca-porte": "Isca de Porte", "isca-genetica": "Isca Genética", "isca-pura": "Isca Pura", "isca-crescimento": "Isca de Crescimento", "isca-reluzente": "Isca Reluzente",
  pocao: "Poção", "pocao-forte": "Poção forte", reanimar: "Reanimação", ficha: "Ficha de Chefe", perola: "Pérola Abissal", fragmento: "Fragmento Ancestral", ovo: "Ovo de cardume", fragaq: "Fragmento de Aquário", xshare: "Concha do Saber",
};
const HOOK_IDS = ["anzol-ferro", "anzol-aco", "anzol-titanio", "anzol-abissal"];
const BAIT_IDS = ["", "isca-porte", "isca-genetica", "isca-pura", "isca-crescimento", "isca-reluzente"];
// Relíquias: item exclusivo de cada chefe (só cai dele). Vale 1 refino grátis, sem gastar escamas.
export const RELIC_NAMES = ["Coroa de Escamas", "Dente do Trovão", "Olho de Âmbar", "Barbatana Ancestral", "Pérola Negra Viva", "Espinho de Coral Rubro", "Lâmina de Gelo Eterno", "Coração do Abismo", "Lanterna do Fundo", "Cetro das Marés"];
const RELIC_KEYS = RELIC_NAMES.map((_, i) => "rel" + i);
RELIC_NAMES.forEach((n, i) => (ITEM_NAMES["rel" + i] = "Relíquia: " + n));
ITEM_NAMES.megacristal = "Cristal Mega";
const ITEM_KEYS = [...Object.keys(ITEM_PRICES), "perola", "fragmento", "ovo", "ficha", "fragaq", "xshare", "megacristal", ...RELIC_KEYS];
// Aquários (XP compartilhado): cada aquário tem postos; o peixe registrado recebe uma fatia do XP
// de cada abate do peixe que está na expedição. A fatia é EXTRA: o peixe da expedição leva 100% sempre.
export const TANKS = [
  { name: "Comum", share: 0.25, slots: 1, chance: 0.745, color: "#a7b0b3" },
  { name: "Incomum", share: 0.4, slots: 1, chance: 0.2, color: "#3fbf6a" },
  { name: "Raro", share: 0.75, slots: 1, chance: 0.05, color: "#3a8ee8" },
  { name: "Épico", share: 1, slots: 1, chance: 0.005, color: "#b06cff" },
  { name: "Lendário", share: 1, slots: 2, chance: 0.00005, color: "#ffb020" },
];
export const TANK_FRAGS = 10, TANK_IN_USE = 5, TANK_MERGE = 5, TANK_MAX = 200, TANK_FRAG_ODDS = 400;

export function freshAqua() {
  return {
    list: [],
    cap: AQUA_BASE,
    team: [],
    zone: -1,
    hunting: false,
    carry: 0,
    nursery: [],
    nurseryLv: [1, 1, 1, 1, 1, 1],
    tanks: [],
    tankSeq: 0,
    items: Object.fromEntries(ITEM_KEYS.map((k) => [k, 0])),
    scales: [0, 0, 0, 0, 0, 0],
    capture: { on: false, min: 2, hook: 0, bait: "" },
    stats: { kills: 0, captured: 0, evolved: 0, bosses: 0 },
    tower: { day: "", floor: 0, best: 0, week: "", weekBest: 0 },
    egg: null,
    mission: null,
    focus: {},
    missionsDone: 0,
    log: [],
  };
}
export const playerLevel = (s) => 1 + Math.floor(Math.sqrt((s.xp || 0) / 35));
export const aqua = (s) => (s.aqua ||= freshAqua());
const logA = (a, text, at) => {
  a.log.unshift({ at, text: String(text).slice(0, 140) });
  if (a.log.length > 30) a.log.length = 30;
};

// ---------- Identidade (fixa: derivada do uid, espécie, peso e isca usada) ----------
// Nota final: a de nascimento ajustada pela fase (só peixes evoluídos chegam ao topo) e pelo brilhante.
// Iniciais (v5) já têm nota própria por fase.
export function identity(c) {
  const r = identityBase(c);
  if (c.v === 5) return r;
  const g = c.v === 4 ? C.notaV4toV6(r.grade) : r.grade;
  return { ...r, born: r.born, grade: C.phaseNota(g, c.ph || 0, r.special) };
}
function identityBase(c) {
  const f = fish[c.id];
  const rnd = seeded(fnv(c.uid + "|" + c.id));
  const b = c.b || "", v2 = c.v >= 2;
  // Sorteio de pureza, genes e qualidade (v1 original; v2/v3 com escadas da referência).
  const roll = () => {
    const pRoll = rnd(), pure = b === "isca-pura" ? 2 : 1, ladder = v2 ? C.PURITY_V2 : C.PURITY.map((p) => p.chance);
    let purity = 0, acc = 0;
    // Fina ou melhor fica `pure` vezes mais provável (o resto sai de Comum).
    for (let i = C.PURITY.length - 1; i >= 1; i--) {
      acc += ladder[i] * pure;
      if (pRoll < acc) {
        purity = i;
        break;
      }
    }
    const genes = C.STATS.map(() => {
      const g = 1 + Math.floor(rnd() * C.GENE_MAX), g2 = 1 + Math.floor(rnd() * C.GENE_MAX);
      return b === "isca-genetica" ? Math.max(g, g2) : g;
    });
    const special = rnd() < (b === "isca-reluzente" ? 3 : 1) / (v2 ? C.SPECIAL_ODDS_V2 : C.SPECIAL_ODDS);
    // v2 (peixes adotados desde 08/12/2026): qualidade sorteada numa escada de faixas, independente do porte.
    const quality = v2 ? C.rollQuality(rnd()) : f ? Math.max(0, Math.min(1, c.w / f.max)) : 0;
    return { purity, genes, special, quality };
  };
  if (c.v === 5) return identityV4(c, rnd, "", STARTER_NOTA[c.ph || 0] + (rnd() - 0.5) * 0.2 + (c.sh === true ? 0.5 : 0), c.sh === true);
  if (c.v === 6) return identityV4(c, rnd, b, undefined, c.sh === true, C.rollNotaV6);
  if (c.v === 4) return identityV4(c, rnd, b, undefined, c.sh === true);
  let r = roll();
  // v3 (desde 07/12/2026): nota Forte ou maior só é aceita com chance C.HIGH_GATE; senão sorteia de novo.
  if (c.v === 3) for (let t = 0; t < 40 && C.grade(r) >= 5 && rnd() >= C.HIGH_GATE; t++) r = roll();
  const { purity, genes, special, quality } = r;
  return { purity, genes, special, quality, element: C.fishElement(c.id), born: C.grade({ genes, purity, quality, special }), grade: C.finalNota(C.grade({ genes, purity, quality, special }), c.rf || []) };
}

// v4: sorteia a nota alvo e monta pureza/qualidade/genes coerentes com a fórmula da nota.
const PW = [0, 0.35, 0.65, 0.85, 1];
function identityV4(c, rnd, b, fixedT, shiny = false, roll = C.rollNotaV4) {
  let T = fixedT ?? roll(rnd(), rnd());
  if (fixedT === undefined && b === "isca-genetica") T = Math.max(T, roll(rnd(), rnd()));
  const minG = 5 * (C.STATS.length / (C.STATS.length * C.GENE_MAX));
  const pRoll = rnd(), pure = b === "isca-pura" ? 2 : 1;
  let purity = 0, acc = 0;
  for (let i = PW.length - 1; i >= 1; i--) { acc += C.PURITY_V2[i] * pure; if (pRoll < acc) { purity = i; break; } }
  while (purity > 0 && 3 * PW[purity] + minG > T) purity--;
  const quality = Math.max(0, Math.min(C.rollQuality(rnd()), (T - 3 * PW[purity] - minG) / 1.5));
  let special = rnd() < (b === "isca-reluzente" ? 3 : 1) / C.SPECIAL_ODDS_V2;
  if (fixedT !== undefined || shiny) special = shiny;
  if (special && !shiny && T - 3 * PW[purity] - 1.5 * quality - 0.5 < minG) special = false;
  const frac = (T - 3 * PW[purity] - 1.5 * quality - (special ? 0.5 : 0)) / 5, n = C.STATS.length;
  let extra = Math.max(0, Math.min(n * (C.GENE_MAX - 1), Math.round(frac * n * C.GENE_MAX) - n));
  const genes = C.STATS.map(() => 1);
  while (extra > 0) { const i = Math.floor(rnd() * n); if (genes[i] < C.GENE_MAX) { genes[i]++; extra--; } }
  const born = C.grade({ genes, purity, quality, special });
  return { purity, genes, special, quality, element: C.fishElement(c.id), born, grade: C.finalNota(born, c.rf || []) };
}

// Status base da espécie (6 valores, total 250–600) pela raridade, porte e elemento.
const LEAN = [
  [0.9, 1, 0.9, 0.9, 0.9, 1.4], // Correnteza: Nado
  [1.35, 1, 1.25, 0.8, 0.95, 0.65], // Lama: Vida e Escama
  [0.95, 0.85, 0.9, 1.3, 1.25, 0.75], // Coral: Instinto e Fôlego
  [1, 1.35, 0.85, 1.3, 0.8, 0.7], // Abissal: Mordida e Instinto
  [1.05, 0.85, 1.3, 0.85, 1.3, 0.65], // Gelo: Escama e Fôlego
  [1.15, 1.05, 0.95, 1, 0.95, 0.9], // Tropical: equilibrado
];
const baseCache = new Map();
export function baseStats(id) {
  if (baseCache.has(id)) return baseCache.get(id);
  const f = fish[id], el = C.fishElement(id), rnd = seeded(fnv("base|" + id));
  const total = Math.min(600, Math.round(230 + f.rarity * 55 + Math.log10(1 + f.max) * 30));
  const w = LEAN[el].map((x) => x * (0.85 + rnd() * 0.3)), sum = w.reduce((a, b) => a + b, 0);
  const out = w.map((x) => Math.max(10, Math.round((x / sum) * total)));
  baseCache.set(id, out);
  return out;
}
export function stats(c, idt = identity(c)) {
  const base = baseStats(c.id), lv = c.lv, ph = C.PHASES[c.ph || 0].mult;
  const mult = ph * (1 + C.PURITY[idt.purity].bonus) * (1 + 0.08 * idt.quality) * (idt.special ? C.SHINY_MULT : 1);
  return base.map((b, i) => Math.floor(((b * 2 + idt.genes[i] + (c.rf?.[i] || 0) * 2) * lv / 100 + (i === 0 ? lv + 10 : 5)) * mult));
}
export const power = (c, st = stats(c)) => st.reduce((a, b) => a + b, 0);
// Poder de um peixe "médio" do mesmo nível (base 70, gene 16, sem bônus): referência de dificuldade.
export const expectedPower = (lv) => 6 * ((140 + 16) * lv / 100 + 5) + lv + 5;
export const locked = (c) => (c.rf || []).some((n) => n > 0) && !c.unl;
// Nota de um peixe ainda na mochila (mesma conta da ficha).
export const MARKET_NOTA = C.MARKET_RULE.grade;
export const bagNota = (f) => identity({ uid: f.uid, id: f.id, w: f.weight, b: "", v: 6, lv: 1, xp: 0, ph: C.wildPhase(f.uid), rf: [0, 0, 0, 0, 0, 0], hp: 1 }).grade;
export function marketEligible(c, accountDays = 99) {
  const idt = identity(c), R = C.MARKET_RULE;
  const why = [];
  if (c.ini) why.push("peixe inicial não pode ser anunciado");
  if (!(idt.grade >= R.grade || idt.purity >= R.purity || idt.special)) why.push(`nota ${R.grade}+, Pureza ${C.PURITY[R.purity].name}+ ou Especial`);
  if (c.lv < R.level) why.push(`nível ${R.level}+`);
  if (locked(c)) why.push("destravar o refino");
  if (accountDays < R.accountDays) why.push(`conta com ${R.accountDays}+ dias`);
  return { ok: !why.length, why };
}
export function sheet(c) {
  const idt = identity(c), st = stats(c, idt);
  return { ...c, name: fish[c.id].name, idt, stats: st, power: power(c, st), next: C.xpToNext(c.lv), phase: C.PHASES[c.ph || 0].name };
}

// ---------- Peixes iniciais ----------
// O jogador escolhe 1 entre 3, uma única vez. Começa no nível 15 (já encara as primeiras expedições),
// com nota baixa que sobe a cada evolução: Alevino 1,2 → Juvenil 2 → Adulto 3 (Razoável) → Ancestral 4 → Mega 5 (Forte).
// Brilhante (1 em 64): cores diferentes, +0,5 de nota e +15% de status. Não pode ser vendido, solto nem anunciado.
export const STARTERS = [
  { id: 2, title: "Matrinxã", role: "Veloz", text: "Nada rápido e ataca primeiro. Ótimo para expedições curtas." },
  { id: 9, title: "Traíra", role: "Resistente", text: "Mordida forte e couro grosso. Aguenta lutas longas." },
  { id: 16, title: "Tamoatá", role: "Equilibrado", text: "Bom em tudo. A escolha mais segura para começar." },
];
export const STARTER_NOTA = [1.2, 2, 3, 4, 5];
export const STARTER_LV = 15, STARTER_SHINY_ODDS = 64;
export function chooseStarter(s, idx, now, rng) {
  const a = aqua(s), st = STARTERS[Number(idx)];
  if (!st) return { err: "Peixe inicial inválido." };
  if (a.starter) return { err: "Você já escolheu seu peixe inicial." };
  if (a.list.length >= a.cap) return { err: "Aquário cheio: libere uma vaga para receber o peixe inicial." };
  const uid = "ini-" + now.toString(36) + "-" + Math.floor(rng() * 1e9).toString(36);
  const shiny = rng() < 1 / STARTER_SHINY_ODDS;
  const c = newCompanion(st.id, uid, fish[st.id].max * 0.55, "", "inicial", now, { lv: STARTER_LV, v: 5, ini: true, ...(shiny ? { sh: true } : {}) });
  a.list.push(c);
  if (a.team.length < TEAM_SIZE) a.team.unshift(uid);
  a.starter = Number(idx) + 1;
  logA(a, `Você escolheu ${st.title} como peixe inicial${shiny ? " (BRILHANTE!)" : ""}!`, now);
  return { uid, shiny };
}

// ---------- Aquário e time ----------
const byUid = (a, uid) => a.list.find((c) => c.uid === uid);
export const activeOf = (s) => (s.aqua?.team?.length ? byUid(s.aqua, s.aqua.team[0]) : null);
function newCompanion(id, uid, w, b, src, now, extra = {}) {
  return { uid, id, w: +w.toFixed(2), b, lv: b === "isca-crescimento" ? 6 : 1, xp: 0, ph: 0, rf: [0, 0, 0, 0, 0, 0], hp: 1, src, at: now, v: 6, ...extra };
}
export function adopt(s, uid, now) {
  const a = aqua(s), i = s.bag.findIndex((c) => c.uid === uid);
  if (i < 0) return "Peixe não encontrado na mochila.";
  if (a.list.length >= a.cap) return "Aquário cheio. Solte ou venda um companheiro, ou amplie o aquário.";
  const c = s.bag[i];
  if (c.protected) return "Desproteja o peixe para adotá-lo.";
  s.bag.splice(i, 1);
  a.list.push(newCompanion(c.id, c.uid, c.weight, "", "pesca", now, { area: c.area, ph: C.wildPhase(c.uid) }));
  if (a.team.length < TEAM_SIZE) a.team.push(c.uid);
  logA(a, `${fish[c.id].name} entrou na equipe.`, now);
  return "";
}
export function setTeam(s, uids) {
  const a = aqua(s);
  if (!Array.isArray(uids) || uids.length > TEAM_SIZE || new Set(uids).size !== uids.length) return "Time inválido (até 5 peixes diferentes).";
  if (uids.some((u) => !byUid(a, u))) return "Peixe fora do aquário.";
  if (uids.some((u) => a.nursery.some((n) => n.uid === u))) return "Tire o peixe do viveiro antes de pô-lo no time.";
  a.team = [...uids];
  for (const u of Object.keys(a.focus || {})) if (!a.team.includes(u)) delete a.focus[u];
  if (a.hunting && !party(s).length) stopHunt(s, "equipe vazia");
  return "";
}
export function releaseCompanion(s, uid) {
  const a = aqua(s), c = byUid(a, uid);
  if (!c) return "Peixe não encontrado.";
  if (c.ini) return "Seu peixe inicial é único: não pode ser solto nem vendido.";
  if (a.team.includes(uid)) return "Tire o peixe do time primeiro.";
  a.nursery = a.nursery.filter((n) => n.uid !== uid);
  clearTanks(a, uid);
  a.list = a.list.filter((x) => x.uid !== uid);
  return "";
}
export const sellPrice = (c) => Math.round(40 * fish[c.id].rarity * (1 + c.lv / 10) * (1 + (c.ph || 0)));
export function sellCompanion(s, uid) {
  const a = aqua(s), c = byUid(a, uid);
  if (!c) return { err: "Peixe não encontrado." };
  const err = releaseCompanion(s, uid);
  if (err) return { err };
  const v = sellPrice(c);
  s.coins += v;
  return { gold: v };
}

// ---------- Loja de itens (ouro) ----------
export function buyItem(s, item, qty) {
  const a = aqua(s), price = ITEM_PRICES[item];
  qty = Math.floor(Number(qty));
  if (!price || !(qty >= 1 && qty <= 10000)) return "Item ou quantidade inválida.";
  const cost = price * qty;
  if (s.coins < cost) return "Ouro insuficiente.";
  s.coins -= cost;
  a.items[item] = (a.items[item] || 0) + qty;
  return "";
}
export const expandCost = (cap) => Math.round(5000 * Math.pow(1.6, (cap - AQUA_BASE) / 10));
export function expand(s) {
  const a = aqua(s);
  if (a.cap >= AQUA_MAX) return "Aquário no tamanho máximo.";
  const cost = expandCost(a.cap);
  if (s.coins < cost) return "Ouro insuficiente.";
  s.coins -= cost;
  a.cap += 10;
  return "";
}

// ---------- Caça ----------
export function zoneOpen(s, z) {
  if (!(Number.isInteger(z) && z >= 0 && z < C.huntZones.length)) return false;
  return C.huntZones[z].tokens ? playerLevel(s) >= C.TOKEN_ZONE_LEVEL : s.unlocked.includes(z);
}
export function startHunt(s, z, now) {
  const a = aqua(s);
  if (!a.team.length) return "Monte uma equipe primeiro.";
  if (a.mission) return "A equipe está em missão. Espere ela voltar.";
  if (!party(s).length) return "O líder da equipe está desmaiado. Use Reanimação ou troque o líder.";
  if (!zoneOpen(s, z)) return "Libere esse ponto pescando antes de caçar nele.";
  a.zone = z;
  a.hunting = true;
  a.carry = 0;
  logA(a, `${fish[party(s)[0].id].name} partiu sozinho para ${C.huntZones[z].name}.`, now);
  return "";
}
export function stopHunt(s, why = "") {
  const a = aqua(s);
  a.hunting = false;
  a.carry = 0;
  if (why) logA(a, "Caça parada: " + why + ".", Date.now());
}
export function huntRate(c, z) {
  const st = stats(c), eff = c.lv * Math.max(0.5, Math.min(2.5, power(c, st) / expectedPower(c.lv)));
  const zone = C.huntZones[z];
  return C.huntYield(eff, C.fishElement(c.id), zone);
}
// Expedição em equipe: todos os peixes vivos da equipe viajam juntos.
// Expedição: só UM peixe viaja (o líder da equipe) e leva 100% do XP; os aquários recebem a fatia deles.
export const party = (s) => { const c = s.aqua?.team?.length ? byUid(s.aqua, s.aqua.team[0]) : null; return c && c.hp > 0 ? [c] : []; };
export const TEAM_HUNT_SHARE = 0.6; // cada peixe extra soma 60% do próprio ritmo
export function teamHuntRate(s, z, members = party(s)) {
  const rs = members.map((c) => huntRate(c, z)).filter((r) => r.kills > 0).sort((x, y) => y.kills - x.kills);
  if (!rs.length) return { kills: 0, members: 0 };
  return { kills: rs.reduce((n, r, i) => n + r.kills * (i ? TEAM_HUNT_SHARE : 1), 0), members: rs.length };
}
// O que cada peixe procura na expedição. Cada peixe focado soma +60% na chance daquele material.
export const FOCUS = { escama: "Escamas do elemento", perola: "Pérola Abissal", fragmento: "Fragmento Ancestral", ovo: "Ovo de cardume", ficha: "Ficha de Chefe" };
export const FOCUS_BONUS = 0.6;
export function setFocus(s, uid, key) {
  const a = aqua(s);
  if (!a.team.includes(uid)) return "Esse peixe não está na equipe.";
  if (!FOCUS[key]) return "Item de busca inválido.";
  (a.focus ||= {})[uid] = key;
  return "";
}
export const focusOf = (a, uid) => (a.focus && FOCUS[a.focus[uid]] ? a.focus[uid] : "escama");
export function focusMult(s, key, members = party(s)) {
  return 1 + FOCUS_BONUS * members.filter((c) => focusOf(s.aqua, c.uid) === key).length;
}
function pickSpecies(z, rng) {
  const pool = fishAt(z), w = pool.map((f) => 1 / (f.rarity * f.rarity));
  let r = rng() * w.reduce((x, y) => x + y, 0);
  for (let i = 0; i < pool.length; i++) if ((r -= w[i]) < 0) return pool[i];
  return pool.at(-1);
}
function gainXp(c, xp) {
  let ups = 0;
  c.xp += Math.round(xp);
  while (c.lv < C.LEVEL_MAX && c.xp >= C.xpToNext(c.lv)) {
    c.xp -= C.xpToNext(c.lv);
    c.lv++;
    ups++;
  }
  if (c.lv >= C.LEVEL_MAX) c.xp = 0;
  return ups;
}
// Simula `ms` de caça e viveiros. Só o servidor chama, e só para intervalos com o jogador presente.
export function aquaTick(s, ms, now, rng, mult = { xp: 1, gold: 1 }, rod = 1) {
  const a = s.aqua;
  if (!a || ms <= 0) return null;
  const out = { kills: 0, xp: 0, gold: 0, drops: {}, captured: [], ups: 0 };
  eggTick(s, ms);
  // Viveiros: XP passivo.
  // (Descanso/viveiros não dão mais XP: agora o XP extra vem só dos aquários.)
  const team = a.team.map((u) => byUid(a, u)).filter(Boolean);
  // Fora da caça, a equipe se recupera (2% por minuto).
  if (!a.hunting) for (const c of team) c.hp = Math.min(1, c.hp + 0.02 * (ms / 60000));
  if (!a.hunting || a.zone < 0) return out;
  const zone = C.huntZones[a.zone];
  let alive = party(s);
  const y = teamHuntRate(s, a.zone, alive);
  if (y.kills <= 0) {
    stopHunt(s, alive.length ? "zona perigosa demais para esta equipe" : "equipe desmaiada");
    return out;
  }
  a.carry += (y.kills * ms) / 3600000;
  const kills = Math.min(500, Math.floor(a.carry));
  a.carry -= kills;
  const ratio = (c) => Math.max(0.05, huntRate(c, a.zone).ratio || 0.05);
  for (let k = 0; k < kills; k++) {
    alive = alive.filter((c) => c.hp > 0);
    if (!alive.length) break;
    const prey = pickSpecies(a.zone, rng);
    out.kills++;
    a.stats.kills++;
    // XP da expedição: cada peixe vivo ganha a parte dele.
    const share = (zone.xpKill * mult.xp) / Math.max(1, alive.length) * (1 + TEAM_HUNT_SHARE * (alive.length - 1));
    for (const c of alive) {
      const before = c.lv;
      out.ups += gainXp(c, share);
      if (c.lv > before) logA(a, `${fish[c.id].name} subiu para o nível ${c.lv}.`, now);
    }
    out.xp += share * alive.length;
    for (const t of a.tanks || []) if (t.on) for (const u of t.slots) {
      const c = u && !alive.some((x) => x.uid === u) ? byUid(a, u) : null;
      if (!c) continue;
      const before = c.lv, part = share * TANKS[t.r].share;
      out.ups += gainXp(c, part);
      out.tankXp = (out.tankXp || 0) + part;
      if (c.lv > before) logA(a, `${fish[c.id].name} subiu para o nível ${c.lv} no aquário.`, now);
    }
    for (const c of a.list) if (c.xs && !alive.includes(c)) { out.ups += gainXp(c, share * XSHARE); out.tankXp = (out.tankXp || 0) + share * XSHARE; }
    const g = Math.round(zone.goldKill * mult.gold);
    s.coins += g;
    out.gold += g;
    for (const d of zone.drops) {
      if (zone.tokens) {
        if (rng() < (focusMult(s, "ficha", alive) * C.tokenMult(playerLevel(s))) / d.odds) {
          a.items.ficha++;
          out.drops["Ficha de Chefe"] = (out.drops["Ficha de Chefe"] || 0) + 1;
        }
        if (rng() < C.tokenMult(playerLevel(s)) / TANK_FRAG_ODDS) {
          a.items.fragaq++;
          out.drops["Fragmento de Aquário"] = (out.drops["Fragmento de Aquário"] || 0) + 1;
        }
        continue;
      }
      const key = d.item.startsWith("Escama") ? "escama" : d.item === "Pérola Abissal" ? "perola" : d.item === "Fragmento Ancestral" ? "fragmento" : "ovo";
      if (rng() < focusMult(s, key, alive) / d.odds) {
        if (key === "escama") a.scales[zone.element]++;
        else a.items[key]++;
        out.drops[d.item] = (out.drops[d.item] || 0) + 1;
      }
    }

    // Captura com anzol (consumido a cada tentativa).
    const cap = a.capture, hook = HOOK_IDS[cap.hook];
    if (cap.on && prey.rarity >= cap.min && prey.rarity <= C.rodMaxRarity(rod) && a.items[hook] > 0 && a.list.length < a.cap) {
      a.items[hook]--;
      // Peixe brilhante selvagem: 1 em C.SHINY_WILD_ODDS encontros, e capturá-lo é C.SHINY_CATCH_MULT vezes a chance normal.
      const wildShiny = rng() < 1 / C.SHINY_WILD_ODDS;
      if (rng() < huntCaptureChance(s, prey.rarity, cap.hook, rod) * (wildShiny ? C.SHINY_CATCH_MULT : 1)) {
        const bait = cap.bait && a.items[cap.bait] > 0 ? cap.bait : "";
        if (bait) a.items[bait]--;
        let w = prey.max * (0.12 + rng() * 0.86);
        if (bait === "isca-porte") w = Math.max(w, prey.max * (0.12 + rng() * 0.86));
        const nc = newCompanion(prey.id, "h" + now.toString(36) + Math.floor(rng() * 1e9).toString(36) + k, Math.min(prey.max * 0.98, w), bait, "caca", now, { area: a.zone, ph: C.wildPhase("h" + now.toString(36) + k), ...(wildShiny ? { sh: true } : {}) });
        a.list.push(nc);
        a.stats.captured++;
        out.captured.push(nc.uid);
        logA(a, `${wildShiny ? "✨ BRILHANTE! " : ""}Capturou ${prey.name}! Nota ${identity(nc).grade}.`, now);
      }
    }
    // O golpe do inimigo cai num peixe da equipe por vez.
    const c = alive[Math.floor(rng() * alive.length)];
    const dmg = (0.004 / Math.pow(ratio(c), 1.5)) / C.elementMult(C.fishElement(c.id), zone.element);
    c.hp -= dmg * (0.8 + rng() * 0.4);
    if (c.hp < 0.15 && a.items["pocao-forte"] > 0) (a.items["pocao-forte"]--, (c.hp = Math.min(1, c.hp + 0.7)));
    else if (c.hp < 0.35 && a.items.pocao > 0) (a.items.pocao--, (c.hp = Math.min(1, c.hp + 0.3)));
    if (c.hp <= 0) { c.hp = 0; logA(a, `${fish[c.id].name} desmaiou em ${zone.name}.`, now); }
  }
  if (!party(s).length) {
    a.hunting = false;
    logA(a, `A equipe inteira desmaiou em ${zone.name}. Use Reanimação.`, now);
  }
  return out;
}
export function heal(s, item) {
  const a = aqua(s), mem = a.team.map((u) => byUid(a, u)).filter(Boolean);
  const c = item === "reanimar" ? mem.find((x) => x.hp <= 0) : mem.filter((x) => x.hp > 0).sort((x, y) => x.hp - y.hp)[0];
  if (!c) return item === "reanimar" ? "Ninguém da equipe está desmaiado." : "Sem peixe para curar.";
  if (!["pocao", "pocao-forte", "reanimar"].includes(item) || !(a.items[item] > 0)) return "Você não tem esse item.";
  if (item === "reanimar" ? c.hp > 0 : c.hp <= 0) return item === "reanimar" ? "O peixe não está desmaiado." : "Peixe desmaiado: use Reanimação.";
  a.items[item]--;
  c.hp = Math.min(1, c.hp + (item === "pocao" ? 0.3 : item === "pocao-forte" ? 0.7 : 0.5));
  return "";
}
export function hatch(s, now, rng) {
  const a = aqua(s);
  if (!(a.items.ovo > 0)) return "Você não tem ovos.";
  if (a.list.length >= a.cap) return "Aquário cheio.";
  const z = a.zone >= 0 ? a.zone : 0, prey = pickSpecies(z, rng);
  a.items.ovo--;
  const nc = newCompanion(prey.id, "o" + now.toString(36) + Math.floor(rng() * 1e9).toString(36), prey.max * (0.12 + rng() * 0.86), "", "ovo", now, { area: z });
  a.list.push(nc);
  logA(a, `Um ${prey.name} nasceu do ovo.`, now);
  return "";
}

// ---------- Viveiros ----------
export const nurseryUpCost = (lv) => ({ gold: 3000 * lv * lv, madeira: 20 * lv, metal: 20 * lv, fibra: 20 * lv });
export function nurseryAdd(s, uid, el) {
  const a = aqua(s), c = byUid(a, uid);
  el = Number(el);
  if (!c) return "Peixe não encontrado.";
  if (!(el >= 0 && el < 6)) return "Viveiro inválido.";
  if (a.team.includes(uid)) return "Tire o peixe do time primeiro.";
  if (a.nursery.some((n) => n.uid === uid)) return "O peixe já está num viveiro.";
  if (a.nursery.filter((n) => n.el === el).length >= a.nurseryLv[el]) return "Viveiro cheio. Melhore-o para abrir vagas.";
  a.nursery.push({ uid, el });
  return "";
}
export function nurseryRemove(s, uid) {
  const a = aqua(s);
  const n = a.nursery.length;
  a.nursery = a.nursery.filter((x) => x.uid !== uid);
  return a.nursery.length === n ? "O peixe não está num viveiro." : "";
}
export function nurseryUp(s, el) {
  const a = aqua(s);
  el = Number(el);
  if (!(el >= 0 && el < 6)) return "Viveiro inválido.";
  const lv = a.nurseryLv[el];
  if (lv >= NURSERY_MAX) return "Viveiro no nível máximo.";
  const cost = nurseryUpCost(lv);
  if (s.coins < cost.gold || ["madeira", "metal", "fibra"].some((k) => s.materials[k] < cost[k])) return "Faltam ouro ou materiais.";
  s.coins -= cost.gold;
  for (const k of ["madeira", "metal", "fibra"]) s.materials[k] -= cost[k];
  a.nurseryLv[el]++;
  return "";
}

// ---------- Aquários ----------
const tankBy = (a, n) => (a.tanks || []).find((t) => t.n === n);
const newTank = (a, r, num) => { a.tanks ||= []; const n = Number.isSafeInteger(num) && num > 0 ? num : ++a.tankSeq; a.tankSeq = Math.max(a.tankSeq, n); const t = { n, r, on: false, slots: Array(TANKS[r].slots).fill("") }; if (a.tanks.filter((x) => x.on).length < TANK_IN_USE) t.on = true; a.tanks.push(t); return t; };
export function craftTank(s, rng, nextNum) {
  const a = aqua(s);
  if ((a.items.fragaq || 0) < TANK_FRAGS) return { err: `Precisa de ${TANK_FRAGS} Fragmentos de Aquário (caem na Fossa dos Troféus).` };
  if ((a.tanks || []).length >= TANK_MAX) return { err: "Você já tem aquários demais." };
  a.items.fragaq -= TANK_FRAGS;
  let x = rng(), r = 0;
  for (let i = TANKS.length - 1; i >= 0; i--) { const acc = TANKS.slice(i).reduce((n, t) => n + t.chance, 0); if (x < acc) { r = i; break; } }
  const t = newTank(a, r, nextNum?.());
  return { tank: t };
}
// 5 aquários da mesma raridade viram 1 da seguinte (só até Raro). Usa os vazios/guardados primeiro.
export function mergeTanks(s, r, nextNum) {
  const a = aqua(s);
  r = Number(r);
  if (!(Number.isInteger(r) && r >= 0 && r <= 1)) return { err: "Só Comum→Incomum e Incomum→Raro podem ser fabricados." };
  const pool = (a.tanks || []).filter((t) => t.r === r).sort((x, y) => (x.on - y.on) || (x.slots.filter(Boolean).length - y.slots.filter(Boolean).length));
  if (pool.length < TANK_MERGE) return { err: `Precisa de ${TANK_MERGE} aquários ${TANKS[r].name}.` };
  const used = new Set(pool.slice(0, TANK_MERGE).map((t) => t.n));
  a.tanks = a.tanks.filter((t) => !used.has(t.n));
  return { tank: newTank(a, r + 1, nextNum?.()) };
}
export function tankUse(s, n) {
  const a = aqua(s), t = tankBy(a, Number(n));
  if (!t) return "Aquário não encontrado.";
  if (!t.on && a.tanks.filter((x) => x.on).length >= TANK_IN_USE) return `No máximo ${TANK_IN_USE} aquários em uso. Guarde outro antes.`;
  t.on = !t.on;
  if (!t.on) t.slots = t.slots.map(() => "");
  return "";
}
export function tankSet(s, n, slot, uid) {
  const a = aqua(s), t = tankBy(a, Number(n));
  slot = Number(slot);
  if (!t) return "Aquário não encontrado.";
  if (!t.on) return "Coloque o aquário em uso primeiro.";
  if (!(Number.isInteger(slot) && slot >= 0 && slot < t.slots.length)) return "Posto inválido.";
  uid = String(uid || "");
  if (uid) {
    if (!byUid(a, uid)) return "Peixe não encontrado.";
    if (a.team[0] === uid) return "O peixe da expedição não pode ficar no aquário: ele já leva 100% do XP.";
    if (a.tanks.some((x) => x.slots.includes(uid))) return "Esse peixe já está registrado num aquário.";
    if (byUid(a, uid).xs) return "Esse peixe segura uma Concha do Saber: tire o item antes (é um ou outro).";
  }
  t.slots[slot] = uid;
  return "";
}
// Tira o aquário do save para ir ao Mercado (só guardado e vazio). Devolve o item da custódia.
export function takeTank(s, n) {
  const a = aqua(s), t = tankBy(a, Number(n));
  if (!t) return { err: "Aquário não encontrado." };
  if (t.on) return { err: "Guarde o aquário (fora de uso) antes de anunciar." };
  a.tanks = a.tanks.filter((x) => x !== t);
  return { tank: { n: t.n, r: t.r } };
}
export function giveTank(s, t) {
  const a = aqua(s);
  if ((a.tanks || []).length >= TANK_MAX) return "Você já tem aquários demais.";
  if (a.tanks.some((x) => x.n === t.n)) return "Aquário repetido.";
  a.tanks.push({ n: t.n, r: t.r, on: false, slots: Array(TANKS[t.r].slots).fill("") });
  a.tankSeq = Math.max(a.tankSeq || 0, t.n);
  return "";
}
// Concha do Saber: item da loja (diamantes). O peixe que segura ganha +5% do XP de cada abate, esteja onde estiver.
export const XSHARE = 0.05, XSHARE_SWAP_MS = 60000;
export function xshareToggle(s, uid, now) {
  const a = aqua(s), c = byUid(a, uid);
  if (!c) return "Peixe não encontrado.";
  if (c.xsAt && now - c.xsAt < XSHARE_SWAP_MS) return "Espere 1 minuto entre equipar e desequipar.";
  if (c.xs) { c.xs = false; a.items.xshare++; c.xsAt = now; return ""; }
  if (!(a.items.xshare > 0)) return "Você não tem Concha do Saber (compre na Loja de diamantes).";
  if ((a.tanks || []).some((t) => t.slots.includes(uid))) return "Esse peixe está num aquário: é um ou outro.";
  a.items.xshare--; c.xs = true; c.xsAt = now;
  return "";
}
const clearTanks = (a, uid) => { for (const t of a.tanks || []) t.slots = t.slots.map((u) => (u === uid ? "" : u)); };

// ---------- Evolução e refino ----------
export const EVOLVE_COST = [null, { scales: 15, perola: 0, fragmento: 0 }, { scales: 60, perola: 3, fragmento: 0 }, { scales: 200, perola: 12, fragmento: 1 }, { scales: 400, perola: 25, fragmento: 3, megacristal: 1 }];
export function evolve(s, uid, now) {
  const a = aqua(s), c = byUid(a, uid);
  if (!c) return "Peixe não encontrado.";
  const next = (c.ph || 0) + 1;
  if (next >= C.PHASES.length) return "Já está na fase final.";
  const need = EVOLVE_COST[next], el = C.fishElement(c.id);
  if (c.lv < C.PHASES[next].level) return `Precisa do nível ${C.PHASES[next].level}.`;
  if (need.megacristal && !(a.items.megacristal >= need.megacristal)) return "Falta 1 Cristal Mega (cai ao vencer os chefões lendários).";
  if (a.scales[el] < need.scales || a.items.perola < need.perola || a.items.fragmento < need.fragmento) return `Faltam itens: ${need.scales} escamas ${C.ELEMENTS[el].name}${need.perola ? `, ${need.perola} Pérolas` : ""}${need.fragmento ? `, ${need.fragmento} Fragmento` : ""}.`;
  a.scales[el] -= need.scales;
  a.items.perola -= need.perola;
  a.items.fragmento -= need.fragmento;
  if (need.megacristal) a.items.megacristal -= need.megacristal;
  c.ph = next;
  a.stats.evolved++;
  logA(a, `${fish[c.id].name} evoluiu para ${C.PHASES[next].name}!`, now);
  return "";
}
export const refineCost = (n) => 200 * n * n;
export function refine(s, uid, stat, relic = "") {
  const a = aqua(s), c = byUid(a, uid);
  stat = Number(stat);
  if (!c) return "Peixe não encontrado.";
  if (!(stat >= 0 && stat < 6)) return "Status inválido.";
  const n = (c.rf[stat] || 0) + 1, el = C.fishElement(c.id), cost = refineCost(n);
  if (n > 10) return "Esse status já está no máximo (+10).";
  if (relic) {
    if (!RELIC_KEYS.includes(relic) || !(a.items[relic] > 0)) return "Você não tem essa relíquia.";
    a.items[relic]--;
    c.rf[stat] = n;
    delete c.unl;
    return "";
  }
  if (a.scales[el] < cost) return `Faltam escamas: ${cost} ${C.ELEMENTS[el].name}.`;
  a.scales[el] -= cost;
  c.rf[stat] = n;
  c.spent = (c.spent || 0) + cost;
  delete c.unl;
  return "";
}
export function unlockRefine(s, uid) {
  const a = aqua(s), c = byUid(a, uid);
  if (!c || !locked(c)) return "Nada para destravar.";
  const el = C.fishElement(c.id), cost = Math.ceil((c.spent || 0) * 0.1);
  if (a.scales[el] < cost) return `Faltam ${cost} escamas ${C.ELEMENTS[el].name}.`;
  a.scales[el] -= cost;
  c.unl = true;
  return "";
}

// ---------- Batalha (arena) ----------
// Time vira um "retrato" de status: imune a mudanças depois e sem multiplicadores pagos.
export function snapshot(s) {
  const a = s.aqua;
  if (!a) return [];
  return a.team.map((u) => byUid(a, u)).filter(Boolean).map((c) => {
    const st = stats(c);
    return { id: c.id, lv: c.lv, ph: c.ph || 0, el: C.fishElement(c.id), st, power: power(c, st), grade: identity(c).grade };
  });
}
export function battle(teamA, teamB, rng) {
  const A = teamA.map((f) => ({ ...f, hp: f.st[0] })), B = teamB.map((f) => ({ ...f, hp: f.st[0] }));
  const log = [];
  let i = 0, j = 0, turns = 0;
  const hit = (x, y) => {
    const phys = (x.st[1] * x.st[1]) / (x.st[1] + y.st[2]), spec = (x.st[3] * x.st[3]) / (x.st[3] + y.st[4]);
    return Math.max(1, Math.round(Math.max(phys, spec) * 0.45 * C.elementMult(x.el, y.el) * (0.9 + rng() * 0.2)));
  };
  while (i < A.length && j < B.length && turns < 400) {
    const a = A[i], b = B[j], aFirst = a.st[5] > b.st[5] || (a.st[5] === b.st[5] && rng() < 0.5);
    for (const [x, y, side] of aFirst ? [[a, b, "A"], [b, a, "B"]] : [[b, a, "B"], [a, b, "A"]]) {
      if (x.hp <= 0 || y.hp <= 0) continue;
      const d = hit(x, y);
      y.hp -= d;
      if (log.length < 120) log.push({ side, atk: x.id, def: y.id, dmg: d, ko: y.hp <= 0 });
    }
    if (a.hp <= 0) i++;
    if (b.hp <= 0) j++;
    turns++;
  }
  const winner = j >= B.length ? "A" : i >= A.length ? "B" : A.slice(i).reduce((t, f) => t + f.hp, 0) >= B.slice(j).reduce((t, f) => t + f.hp, 0) ? "A" : "B";
  return { winner, log, leftA: A.length - i, leftB: B.length - j };
}
export const TIERS = ["Lambari", "Tambaqui", "Tucunaré", "Pirarucu", "Lenda do Rio"];
export function tierOf(elo) {
  const t = Math.max(0, Math.min(4, Math.floor((elo - 900) / 200)));
  if (t === 4) return { tier: 4, name: TIERS[4], div: "" };
  const d = Math.max(0, Math.min(2, Math.floor(((elo - 900 - t * 200) / 200) * 3)));
  return { tier: t, name: TIERS[t], div: ["III", "II", "I"][d] };
}
export function eloUpdate(a, b, aWon, k = 32) {
  const ea = 1 / (1 + Math.pow(10, (b - a) / 400)), sa = aWon ? 1 : 0;
  return [Math.round(a + k * (sa - ea)), Math.round(b + k * (1 - sa - (1 - ea)))];
}

// ---------- Validação do save ----------
export function validateAqua(o) {
  const ok = (v) => v && typeof v === "object" && !Array.isArray(v);
  const int = (v, max = 1e12) => Number.isSafeInteger(v) && v >= 0 && v <= max;
  const num = (v, max = 1e12) => Number.isFinite(v) && v >= 0 && v <= max;
  const fail = (f) => {
    throw Error("Save inválido: aquário " + f);
  };
  if (!ok(o)) fail("formato");
  const a = freshAqua();
  if (!int(o.cap, AQUA_MAX) || o.cap < AQUA_BASE) fail("capacidade");
  a.cap = o.cap;
  if (!Array.isArray(o.list) || o.list.length > a.cap) fail("lista");
  const seen = new Set();
  a.list = o.list.map((c) => {
    if (!ok(c) || typeof c.uid !== "string" || c.uid.length > 100 || seen.has(c.uid) || !int(c.id, fish.length - 1) || !num(c.w, 1000) || c.w > fish[c.id].max + 1e-9) fail("peixe");
    if (!int(c.lv, C.LEVEL_MAX) || c.lv < 1 || !int(c.xp) || !int(c.ph || 0, C.PHASES.length - 1) || !num(c.hp, 1)) fail("nível");
    if (!Array.isArray(c.rf) || c.rf.length !== 6 || c.rf.some((n) => !int(n, 10))) fail("refino");
    if (!["", ...BAIT_IDS].includes(c.b || "") || !["pesca", "caca", "ovo", "mercado", "inicial", "cruzamento"].includes(c.src)) fail("origem");
    seen.add(c.uid);
    const out = { uid: c.uid, id: c.id, w: c.w, b: c.b || "", lv: c.lv, xp: c.xp, ph: c.ph || 0, rf: [...c.rf], hp: c.hp, src: c.src, at: int(c.at, 4102444800000) ? c.at : 0 };
    if (int(c.area, areas.length - 1)) out.area = c.area;
    if (int(c.spent)) out.spent = c.spent;
    if (c.unl === true) out.unl = true;
    if (c.xs === true) out.xs = true;
    if (int(c.v, 6) && c.v >= 1) out.v = c.v; // versão da identidade: sem ela a nota mudava ao recarregar
    if (c.ini === true) out.ini = true;
    if (c.sh === true) out.sh = true;
    if (int(c.xsAt, 4102444800000)) out.xsAt = c.xsAt;
    if (typeof c.by === "string" && c.by.length <= 20) out.by = c.by;
    return out;
  });
  if (!Array.isArray(o.team) || o.team.length > TEAM_SIZE || new Set(o.team).size !== o.team.length || o.team.some((u) => !seen.has(u))) fail("time");
  a.team = [...o.team];
  if (!Number.isInteger(o.zone) || o.zone < -1 || o.zone >= C.huntZones.length) fail("zona");
  a.zone = o.zone;
  a.hunting = o.hunting === true;
  a.carry = num(o.carry, 1e6) ? o.carry : 0;
  if (!Array.isArray(o.nurseryLv) || o.nurseryLv.length !== 6 || o.nurseryLv.some((n) => !int(n, NURSERY_MAX) || n < 1)) fail("viveiros");
  a.nurseryLv = [...o.nurseryLv];
  if (!Array.isArray(o.nursery)) fail("viveiros");
  for (const n of o.nursery) {
    if (!ok(n) || !seen.has(n.uid) || !int(n.el, 5) || a.team.includes(n.uid) || a.nursery.some((x) => x.uid === n.uid)) fail("viveiro");
    a.nursery.push({ uid: n.uid, el: n.el });
  }
  for (let el = 0; el < 6; el++) if (a.nursery.filter((n) => n.el === el).length > a.nurseryLv[el]) fail("vagas do viveiro");
  if (o.tanks !== undefined) {
    if (!Array.isArray(o.tanks) || o.tanks.length > TANK_MAX) fail("aquários");
    const nums = new Set(), reg = new Set();
    for (const t of o.tanks) {
      if (!ok(t) || !int(t.n, 1e9) || nums.has(t.n) || !int(t.r, TANKS.length - 1) || typeof t.on !== "boolean" || !Array.isArray(t.slots) || t.slots.length !== TANKS[t.r].slots) fail("aquário");
      // Peixe que saiu (vendido, anunciado, solto) libera o posto sozinho.
      const slots = t.slots.map((u) => (typeof u === "string" && u && t.on && seen.has(u) && !reg.has(u) ? (reg.add(u), u) : ""));
      nums.add(t.n);
      a.tanks.push({ n: t.n, r: t.r, on: t.on, slots });
    }
    if (a.tanks.filter((t) => t.on).length > TANK_IN_USE) fail("aquários em uso");
    a.tankSeq = int(o.tankSeq, 1e9) && o.tankSeq >= Math.max(0, ...nums) ? o.tankSeq : Math.max(0, ...nums);
  }
  if (!ok(o.items)) fail("itens");
  for (const k of ITEM_KEYS) {
    const v = o.items[k] ?? 0;
    if (!int(v, 1e9)) fail("item");
    a.items[k] = v;
  }
  if (!Array.isArray(o.scales) || o.scales.length !== 6 || o.scales.some((n) => !int(n, 1e9))) fail("escamas");
  a.scales = [...o.scales];
  const cp = o.capture;
  if (!ok(cp) || typeof cp.on !== "boolean" || !int(cp.min, 5) || cp.min < 1 || !int(cp.hook, 3) || !BAIT_IDS.includes(cp.bait || "")) fail("captura");
  a.capture = { on: cp.on, min: cp.min, hook: cp.hook, bait: cp.bait || "" };
  if (o.tower !== undefined) {
    const tw = o.tower;
    if (!ok(tw) || typeof tw.day !== "string" || typeof tw.week !== "string" || ![tw.floor, tw.best, tw.weekBest].every((n) => int(n, 100))) fail("torre");
    a.tower = { day: tw.day.slice(0, 10), floor: tw.floor, best: tw.best, week: tw.week.slice(0, 10), weekBest: tw.weekBest };
  }
  if (o.egg !== undefined && o.egg !== null) {
    if (!ok(o.egg) || !int(o.egg.at, 4102444800000) || !int(o.egg.need, 86400000)) fail("chocadeira");
    a.egg = { at: o.egg.at, need: o.egg.need, prog: num(o.egg.prog, 86400000) ? o.egg.prog : 0 };
  }
  if (o.mission !== undefined && o.mission !== null) {
    const m = o.mission;
    if (!ok(m) || !TEAM_MISSIONS.some((x) => x.id === m.id) || !int(m.at, 4102444800000) || !Array.isArray(m.team) || !m.team.length || m.team.length > TEAM_SIZE || m.team.some((u) => !seen.has(u)) || !num(m.power, 1e9)) fail("missão");
    a.mission = { id: m.id, at: m.at, team: [...m.team], power: m.power };
  }
  if (ok(o.focus)) for (const [u, k] of Object.entries(o.focus)) if (a.team.includes(u) && FOCUS[k]) a.focus[u] = k;
  a.missionsDone = int(o.missionsDone, 1e9) ? o.missionsDone : 0;
  if (int(o.starter, STARTERS.length)) a.starter = o.starter;
  if (a.list.filter((c) => c.ini).length > 1) fail("peixe inicial");
  if (ok(o.stats)) for (const k of Object.keys(a.stats)) a.stats[k] = int(o.stats[k]) ? o.stats[k] : 0;
  if (Array.isArray(o.log)) a.log = o.log.filter((l) => ok(l) && typeof l.text === "string" && l.text.length <= 140 && int(l.at, 4102444800000)).slice(0, 30).map((l) => ({ at: l.at, text: l.text }));
  return a;
}

// ---------- Chefes e Torre (PvE com o time) ----------
// Time inimigo gerado de forma determinística: espécies do ponto, genes médios, sem refino.
export function enemyTeam(seed, lv, area, n = 3, ph = 0) {
  const pool = fishAt(Math.max(0, Math.min(areas.length - 1, area)));
  const rnd = seeded(fnv("enemy|" + seed));
  return Array.from({ length: n }, (_, i) => {
    const f = pool[Math.floor(rnd() * pool.length)];
    const c = { uid: "e" + seed + "-" + i, id: f.id, w: f.max * 0.6, b: "", lv: Math.max(1, Math.min(C.LEVEL_MAX, lv)), xp: 0, ph, rf: [0, 0, 0, 0, 0, 0], hp: 1 };
    const st = stats(c);
    return { id: f.id, lv: c.lv, ph, el: C.fishElement(f.id), st, power: power(c, st), grade: 0 };
  });
}
// Um chefe por região: nível fixo, entrada = 1 Ficha de Chefe. O chefe bate mais forte em times fracos.
export const BOSSES = Array.from({ length: 10 }, (_, r) => {
  const area = areas.findIndex((a, i) => i >= r * 5);
  const lv = Math.min(C.LEVEL_MAX, 25 + r * 52);
  return { id: r, name: "Chefe de " + areas[Math.min(areas.length - 1, r * 5 + 4)][0], area: Math.min(areas.length - 1, r * 5 + 4), lv, size: 3 + Math.min(2, Math.floor(r / 3)), ph: r >= 7 ? 2 : r >= 4 ? 1 : 0,
    relic: "rel" + r, rewards: [{ item: "rel" + r, odds: 60 + r * 15, qty: 1 }, { item: "perola", odds: 3, qty: 1 + Math.floor(r / 3) }, { item: "ovo", odds: 10, qty: 1 }, { item: "fragmento", odds: r >= 4 ? 60 - r * 3 : 200, qty: 1 }, { item: "escamas", odds: 1, qty: 15 + r * 8 }] };
});
export function fightBoss(s, id, now, rng) {
  const a = aqua(s), b = BOSSES[Number(id)];
  if (!b) return { err: "Chefe inexistente." };
  const team = snapshot(s);
  if (!team.length) return { err: "Monte um time no aquário." };
  if (!(a.items.ficha > 0)) return { err: "Precisa de 1 Ficha de Chefe. Ela só cai na Fossa dos Troféus (expedição) ou no mercado." };
  a.items.ficha--;
  // Penalidade: o chefe bate mais forte se o time tiver menos de 5 peixes no nível dele.
  const under = 5 - team.filter((f) => f.lv >= b.lv).length;
  const foe = enemyTeam("boss" + b.id, b.lv, b.area, b.size, b.ph).map((f) => ({ ...f, st: f.st.map((v, i) => (i === 1 || i === 3 ? Math.round(v * (1 + 0.25 * under)) : v)) }));
  const r = battle(team, foe, rng), won = r.winner === "A", got = [];
  if (won) {
    a.stats.bosses = (a.stats.bosses || 0) + 1;
    for (const rw of b.rewards) if (rng() < 1 / rw.odds) {
      if (rw.item === "escamas") a.scales[C.areaElement(b.area)] += rw.qty;
      else a.items[rw.item] += rw.qty;
      got.push(rw.qty + "× " + (ITEM_NAMES[rw.item] || "escamas " + C.ELEMENTS[C.areaElement(b.area)].name));
    }
    logA(a, `Venceu ${b.name}! ${got.join(", ")}`, now);
  } else logA(a, `Perdeu para ${b.name}.`, now);
  return { won, got, log: r.log, foe };
}
const utcDay = (now) => new Date(now).toISOString().slice(0, 10);
const weekOf = (now) => {
  const d = new Date(now), day = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day)).toISOString().slice(0, 10);
};
export const TOWER_FLOORS = 100;
export const towerLevel = (f) => Math.round(8 * f + 0.06 * f * f * f / 10);
// Uma subida por dia: escolhe até onde ir (10 andares por ficha). Sem poções: a vida do time não volta entre andares.
export function climbTower(s, target, now, rng) {
  const a = aqua(s), tw = a.tower, day = utcDay(now), wk = weekOf(now);
  target = Math.floor(Number(target));
  if (!(target >= 10 && target <= TOWER_FLOORS && target % 10 === 0)) return { err: "Escolha 10, 20 … 100 andares." };
  if (tw.day === day) return { err: "Você já subiu hoje. A torre renova amanhã (UTC)." };
  const cost = target / 10;
  if (a.items.ficha < cost) return { err: `Precisa de ${cost} Ficha(s) de Chefe.` };
  let team = snapshot(s).map((f) => ({ ...f, hp: f.st[0] }));
  if (!team.length) return { err: "Monte um time no aquário." };
  a.items.ficha -= cost;
  if (tw.week !== wk) (tw.week = wk), (tw.weekBest = 0);
  tw.day = day;
  let floor = 0;
  const loot = [];
  for (let f = 1; f <= target; f++) {
    const foe = enemyTeam("tower" + day + f, towerLevel(f), (f * 7) % areas.length, f % 10 === 0 ? 3 : 1, f >= 60 ? 2 : f >= 30 ? 1 : 0);
    const alive = team.filter((x) => x.hp > 0);
    if (!alive.length) break;
    // Batalha com vida carregada.
    const A2 = alive.map((x) => ({ ...x, st: [x.hp, ...x.st.slice(1)] }));
    const r = battle(A2, foe, rng);
    if (r.winner !== "A") break;
    // Dano recebido proporcional ao poder do andar.
    const foePow = foe.reduce((t, x) => t + x.power, 0), myPow = alive.reduce((t, x) => t + x.power, 0);
    for (const x of alive) x.hp -= Math.round(x.st[0] * Math.min(0.9, 0.18 * foePow / Math.max(1, myPow)));
    floor = f;
    if (f % 10 === 0) {
      const q = f / 10;
      a.items.perola += Math.ceil(q / 2);
      if (q >= 5 && rng() < 0.1 * (q - 4)) (a.items.fragmento++, loot.push("Fragmento"));
      if (rng() < 0.15) (a.items.ovo++, loot.push("Ovo"));
      s.coins += 5000 * q * q;
      loot.push(`andar ${f}: ${Math.ceil(q / 2)} pérola(s), ${(5000 * q * q).toLocaleString("pt-BR")} ouro`);
    }
  }
  tw.floor = floor;
  tw.best = Math.max(tw.best, floor);
  tw.weekBest = Math.max(tw.weekBest, floor);
  logA(a, `Torre: chegou ao andar ${floor}.`, now);
  return { floor, loot };
}
// Chocadeira: 1 ovo por vez; só choca com o jogo aberto (o servidor avança junto da caça).
export function incubate(s, now) {
  const a = aqua(s);
  if (a.egg) return "A chocadeira já está ocupada.";
  if (!(a.items.ovo > 0)) return "Você não tem ovos.";
  a.items.ovo--;
  a.egg = { at: now, need: 2 * 3600000, prog: 0 };
  return "";
}
export function eggTick(s, ms) {
  const a = s.aqua;
  if (a?.egg) a.egg.prog = Math.min(a.egg.need, a.egg.prog + ms);
}
export function hatchReady(s, now, rng) {
  const a = aqua(s);
  if (!a.egg || a.egg.prog < a.egg.need) return "O ovo ainda não está pronto.";
  if (a.list.length >= a.cap) return "Aquário cheio.";
  a.items.ovo++;
  a.egg = null;
  return hatch(s, now, rng);
}
// Adversários do treino: sempre os mesmos para o mesmo nível e lugar (a tela mostra antes da luta).
export const trainingFoes = (lv, area) => enemyTeam("treino" + lv + "-" + area, lv, area, 5);
// Treino: luta de teste sem custo nem recompensa.
export function trainingFight(s, lv, area, rng) {
  const team = snapshot(s);
  if (!team.length) return { err: "Monte um time no aquário." };
  const foe = trainingFoes(lv, area);
  const r = battle(team, foe, rng);
  return { won: r.winner === "A", log: r.log, foe };
}

// ---------- Equipe 2.0: alimentar e missões ----------
// Alimentar: peixes livres da mochila viram XP para um membro da equipe (mesmo elemento rende +50%).
export const FEED_MAX = 20;
export function feedXp(c, f, weight) {
  const sp = fish[f.id ?? f];
  const base = (10 + sp.rarity * sp.rarity * 15) * (1 + Math.min(1, weight / sp.max));
  return Math.round(base * (C.fishElement(sp.id) === C.fishElement(c.id) ? 1.5 : 1));
}
export function feed(s, uid, bagUids, now) {
  const a = aqua(s), c = byUid(a, uid);
  if (!c) return { err: "Escolha um peixe da equipe para alimentar." };
  if (!Array.isArray(bagUids) || !bagUids.length) return { err: "Escolha peixes da mochila para servir de alimento." };
  const ids = [...new Set(bagUids.map(String))].slice(0, FEED_MAX);
  const food = ids.map((u) => s.bag.find((x) => x.uid === u));
  if (food.some((x) => !x)) return { err: "Peixe não encontrado na mochila." };
  if (food.some((x) => x.protected)) return { err: "Peixes protegidos não podem virar alimento." };
  if (c.lv >= C.LEVEL_MAX) return { err: "Este peixe já está no nível máximo." };
  let xp = 0;
  for (const x of food) xp += feedXp(c, { id: x.id }, x.weight);
  s.bag = s.bag.filter((x) => !ids.includes(x.uid));
  const ups = gainXp(c, xp);
  c.hp = Math.min(1, c.hp + 0.05 * food.length);
  logA(a, `${fish[c.id].name} comeu ${food.length} peixe(s): +${xp} XP${ups ? `, +${ups} nível(is)` : ""}.`, now);
  return { xp, ups, eaten: food.length };
}

// Missões: a equipe sai por um tempo e volta com recompensas. Sucesso depende do poder da equipe.
export const TEAM_MISSIONS = [
  { id: "patrulha", name: "Patrulha do cais", icon: "wave", ms: 15 * 60000, power: 60, gold: 120, scales: 2, xp: 200 },
  { id: "resgate", name: "Resgate no igarapé", icon: "friends", ms: 60 * 60000, power: 160, gold: 450, scales: 6, xp: 900, item: "pocao" },
  { id: "tesouro", name: "Tesouro afundado", icon: "chest", ms: 4 * 3600000, power: 420, gold: 1600, scales: 18, xp: 4000, item: "perola" },
  { id: "abismo", name: "Expedição ao abismo", icon: "gem", ms: 8 * 3600000, power: 1000, gold: 4200, scales: 40, xp: 12000, item: "fragmento" },
];
export const teamPower = (s, uids = aqua(s).team) => uids.reduce((n, u) => { const c = byUid(aqua(s), u); return n + (c && c.hp > 0 ? power(c) : 0); }, 0);
export const missionOdds = (pw, need) => Math.max(0.1, Math.min(0.95, 0.5 + 0.45 * Math.log2(Math.max(0.01, pw / need))));
export function startMission(s, id, now) {
  const a = aqua(s), m = TEAM_MISSIONS.find((x) => x.id === id);
  if (!m) return "Missão inválida.";
  if (a.mission) return "A equipe já está em missão.";
  if (!a.team.length) return "Monte uma equipe primeiro.";
  if (a.team.some((u) => (byUid(a, u)?.hp ?? 0) <= 0)) return "Há um peixe desmaiado na equipe. Cure-o antes.";
  if (a.hunting) stopHunt(s, "equipe saiu em missão");
  a.mission = { id, at: now, team: [...a.team], power: Math.round(teamPower(s)) };
  logA(a, `Equipe partiu: ${m.name}.`, now);
  return "";
}
export const missionLeft = (s, now) => { const a = aqua(s), m = a.mission && TEAM_MISSIONS.find((x) => x.id === a.mission.id); return m ? Math.max(0, a.mission.at + m.ms - now) : 0; };
export function claimMission(s, now, rng) {
  const a = aqua(s), cur = a.mission, m = cur && TEAM_MISSIONS.find((x) => x.id === cur.id);
  if (!m) return { err: "Nenhuma missão em andamento." };
  if (now < cur.at + m.ms) return { err: "A equipe ainda não voltou." };
  const won = rng() < missionOdds(cur.power, m.power), k = won ? 1 : 0.3;
  const gold = Math.round(m.gold * k), sc = Math.round(m.scales * k), got = [];
  s.coins += gold;
  const members = cur.team.map((u) => byUid(a, u)).filter(Boolean);
  for (const c of members) { a.scales[C.fishElement(c.id)] += Math.max(won ? 1 : 0, Math.round(sc / members.length)); gainXp(c, (m.xp * k) / members.length); }
  if (won && m.item) { a.items[m.item]++; got.push(ITEM_NAMES[m.item]); }
  a.mission = null;
  if (won) a.missionsDone++;
  logA(a, `${m.name}: ${won ? "sucesso" : "voltaram cansados"} · +${gold} ouro${got.length ? " · " + got.join(", ") : ""}.`, now);
  return { won, gold, scales: sc, got };
}
// Sugestão de alimento: peixes livres mais comuns e leves primeiro (nunca protegidos).
export const foodPick = (s, n) => s.bag.filter((x) => !x.protected).sort((x, y) => fish[x.id].rarity - fish[y.id].rarity || x.weight - y.weight).slice(0, n);

// ---------- Chefão lendário da região: duelo instanciado da equipe contra o chefão ----------
import { bossSpecies, bossState, bossMaxHp, bossUnlocked } from "./bosses.js?v=2.0.0-13251ee6";
import { regionOf } from "./data.js?v=2.0.0-13251ee6";
export let BOSS_HP = 3, BOSS_ATK = 1;
export const setBossMult = (h, a) => { BOSS_HP = h; BOSS_ATK = a; };
export const LEGEND_LOSS_CD = 10 * 60000; // espera após perder (min)
export function legendFoe(r, tier) {
  const sp = bossSpecies[r], lv = Math.min(C.LEVEL_MAX, 15 + r * 45 + tier * 20);
  const c = { uid: "legend" + r + "-" + tier, id: sp.id, w: sp.max, b: "", lv, xp: 0, ph: Math.min(2, Math.floor(r / 3)), rf: [0, 0, 0, 0, 0, 0], hp: 1 };
  const base = stats(c), st = base.map((v, i) => Math.round(v * (i === 0 ? BOSS_HP : BOSS_ATK)));
  return { id: sp.id, lv, ph: c.ph, el: C.fishElement(sp.id), st, power: Math.round(power(c, base) * 4), grade: 0, boss: true };
}
export const MEGA_DROP = 0.25;
export function duelLegend(s, r, now, rng) {
  r = Number(r);
  if (!Number.isInteger(r) || !bossSpecies[r]) return { err: "Chefão inexistente." };
  if (!bossUnlocked(s, r)) return { err: "Abra mais pontos dessa região para liberar o chefão." };
  const team = snapshot(s);
  if (!team.length) return { err: "Monte sua equipe primeiro (aba Equipe)." };
  const st = bossState(s, r);
  if (st.cd && now < st.cd) return { err: `A equipe está se recuperando. Tente em ${Math.ceil((st.cd - now) / 60000)} min.` };
  const foe = [legendFoe(r, st.tier)];
  const res = battle(team, foe, rng), won = res.winner === "A";
  let reward = null;
  if (won) {
    reward = { gems: 15 + r * 5 + st.tier * 5, coins: 2000 * (r + 1) * (st.tier + 1) };
    if (s.wallet) s.wallet.gems += reward.gems;
    s.coins += reward.coins;
    if (rng() < MEGA_DROP) { aqua(s).items.megacristal++; reward.mega = 1; }
    (s.activities.legends ??= []).push({ region: r, tier: st.tier, id: bossSpecies[r].id });
    st.tier++;
    st.cd = 0;
  } else st.cd = now + LEGEND_LOSS_CD;
  st.hp = bossMaxHp(r, st.tier);
  return { won, got: won ? [`+${reward.gems} pérolas`, `+${reward.coins} ouro`, ...(reward.mega ? ["💎 Cristal Mega!"] : [])] : [], log: res.log, foe, reward };
}
