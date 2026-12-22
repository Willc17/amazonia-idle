// Cruzamento: dois companheiros da mesma espécie geram um filhote da mesma espécie.
// O filhote nasce "de cruzamento", com 3× mais chance de sair brilhante (mesma regra da isca reluzente).
import { fish } from "./data.js?v=2.0.0-13251ee6";
export const BREED_COST = 5000, BREED_DAY = 3;
const day = (now) => Math.floor(now / 864e5);
export const breedView = (s, now = Date.now()) => { const b = s.breed || {}; return { left: b.day === day(now) ? Math.max(0, BREED_DAY - (b.n || 0)) : BREED_DAY, book: b.book || [] }; };
export function breedPairs(s) {
  const by = {};
  for (const c of s.aqua?.list || []) (by[c.id] ||= []).push(c);
  return Object.values(by).filter((l) => l.length >= 2).map((l) => ({ id: l[0].id, name: fish[l[0].id]?.name || "Peixe", a: l[0].uid, b: l[1].uid }));
}
export function breed(s, id, now = Date.now(), rng = Math.random) {
  const a = s.aqua, [u1, u2] = String(id).split("~");
  if (!a) return { ok: false, msg: "Você ainda não tem companheiros." };
  const p = a.list.find((c) => c.uid === u1), q = a.list.find((c) => c.uid === u2);
  if (!p || !q || u1 === u2) return { ok: false, msg: "Escolha dois companheiros." };
  if (p.id !== q.id) return { ok: false, msg: "Só cruza a mesma espécie." };
  const v = breedView(s, now);
  if (!v.left) return { ok: false, msg: "Os viveiros descansam: volte amanhã." };
  if (s.coins < BREED_COST) return { ok: false, msg: `Precisa de ${BREED_COST.toLocaleString("pt-BR")} de ouro.` };
  if (a.list.length >= a.cap) return { ok: false, msg: "Aquário cheio." };
  s.coins -= BREED_COST;
  const w = Math.min(fish[p.id].max, ((p.w + q.w) / 2) * (0.9 + rng() * 0.25));
  const uid = "x" + now.toString(36) + Math.floor(rng() * 1e9).toString(36);
  a.list.push({ uid, id: p.id, w: +w.toFixed(2), b: "isca-reluzente", lv: 1, xp: 0, ph: 0, rf: [0, 0, 0, 0, 0, 0], hp: 1, src: "cruzamento", at: now, v: 6, area: p.area ?? fish[p.id].area });
  const b = s.breed && s.breed.day === day(now) ? s.breed : { day: day(now), n: 0, book: s.breed?.book || [] };
  s.breed = { day: day(now), n: b.n + 1, book: b.book.includes(p.id) ? b.book : [...b.book, p.id] };
  return { ok: true, msg: `🥚 Nasceu um filhote de ${fish[p.id].name}! Veja na aba Equipe.` };
}
export function validateBreed(o) {
  if (!o || typeof o !== "object") return undefined;
  if (!Number.isSafeInteger(o.day) || !Number.isSafeInteger(o.n) || o.n < 0 || o.n > BREED_DAY || !Array.isArray(o.book) || o.book.some((i) => !Number.isInteger(i) || !fish[i]) || new Set(o.book).size !== o.book.length) throw Error("Save inválido: cruzamento");
  return { day: o.day, n: o.n, book: [...o.book] };
}
