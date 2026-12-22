// Retenção: prêmio de entrada diária (ciclo de 7 dias) e metas semanais. Recompensas: ouro, pérolas e iscas — nunca diamantes.
import { metrics } from "./progress.js?v=2.0.0-13251ee6";
import { seasonAt } from "./seasons.js?v=2.0.0-13251ee6";

const DAY = 86400000;
export const dayIndex = (now) => Math.floor(now / DAY);
// Semana começa na segunda-feira UTC (1/1/1970 foi quinta: +3 dias alinha a segunda).
export const weekIndex = (now) => Math.floor((dayIndex(now) + 3) / 7);

export const LOGIN_REWARDS = [
  { gold: 500, gems: 2 },
  { gold: 800, gems: 3 },
  { gold: 1200, gems: 4, bait: 5 },
  { gold: 1800, gems: 6 },
  { gold: 2500, gems: 8, bait: 10 },
  { gold: 3500, gems: 10 },
  { gold: 8000, gems: 30, bait: 25 },
];

export function loginStatus(s, now) {
  const l = s.activities.login || { last: -1, streak: 0 };
  const today = dayIndex(now), claimed = l.last === today, keeps = l.last === today - 1;
  const streak = claimed ? l.streak : keeps ? l.streak : 0;
  return { claimed, streak, day: claimed ? (streak - 1) % 7 : streak % 7, broken: !claimed && !keeps && l.streak > 0 };
}
export function claimLogin(s, now) {
  const st = loginStatus(s, now);
  if (st.claimed) return null;
  const rw = LOGIN_REWARDS[st.day];
  s.coins += rw.gold;
  if (s.wallet) s.wallet.gems += rw.gems;
  if (rw.bait) s.baitStock = (s.baitStock || 0) + rw.bait;
  s.activities.login = { last: dayIndex(now), streak: st.streak + 1 };
  return { ...rw, day: st.day + 1, streak: st.streak + 1 };
}

// Metas semanais: progresso medido desde o início da semana (base gravada na 1ª vez que a semana é vista).
export const WEEKLY = [
  { metric: "caught", goal: 1500, text: "Capture 1.500 peixes", icon: "hook", gold: 6000, gems: 15 },
  { metric: "sold", goal: 800, text: "Venda 800 peixes", icon: "coin", gold: 5000, gems: 10 },
  { metric: "released", goal: 300, text: "Solte 300 peixes", icon: "wave", gold: 4000, gems: 10 },
  { metric: "species", goal: 10, text: "Descubra 10 espécies novas", icon: "book", gold: 8000, gems: 25 },
  { metric: "topGrade", goal: 60, text: "Pegue 60 peixes nota A ou S", icon: "medal", gold: 7000, gems: 20 },
  { metric: "gold", goal: 100000, text: "Ganhe 100.000 de ouro", icon: "chest", gold: 5000, gems: 15 },
];
export const WEEKLY_CHEST = { gold: 40000, gems: 120, bait: 50 };

export function syncWeekly(s, now) {
  const w = weekIndex(now), cur = s.activities.weekly;
  if (cur && cur.week === w) return cur;
  if (cur && cur.week > w) return cur; // relógio antigo não reinicia
  s.activities.weekly = { week: w, base: WEEKLY.map((g) => metrics[g.metric](s)), claimed: WEEKLY.map(() => false), chest: false };
  return s.activities.weekly;
}
export function weeklyView(s, now) {
  const w = syncWeekly(s, now);
  return WEEKLY.map((g, i) => {
    const progress = Math.max(0, metrics[g.metric](s) - w.base[i]);
    return { ...g, progress: Math.min(progress, g.goal), done: progress >= g.goal, claimed: w.claimed[i] };
  });
}
export function claimWeekly(s, i, now) {
  const v = weeklyView(s, now)[i], w = s.activities.weekly;
  if (!v || !v.done || v.claimed) return null;
  w.claimed[i] = true;
  s.coins += v.gold;
  if (s.wallet) s.wallet.gems += v.gems;
  return { gold: v.gold, gems: v.gems };
}
export function claimChest(s, now) {
  const w = syncWeekly(s, now);
  if (w.chest || !w.claimed.every(Boolean)) return null;
  w.chest = true;
  s.coins += WEEKLY_CHEST.gold;
  if (s.wallet) s.wallet.gems += WEEKLY_CHEST.gems;
  s.baitStock = (s.baitStock || 0) + WEEKLY_CHEST.bait;
  return { ...WEEKLY_CHEST };
}

// Trilha gratuita da temporada (Temporada 1 = Piracema): 30 níveis, 150 capturas por nível, só durante a temporada.
export const TRACK_LEVELS = 30, TRACK_STEP = 150;
export const TITLES = { 10: "Guardião da Piracema", 20: "Mestre da Cheia", 30: "Lenda da Piracema" };
export const trackReward = (n) => (n % 10 === 0 ? { gold: 20000 * (n / 10), gems: 60 * (n / 10), bait: 30, title: TITLES[n] } : n % 3 === 0 ? { gold: 0, gems: 12 + n, bait: 0 } : n % 3 === 1 ? { gold: 1500 + n * 250, gems: 0, bait: 0 } : { gold: 0, gems: 0, bait: 8 + Math.floor(n / 2) });
export function trackView(s, now) {
  const season = seasonAt(now);
  if (!season) return null;
  let t = s.activities.track;
  const key = season.id + ":" + new Date(now).getUTCFullYear();
  if (!t || t.key !== key) t = s.activities.track = { key, base: s.caught, claimed: 0, titles: t?.titles || [] };
  const pts = Math.max(0, s.caught - t.base), lv = Math.min(TRACK_LEVELS, Math.floor(pts / TRACK_STEP));
  return { season, pts, lv, claimed: t.claimed, next: t.claimed < lv ? t.claimed + 1 : 0, into: pts % TRACK_STEP, titles: t.titles };
}
export function claimTrack(s, now) {
  const v = trackView(s, now);
  if (!v || !v.next) return null;
  const rw = trackReward(v.next), t = s.activities.track;
  t.claimed = v.next;
  s.coins += rw.gold;
  if (s.wallet) s.wallet.gems += rw.gems;
  s.baitStock = (s.baitStock || 0) + rw.bait;
  if (rw.title && !t.titles.includes(rw.title)) t.titles.push(rw.title);
  return { level: v.next, ...rw };
}

export function validateRetention(login, weekly, track) {
  const int = (v, max = 1e12) => Number.isSafeInteger(v) && v >= 0 && v <= max;
  const out = {};
  if (login && typeof login === "object" && Number.isInteger(login.last) && login.last >= -1 && login.last < 1e6 && int(login.streak, 1e6)) out.login = { last: login.last, streak: login.streak };
  if (weekly && typeof weekly === "object" && int(weekly.week, 1e6) && Array.isArray(weekly.base) && weekly.base.length === WEEKLY.length && weekly.base.every((n) => int(n)) && Array.isArray(weekly.claimed) && weekly.claimed.length === WEEKLY.length && weekly.claimed.every((b) => typeof b === "boolean"))
    out.weekly = { week: weekly.week, base: [...weekly.base], claimed: [...weekly.claimed], chest: weekly.chest === true };
  if (track && typeof track === "object" && typeof track.key === "string" && track.key.length <= 40 && int(track.base) && int(track.claimed, TRACK_LEVELS) && Array.isArray(track.titles) && track.titles.every((x) => Object.values(TITLES).includes(x)))
    out.track = { key: track.key, base: track.base, claimed: track.claimed, titles: [...new Set(track.titles)] };
  return out;
}
