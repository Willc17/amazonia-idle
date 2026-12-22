// Mercado do servidor (modo online): preços que reagem às vendas de TODOS os jogadores e ofertas diárias.
// Funções puras: o servidor guarda o estado global (vendas recentes) e passa um "contexto" para os comandos.
// Moeda: só ouro do jogo. Nada aqui envolve dinheiro real.
import { fish } from "./data.js?v=2.0.0-13251ee6";

const DAY = 86400000;
export const dayOf = (now) => Math.floor(now / DAY);
// Gerador determinístico por dia (todos os jogadores veem as mesmas espécies em alta e ofertas).
function seeded(seed) {
  let x = (seed * 2654435761) >>> 0 || 1;
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export const HOT_COUNT = 6, HOT_BONUS = 0.5;
export function hotSpecies(day) {
  const rnd = seeded(day + 7), ids = new Set();
  while (ids.size < HOT_COUNT) ids.add(Math.floor(rnd() * fish.length));
  return [...ids];
}
// Oferta e demanda: cada venda global de uma espécie nas últimas 24h derruba o preço; piso 50%, teto 150% (com alta).
export const SATURATION = 200;
export function priceMult(id, ctx) {
  const sold = ctx?.sold?.[id] || 0,
    demand = Math.max(0.5, 1 - (sold / SATURATION) * 0.5),
    hot = ctx?.hot?.includes(id) ? 1 + HOT_BONUS : 1;
  return Math.min(1.5, Math.round(demand * hot * 100) / 100);
}
export const marketPrice = (c, ctx) => Math.max(1, Math.round(c.value * priceMult(c.id, ctx)));

// Ofertas diárias: pacotes com desconto e limite por jogador por dia.
const offerPool = [
  { id: "ceva20", label: "Ceva ×20", give: { baitStock: 20 }, price: 30, limit: 3 },
  { id: "racao10", label: "Ração ×10", give: { supplies: { racao: 10 } }, price: 45, limit: 2 },
  { id: "live10", label: "Isca viva ×10", give: { supplies: { live: 10 } }, price: 18, limit: 3 },
  { id: "fruit10", label: "Frutos ×10", give: { supplies: { fruit: 10 } }, price: 12, limit: 3 },
  { id: "wood10", label: "Madeira ×10", give: { materials: { madeira: 10 } }, price: 45, limit: 2 },
  { id: "metal10", label: "Metal ×10", give: { materials: { metal: 10 } }, price: 45, limit: 2 },
  { id: "fiber10", label: "Fibra ×10", give: { materials: { fibra: 10 } }, price: 45, limit: 2 },
  { id: "frag1", label: "Fragmento do rio", give: { supplies: { fragments: 1 } }, price: 400, limit: 1 },
];
export function dailyOffers(day) {
  const rnd = seeded(day + 101), pool = [...offerPool], out = [];
  while (out.length < 4) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}
export function marketContext(day, sold) {
  return { day, hot: hotSpecies(day), offers: dailyOffers(day), sold: sold || {} };
}

// Aplicadas pelos comandos (ver commands.js). Tudo é conferido antes de debitar.
export function marketSell(s, uid, ctx) {
  const i = s.bag.findIndex((c) => c.uid === uid);
  if (i < 0) return { ok: false, msg: "Exemplar não encontrado." };
  const c = s.bag[i];
  if (c.protected) return { ok: false, msg: "Este peixe está protegido. Desproteja para vender." };
  const price = marketPrice(c, ctx);
  s.bag.splice(i, 1);
  s.coins += price;
  if (s.stats) s.stats.goldEarned += price;
  s.sold++;
  return { ok: true, msg: `Vendido no mercado: +${price} ouro`, sold: c.id, price };
}
export function marketBuy(s, offerId, ctx) {
  const o = ctx?.offers?.find((x) => x.id === offerId);
  if (!o) return { ok: false, msg: "Oferta indisponível hoje." };
  const m = ctx.bought; // contador diário por jogador, guardado pelo servidor fora do save
  if (!m) return { ok: false, msg: "Mercado indisponível." };
  if ((m[o.id] || 0) >= o.limit) return { ok: false, msg: "Limite diário desta oferta atingido." };
  if (s.coins < o.price) return { ok: false, msg: "Ouro insuficiente." };
  s.coins -= o.price;
  for (const [k, v] of Object.entries(o.give)) {
    if (typeof v === "number") s[k] = (s[k] || 0) + v;
    else for (const [kk, n] of Object.entries(v)) s[k][kk] = (s[k][kk] || 0) + n;
  }
  m[o.id] = (m[o.id] || 0) + 1;
  return { ok: true, msg: o.label + " comprado." };
}
