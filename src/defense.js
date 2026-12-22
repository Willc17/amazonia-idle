// Defesa do rio: o time de companheiros segura ondas de garimpo, queimada e rede ilegal.
// 3 tentativas por dia; quanto mais ondas, mais prêmio. Melhor marca vai para o ranking.
import { teamPower } from "./aquarium.js?v=2.0.0-14b7aeb7";
export const DEF_TRIES = 3, DEF_MAX = 60;
export const THREATS = [["⛏️", "Garimpo"], ["🔥", "Queimada"], ["🕸️", "Rede ilegal"], ["🛢️", "Óleo"]];
export const waveStrength = (k) => Math.round(60 * Math.pow(1.22, k - 1));
const day = (now) => Math.floor(now / 864e5);
export function defenseView(s, now = Date.now()) {
  const d = s.defense || { best: 0, day: -1, tries: 0 };
  return { best: d.best || 0, left: d.day === day(now) ? Math.max(0, DEF_TRIES - d.tries) : DEF_TRIES, power: s.aqua ? Math.round(teamPower(s)) : 0 };
}
export function runDefense(s, now = Date.now(), rng = Math.random) {
  const v = defenseView(s, now);
  if (!s.aqua || v.power <= 0) return { ok: false, msg: "Monte um time de companheiros (aba Equipe) para defender o rio." };
  if (v.left <= 0) return { ok: false, msg: "Sem tentativas hoje. Volte amanhã!" };
  let k = 0;
  while (k < DEF_MAX && v.power * (0.85 + rng() * 0.3) >= waveStrength(k + 1)) k++;
  const gold = k * (k + 1) * 100, gems = Math.floor(k / 5) * 3;
  s.coins += gold;
  if (s.wallet) s.wallet.gems += gems;
  const d = s.defense && s.defense.day === day(now) ? s.defense : { best: s.defense?.best || 0, day: day(now), tries: 0 };
  s.defense = { best: Math.max(d.best || 0, k), day: day(now), tries: d.tries + 1 };
  const th = THREATS[k % THREATS.length];
  return { ok: true, msg: k ? `Seu time segurou ${k} ondas! Parou no ${th[0]} ${th[1]}. +${gold.toLocaleString("pt-BR")} ouro${gems ? ` +${gems} pérolas` : ""}.` : "O time não segurou a primeira onda. Fortaleça a equipe e tente de novo." };
}
export function validateDefense(o) {
  if (!o || typeof o !== "object") return undefined;
  const ok = (v, m) => Number.isSafeInteger(v) && v >= 0 && v <= m;
  if (!ok(o.best, DEF_MAX) || !Number.isSafeInteger(o.day) || !ok(o.tries, DEF_TRIES)) throw Error("Save inválido: defesa");
  return { best: o.best, day: o.day, tries: o.tries };
}
