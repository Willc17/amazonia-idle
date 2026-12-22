// Visitante do porto: a cada 4 horas atraca alguém da vila pedindo um peixe de um rio já aberto.
// Combinou, o peixe pedido é separado sozinho (nem o automático vende). Entregou, ganha prêmio e um coração.
import { fish, fishAt, areas } from "./data.js?v=2.0.0-f6fa7732";
export const VISIT_MS = 4 * 3600000, VISIT_HEARTS = 5;
export const GUESTS = [
  { face: "socorro", name: "Dona Socorro", job: "peixeira" },
  { face: "tome", name: "Professor Tomé", job: "biólogo" },
  { face: "raimundo", name: "Seu Raimundo", job: "canoeiro" },
  { face: "iracema", name: "Dona Iracema", job: "rezadeira" },
];
const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 1, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); return (h ^ (h >>> 13)) >>> 0; };
const lvl = (s) => 1 + Math.floor(Math.sqrt((s.xp || 0) / 35));
// Peixe comum de um rio que o jogador já abriu: sempre dá para pescar dentro do prazo.
function pickWanted(s, win) {
  const area = (s.unlocked || [0]).reduce((best, a) => (mix(win, a) < mix(win, best) ? a : best), s.unlocked?.[0] ?? 0);
  const all = fishAt(area), pool = all.filter((f) => f.rarity <= 2), list = pool.length ? pool : all;
  return list[mix(win + 7, area) % list.length].id;
}
export function visitorView(s, now = Date.now()) {
  const win = Math.floor(now / VISIT_MS), v = s.visitor, mine = v?.win === win, id = mine ? v.id : pickWanted(s, win);
  const n = v?.n || 0, bonus = (n + 1) % VISIT_HEARTS === 0;
  const give = s.bag.filter((x) => x.id === id && (!x.protected || x.tag === "visita")).sort((a, b) => a.value - b.value)[0] || null;
  return {
    guest: GUESTS[win % GUESTS.length], id, area: fish[id].area, place: areas[fish[id].area]?.[0] || "", ends: (win + 1) * VISIT_MS,
    status: mine ? (v.done ? "done" : "on") : "new", give, hearts: n % VISIT_HEARTS, n,
    gold: 200 + 15 * Math.min(300, lvl(s)), gems: bonus ? 12 : 2, bait: bonus ? 5 : 0, bonus,
  };
}
export function acceptVisitor(s, now = Date.now()) {
  const v = visitorView(s, now);
  if (v.status !== "new") return null;
  s.visitor = { win: Math.floor(now / VISIT_MS), id: v.id, done: false, n: v.n };
  return v;
}
export function deliverVisitor(s, now = Date.now()) {
  const v = visitorView(s, now);
  if (v.status === "done" || !v.give) return null;
  s.bag.splice(s.bag.indexOf(v.give), 1);
  s.coins += v.gold;
  if (s.stats) s.stats.goldEarned += v.gold;
  if (s.wallet) s.wallet.gems += v.gems;
  s.baitStock = (s.baitStock || 0) + v.bait;
  s.visitor = { win: Math.floor(now / VISIT_MS), id: v.id, done: true, n: v.n + 1 };
  return v;
}
// Só guarda se combinou, ainda está no prazo e não há outro separado.
export const visitorWants = (s, c, now) =>
  !!s.visitor && !s.visitor.done && s.visitor.id === c.id && s.visitor.win === Math.floor(now / VISIT_MS) && !s.bag.some((x) => x.id === c.id && (!x.protected || x.tag === "visita"));
export function validateVisitor(o) {
  if (!o || typeof o !== "object" || !Number.isSafeInteger(o.win) || o.win < 0 || !Number.isInteger(o.id) || !fish[o.id] || typeof o.done !== "boolean" || !Number.isSafeInteger(o.n) || o.n < 0) throw Error("Save inválido: visitante");
  return { win: o.win, id: o.id, done: o.done, n: o.n };
}
