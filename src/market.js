// Balcão de venda: converte peixes da mochila em ouro (moeda interna) e troca miúdos por fragmentos.
import { fish } from "./data.js?v=2.0.0-14b7aeb7";
import { gradeOf, grades } from "./quality.js?v=2.0.0-14b7aeb7";
const ORDER = grades.map((g) => g.id).reverse(); // D, C, B, A, S
export const gradeRank = (c) => ORDER.indexOf(gradeOf(c.id, c.weight).id);

// Vende peixes não protegidos que atendem ao filtro. Devolve { count, gold }.
export function sellWhere(s, pred) {
  const sold = s.bag.filter((c) => !c.protected && pred(c)),
    gold = sold.reduce((n, c) => n + c.value, 0);
  if (!sold.length) return { count: 0, gold: 0 };
  const ids = new Set(sold.map((c) => c.uid));
  s.bag = s.bag.filter((c) => !ids.has(c.uid));
  s.sold += sold.length;
  s.coins += gold;
  if (s.stats) s.stats.goldEarned += gold;
  return { count: sold.length, gold };
}
export const sellSpecies = (s, id) => sellWhere(s, (c) => c.id === id);
export const sellUpToGrade = (s, gradeId) => sellWhere(s, (c) => gradeRank(c) <= ORDER.indexOf(gradeId));

// Troca: 10 peixes nota D não protegidos → 1 fragmento do rio.
export const TRADE_COST = 10;
export function tradeForFragment(s) {
  const pool = s.bag.filter((c) => !c.protected && gradeRank(c) === 0);
  if (pool.length < TRADE_COST) return false;
  const ids = new Set(pool.slice(0, TRADE_COST).map((c) => c.uid));
  s.bag = s.bag.filter((c) => !ids.has(c.uid));
  s.supplies.fragments = (s.supplies.fragments || 0) + 1;
  return true;
}

export function bagSummary(s) {
  const groups = new Map();
  for (const c of s.bag) {
    const g = groups.get(c.id) || { id: c.id, count: 0, gold: 0, locked: 0, best: -1 };
    g.count++;
    if (c.protected) g.locked++;
    else g.gold += c.value;
    g.best = Math.max(g.best, gradeRank(c));
    groups.set(c.id, g);
  }
  return [...groups.values()].sort((a, b) => b.gold - a.gold || fish[a.id].name.localeCompare(fish[b.id].name));
}
export const gradeLetter = (rank) => ORDER[rank];

// Loja de gemas (moeda rara ganha jogando). Premium: vitrine apenas, sem cobrança.
export const gemShop = [
  { id: "fragments", gems: 8, label: "3 fragmentos", icon: "fragment" },
  { id: "racao", gems: 3, label: "Ração ×10", icon: "racao" },
  { id: "parts", gems: 6, label: "2 peças", icon: "parts" },
  { id: "kit", gems: 10, label: "Kit de expedição", icon: "kit" },
];
export function buyWithGems(s, id) {
  const item = gemShop.find((x) => x.id === id);
  if (!item || !s.wallet || s.wallet.gems < item.gems) return false;
  s.wallet.gems -= item.gems;
  if (id === "fragments") s.supplies.fragments = (s.supplies.fragments || 0) + 3;
  if (id === "racao") s.supplies.racao += 10;
  if (id === "parts") s.supplies.parts += 2;
  if (id === "kit") s.supplies.kit += 1;
  return true;
}
// Gema azul (Pix): pacotes e o que ela comprará na versão online. Nada é cobrado aqui.
export const bluePacks = [
  { gems: 100, price: "R$ 4,90" },
  { gems: 550, price: "R$ 24,90" },
  { gems: 1200, price: "R$ 49,90" },
];
export const blueUses = ["+50% XP por 1 hora", "Pacote de XP instantâneo", "Ingresso do Santuário", "Espaço extra na mochila"];
