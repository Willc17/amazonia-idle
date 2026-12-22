// Recursos sociais/recorrentes guardados no save: passe diário, vitrine do perfil, preferências de som.
// Puro e compartilhado (cliente e servidor). Recompensas nunca são diamantes.
import { aqua, ITEM_NAMES } from "./aquarium.js?v=2.0.0-03a89e73";
import { fish } from "./data.js?v=2.0.0-03a89e73";

export const PASS_DAYS = 30;
const utcDay = (now) => new Date(now).toISOString().slice(0, 10);
const dayNum = (d) => Math.floor(Date.parse(d + "T00:00:00Z") / 86400000);

// r: { coins, gems, mat, items:{id:n}, scales } — grátis e premium (VIP) por dia.
const R = (coins = 0, extra = {}) => ({ coins, ...extra });
export const PASS_REWARDS = Array.from({ length: PASS_DAYS }, (_, i) => {
  const d = i + 1, big = d % 7 === 0, last = d === PASS_DAYS;
  const free = last
    ? R(250000, { gems: 30, items: { "anzol-abissal": 30, "isca-reluzente": 2 } })
    : big
      ? R(20000 * (d / 7), { gems: 5 * (d / 7), items: { "pocao-forte": 10 } })
      : [R(2000 * d), R(0, { items: { "anzol-ferro": 30 } }), R(0, { mat: 15 + d }), R(0, { items: { pocao: 20 } }), R(0, { gems: 2 }), R(0, { items: { "anzol-aco": 10 } })][i % 6];
  const premium = last
    ? R(1000000, { gems: 80, items: { "anzol-abissal": 100, "isca-reluzente": 5, "isca-pura": 5 }, scales: 100 })
    : big
      ? R(80000 * (d / 7), { gems: 15 * (d / 7), items: { "isca-genetica": 3, reanimar: 3 }, scales: 20 })
      : [R(6000 * d), R(0, { items: { "anzol-titanio": 15 } }), R(0, { mat: 40 + 2 * d }), R(0, { items: { "pocao-forte": 10 } }), R(0, { gems: 6 }), R(0, { scales: 10 })][i % 6];
  return { day: d, free, premium, big: big || last };
});
export const freshPass = () => ({ last: "", streak: 0, count: 0 });
export function passStatus(s, now) {
  const p = s.pass || freshPass(), today = utcDay(now);
  const claimedToday = p.last === today;
  const broken = p.last && dayNum(today) - dayNum(p.last) > 1;
  const idx = claimedToday ? (p.count - 1) % PASS_DAYS : p.count % PASS_DAYS;
  return { ...p, today, claimedToday, streak: broken ? 0 : p.streak, next: idx + 1, cycle: Math.floor((claimedToday ? p.count - 1 : p.count) / PASS_DAYS) + 1 };
}
export function describeReward(r) {
  const parts = [];
  if (r.coins) parts.push(r.coins.toLocaleString("pt-BR") + " ouro");
  if (r.gems) parts.push(r.gems + " pérolas");
  if (r.mat) parts.push(r.mat + " de cada material");
  if (r.scales) parts.push(r.scales + " escamas");
  for (const [k, n] of Object.entries(r.items || {})) parts.push(n + "× " + (ITEM_NAMES[k] || k));
  return parts.join(" · ");
}
function grant(s, r) {
  s.coins += r.coins || 0;
  if (r.gems) s.wallet.gems += r.gems;
  if (r.mat) for (const k of ["madeira", "metal", "fibra"]) s.materials[k] += r.mat;
  if (r.items || r.scales) {
    const a = aqua(s);
    for (const [k, n] of Object.entries(r.items || {})) a.items[k] = (a.items[k] || 0) + n;
    if (r.scales) for (let i = 0; i < 6; i++) a.scales[i] += Math.ceil(r.scales / 6);
  }
}
// Resgata o dia atual do passe. premium = VIP ativo (informado pelo servidor).
export function claimPass(s, now, premium = false) {
  const st = passStatus(s, now);
  if (st.claimedToday) return { ok: false, msg: "Você já resgatou hoje. Volte amanhã!" };
  const reward = PASS_REWARDS[st.next - 1];
  grant(s, reward.free);
  if (premium) grant(s, reward.premium);
  s.pass = { last: st.today, streak: st.streak + 1, count: (s.pass?.count || 0) + 1 };
  return { ok: true, msg: `Dia ${st.next} resgatado: ${describeReward(reward.free)}${premium ? " + premium: " + describeReward(reward.premium) : ""}` };
}

// Vitrine do perfil: até 6 companheiros e um texto curto.
export function setShowcase(s, uids, bio) {
  const list = s.aqua?.list || [];
  if (!Array.isArray(uids) || uids.length > 6 || uids.some((u) => !list.some((c) => c.uid === u))) return "Escolha até 6 peixes do aquário.";
  s.profile = { show: [...new Set(uids.map(String))], bio: String(bio ?? s.profile?.bio ?? "").replace(/[<>]/g, "").slice(0, 140) };
  return "";
}

export function validateFeatures(o, s) {
  const fail = (f) => {
    throw Error("Save inválido: " + f);
  };
  if (o.pass !== undefined) {
    const p = o.pass;
    if (!p || typeof p !== "object" || typeof p.last !== "string" || !(p.last === "" || /^\d{4}-\d{2}-\d{2}$/.test(p.last)) || !Number.isSafeInteger(p.streak) || p.streak < 0 || !Number.isSafeInteger(p.count) || p.count < 0 || p.count > 100000) fail("passe");
    s.pass = { last: p.last, streak: p.streak, count: p.count };
  }
  if (o.profile !== undefined) {
    const p = o.profile;
    if (!p || !Array.isArray(p.show) || p.show.length > 6 || p.show.some((u) => typeof u !== "string") || typeof p.bio !== "string" || p.bio.length > 140) fail("perfil");
    const have = new Set((s.aqua?.list || []).map((c) => c.uid));
    s.profile = { show: p.show.filter((u) => have.has(u)), bio: p.bio };
  }
  if (o.prefs !== undefined) {
    const p = o.prefs;
    if (!p || typeof p !== "object") fail("preferências");
    s.prefs = {};
    for (const k of ["sndCatch", "sndSpecial", "sndBoss", "sndSell", "sndMsg", "lowFx", "hideOthers"]) if (typeof p[k] === "boolean") s.prefs[k] = p[k];
  }
}
export const fishName = (id) => fish[id]?.name || "?";
