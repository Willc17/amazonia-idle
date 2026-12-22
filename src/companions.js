// Regras dos peixes companheiros (docs/DESIGN_COMPANHEIROS.md). Módulo puro, compartilhado por guia, jogo e servidor.
// Proposta v1: números de balanceamento ainda sujeitos à aprovação do dono.
import { areas, fish } from "./data.js?v=2.0.0-97976ccc";

export const ELEMENTS = [
  { id: "correnteza", name: "Correnteza", color: "#4fa3e0", icon: "🌊" },
  { id: "lama", name: "Lama", color: "#a0784a", icon: "🟤" },
  { id: "coral", name: "Coral", color: "#ff7f8e", icon: "🪸" },
  { id: "abissal", name: "Abissal", color: "#8a6cff", icon: "🌑" },
  { id: "gelo", name: "Gelo", color: "#a8e6ff", icon: "❄️" },
  { id: "tropical", name: "Tropical", color: "#5fd068", icon: "🌴" },
];
// Ciclo: cada elemento vence o seguinte.
export const beats = (a, b) => (a + 1) % ELEMENTS.length === b;
export const ADV = 1.3, DISADV = 0.77;
export const elementMult = (atk, def) => (beats(atk, def) ? ADV : beats(def, atk) ? DISADV : 1);

// Elemento de cada ponto de pesca (definido à mão pelo bioma, equilibrado: 7–10 pontos por elemento).
// 0 Correnteza · 1 Lama · 2 Coral · 3 Abissal · 4 Gelo · 5 Tropical
const AREA_ELEMENT = [
  0, 1, 0, 5, 0, 4, 3, 1, 5, 0, // Amazônia
  1, 5, 0, 1, 2, // Pantanal e Prata
  4, 4, 1, 0, 3, // América do Norte
  2, 3, 2, 2, 5, // México e Caribe
  0, 4, 1, 4, 1, // Europa
  5, 2, 5, 0, 3, // África
  0, 5, 1, 3, 5, // Sul da Ásia
  4, 2, 3, 1, 5, // Ásia Oriental
  3, 0, 4, 2, 3, // Oceania
];
export const areaElement = (i) => AREA_ELEMENT[i] ?? 0;
export const fishElement = (id) => areaElement(fish[id]?.area ?? 0);

// Raridade da espécie (1..5) → chance base de fisgar.
export const RARITY = [
  null,
  { name: "Comum", base: 0.4 },
  { name: "Incomum", base: 0.2 },
  { name: "Rara", base: 0.07 },
  { name: "Épica", base: 0.02 },
  { name: "Lendária", base: 0.003 },
];
export const HOOKS = [
  { id: "ferro", name: "Anzol de ferro", mult: 1, price: 5 },
  { id: "aco", name: "Anzol de aço", mult: 2, price: 20 },
  { id: "titanio", name: "Anzol de titânio", mult: 3, price: 50 },
  { id: "abissal", name: "Anzol abissal", mult: 4, price: 130 },
];
export const ROD_MAX = 10; // nível máximo da vara no jogo (gear.rod)
export const rodMult = (lvl) => 1 + (Math.min(ROD_MAX, Math.max(1, lvl)) - 1) * (0.6 / (ROD_MAX - 1));
export const rodMaxRarity = (lvl) => (lvl >= 10 ? 5 : lvl >= 6 ? 4 : 3);
export const BAITS = [
  { id: "natural", name: "Natural", effect: "Sem efeito (grátis)", price: 0 },
  { id: "porte", name: "Isca de Porte", effect: "Peso sorteado 2× e fica o maior", price: 60 },
  { id: "genetica", name: "Isca Genética", effect: "Cada gene sorteado 2× e fica o maior", price: 120 },
  { id: "pura", name: "Isca Pura", effect: "Chance de Pureza Fina ou melhor ×2", price: 250 },
  { id: "crescimento", name: "Isca de Crescimento", effect: "Peixe nasce +5 níveis", price: 40 },
  { id: "reluzente", name: "Isca Reluzente", effect: "Chance de Especial ×3", price: 400 },
  { id: "elemental", name: "Isca Elemental", effect: "+50% de chance de espécie do elemento", price: 30 },
];
export function catchChance(rarity, hook = 0, rod = 1) {
  return Math.min(0.95, (RARITY[rarity]?.base || 0) * HOOKS[hook].mult * rodMult(rod));
}

export const PURITY = [
  { name: "Comum", chance: 0.85795, bonus: 0 },
  { name: "Fina", chance: 0.12, bonus: 0.05 },
  { name: "Rara", chance: 0.02, bonus: 0.1 },
  { name: "Épica", chance: 0.002, bonus: 0.25 },
  { name: "Mítica", chance: 0.00005, bonus: 1 },
];
export const SPECIAL_ODDS = 4096;
// Curva de nascimento v2 (peixes novos): mesma forma de dificuldade da referência pedida pelo dono.
// Pureza 74,5/20/5/0,5/0,005%; Especial 1 em 24.000; qualidade por faixas (10% fraca … ~1% lendária).
export const PURITY_V2 = [0.74495, 0.2, 0.05, 0.005, 0.00005];
export const SPECIAL_ODDS_V2 = 24000;
// Brilhante: status ×4 e +0,5 de nota. Na caça aparece 1 em 8192 encontros e capturá-lo tem metade da chance normal.
// Nota por fase: Alevino vale 60% da nota de nascimento e a Mega 100%. Brilhante multiplica a nota por 1,5.
export const PHASE_NOTA = [0.6, 0.7, 0.8, 0.9, 1], SHINY_NOTA = 1.5;
export const phaseNota = (g, ph = 0, shiny = false) => Math.min(10, Math.round(g * (PHASE_NOTA[ph] ?? 1) * (shiny ? SHINY_NOTA : 1) * 1000) / 1000);
// Fase em que o peixe é encontrado na natureza (fixa pelo uid): a maioria Alevino, raros já crescidos.
export const WILD_PHASE = [0.75, 0.93, 0.985, 0.998];
export function wildPhase(uid) { let h = 2166136261; for (const ch of String(uid) + "|fase") h = Math.imul(h ^ ch.charCodeAt(0), 16777619); const u = (h >>> 0) / 4294967296; const i = WILD_PHASE.findIndex((t) => u < t); return i < 0 ? 4 : i; }
export const SHINY_MULT = 4, SHINY_WILD_ODDS = 8192, SHINY_CATCH_MULT = 0.5;
export const HIGH_GATE = 0.09; // v3: fração das notas Forte+ que passa no nascimento
// v4 (desde 08/12/2026): a nota ao nascer é sorteada primeiro nesta escada [peso, de, até];
// pureza, qualidade e genes são montados para bater com ela. Típico 0,2–0,5; acima de 1,5 é raríssimo.
export const NOTA_BANDS_V4 = [[0.7, 0.16, 0.45], [0.26, 0.45, 0.95], [0.038, 0.95, 1.44], [0.0018, 1.5, 2.95], [0.00018, 3, 4.95], [0.000015, 5, 5.95], [0.000004, 6, 6.95], [0.000001, 7, 7.99]];
// v6 (peixes novos desde 11/12/2026): nascem mais fortes; Razoável (3+) segue raro (~4%) e o teto de 3,5 continua difícil.
export const NOTA_BANDS_V6 = [[0.4, 0.5, 1], [0.38, 1, 2], [0.18, 2, 2.95], [0.035, 3, 4.5], [0.005, 4.5, 7]];
export function rollNotaV6(u, v) { let a = 0; for (const [w, lo, hi] of NOTA_BANDS_V6) { a += w; if (u < a) return lo + (hi - lo) * v; } return NOTA_BANDS_V6[NOTA_BANDS_V6.length - 1][2]; }
// Peixes v4 (antes de 11/12/2026): a nota mantém a posição relativa (percentil) mas passa para a escala v6, mais forte.
// Só sobe: o peixe nunca perde nota com isso. Genes, pureza e qualidade não mudam.
export function notaV4toV6(g) {
  let acc = 0, u = 1;
  for (const [w, lo, hi] of NOTA_BANDS_V4) { if (g <= hi) { u = acc + w * Math.max(0, Math.min(1, (g - lo) / (hi - lo))); break; } acc += w; }
  const tot = NOTA_BANDS_V6.reduce((n, b) => n + b[0], 0);
  return Math.max(g, rollNotaV6(Math.min(u, 0.999999) * tot, (Math.min(u, 0.999999) * tot - NOTA_BANDS_V6.slice(0, bandIdx(Math.min(u, 0.999999) * tot)).reduce((n, b) => n + b[0], 0)) / NOTA_BANDS_V6[bandIdx(Math.min(u, 0.999999) * tot)][0]));
}
function bandIdx(u) { let a = 0; for (let i = 0; i < NOTA_BANDS_V6.length; i++) { a += NOTA_BANDS_V6[i][0]; if (u < a) return i; } return NOTA_BANDS_V6.length - 1; }
export function rollNotaV4(u, v) { let a = 0; for (const [w, lo, hi] of NOTA_BANDS_V4) { a += w; if (u < a) return lo + (hi - lo) * v; } return 7.99; }
export const QUALITY_BANDS = [[0.05, 0, 0.1], [0.05, 0.1, 0.2], [0.34, 0.2, 0.3], [0.2, 0.3, 0.4], [0.1, 0.4, 0.5], [0.1, 0.5, 0.6], [0.1, 0.6, 0.7], [0.05, 0.7, 0.8], [0.0067, 0.9, 1], [0.0033, 1, 1]];
export function rollQuality(u) {
  const tot = QUALITY_BANDS.reduce((n, b) => n + b[0], 0);
  let x = Math.max(0, Math.min(0.999999, u)) * tot;
  for (const [w, lo, hi] of QUALITY_BANDS) {
    if (x < w) return Math.round((lo + (hi - lo) * (x / w)) * 1000) / 1000;
    x -= w;
  }
  return 1;
}
export const STATS = ["Vida", "Mordida", "Escama", "Instinto", "Fôlego", "Nado"];
export const GENE_MAX = 31;

export const PHASES = [
  { name: "Alevino", mult: 1, level: 1, cost: "" },
  { name: "Juvenil", mult: 1.15, level: 60, cost: "15 escamas do elemento" },
  { name: "Adulto", mult: 1.35, level: 180, cost: "60 escamas + 3 Pérolas Abissais" },
  { name: "Ancestral", mult: 1.6, level: 350, cost: "200 escamas + 12 Pérolas + 1 Fragmento Ancestral" },
  { name: "Mega", mult: 1.9, level: 450, cost: "400 escamas + 25 Pérolas + 3 Fragmentos + 1 Cristal Mega" },
];
export const LEVEL_MAX = 500;
export const xpToNext = (L) => Math.round(40 * Math.pow(L, 2.4));
export function xpBetween(from, to) {
  let t = 0;
  for (let L = Math.max(1, from); L < Math.min(to, LEVEL_MAX); L++) t += xpToNext(L);
  return t;
}

// Zonas de caça: uma por ponto de pesca, no mesmo elemento. Chefe a cada 5 zonas.
export const BASE_KILLS = 900;
export const huntZones = areas.map((a, i) => {
  const rec = Math.round(1 + i * 10.2);
  return {
    id: i,
    name: a[0],
    element: areaElement(i),
    rec,
    boss: i % 5 === 4,
    xpKill: Math.round(12 * rec + 10),
    goldKill: Math.round(1 + rec * 0.2),
    drops: [
      { item: "Escama " + ELEMENTS[areaElement(i)].name, odds: 150 },
      ...(i >= 3 ? [{ item: "Pérola Abissal", odds: 2500 }] : []),
      ...(i % 5 === 4 && i >= 4 ? [{ item: "Fragmento Ancestral", odds: 40000 }] : []),
      { item: "Ovo de cardume", odds: 10000 },
    ],
  };
});
// Fossa dos Troféus: único lugar onde cai a Ficha de Chefe. XP e ouro fixos e baixos (de zona inicial);
// a chance de ficha cresce com o nível do pescador (×1 no nível 20 até ×4 no nível 1.500). Escolha: dropar ou upar.
export const TOKEN_ZONE_LEVEL = 20, TOKEN_ODDS = 800;
export const tokenMult = (playerLevel) => Math.min(4, 1 + Math.max(0, playerLevel - TOKEN_ZONE_LEVEL) / 490);
huntZones.push({
  id: huntZones.length,
  name: "Fossa dos Troféus",
  element: 3,
  rec: 15,
  boss: false,
  tokens: true,
  xpKill: 60,
  goldKill: 2,
  drops: [{ item: "Ficha de Chefe", odds: TOKEN_ODDS }],
});
// Rendimento estimado de um peixe numa zona (nível e elemento; sem bônus).
export function huntYield(level, element, zone) {
  const ratio = level / zone.rec,
    mult = element === null || element === undefined ? 1 : elementMult(element, zone.element);
  const kills = ratio < 0.7 ? 0 : Math.round(BASE_KILLS * Math.min(1.8, Math.pow(ratio, 0.8)) * mult);
  return { kills, xp: kills * zone.xpKill, gold: kills * zone.goldKill, danger: ratio < 0.7, ratio };
}
// Viveiros: XP passivo (só online) = 1/5 da caça na zona recomendada do nível, +25% no próprio elemento.
export function nurseryXpHour(level, sameElement) {
  const z = huntZones.reduce((b, z) => (!z.tokens && z.rec <= Math.max(1, level) ? z : b), huntZones[0]);
  return Math.round((BASE_KILLS * z.xpKill) / 5 * (sameElement ? 1.25 : 1));
}
// Nota 0–10: genes 50%, pureza 30%, qualidade 15%, especial 5%.
export function grade({ genes = [], purity = 0, quality = 0.5, special = false }) {
  const g = genes.length ? genes.reduce((a, b) => a + b, 0) / (genes.length * GENE_MAX) : 0;
  const p = [0, 0.35, 0.65, 0.85, 1][purity] ?? 0;
  return Math.round((g * 5 + p * 3 + Math.min(1, Math.max(0, quality)) * 1.5 + (special ? 0.5 : 0)) * 10) / 10;
}
export const MARKET_RULE = { grade: 3.5, purity: 2, level: 50, accountDays: 7 };
// Escada da nota (0–10): 10 faixas. Na captura a nota vai no máximo até Mítico (abaixo de 8);
// Lendário e Divino ficam visíveis, mas só se alcançam refinando o peixe (cada +1 de refino soma nota).
export const NOTA_TIERS = [
  { min: 0, id: "t0", name: "Extremamente fraco", color: "#a7b0b3" },
  { min: 1, id: "t1", name: "Fraco", color: "#e0525a" },
  { min: 2, id: "t2", name: "Mediano", color: "#f08a3c" },
  { min: 3, id: "t3", name: "Razoável", color: "#3fbf6a" },
  { min: 4, id: "t4", name: "Bom", color: "#7be3a2" },
  { min: 5, id: "t5", name: "Forte", color: "#2ff0b5" },
  { min: 6, id: "t6", name: "Poderoso", color: "#b9a6ff" },
  { min: 7, id: "t7", name: "Mítico", color: "#c77dff" },
  { min: 8, id: "t8", name: "Lendário", color: "#ff8ad8" },
  { min: 9, id: "t9", name: "Divino", color: "#ffd86b" },
];
export const DROP_CAP = 7.99, REFINE_NOTA = 2 / 60; // 60 refinos (6 status × 10) = +2,0 de nota
export const notaTier = (g) => NOTA_TIERS.reduce((t, x) => (g >= x.min ? x : t), NOTA_TIERS[0]);
// Nota final do exemplar: nascimento limitado a Mítico + refinos, até 10.
export const finalNota = (raw, rf = []) => Math.min(10, Math.round((Math.min(DROP_CAP, raw) + rf.reduce((a, b) => a + (b || 0), 0) * REFINE_NOTA) * 100) / 100);
