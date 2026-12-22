// Chefões lendários: um por região, baseado na espécie de maior porte da região.
// Modo "Lendário" no plano: cada tentativa causa dano; a vida persiste; derrotar sobe o nível do chefão.
import { fish, areas, regions, regionOf, gearGate } from "./data.js?v=2.0.0-03a89e73";
import { rodChance } from "./relics.js?v=2.0.0-03a89e73";

const gearPower = (s) => ["rod", "reel", "line", "hook", "bait"].reduce((n, k) => n + gearGate(s.gear[k]), 0) / 5;
export const bossSpecies = regions.map((_, r) => {
  const pool = fish.filter((f) => regionOf(f.area) === r);
  return pool.reduce((a, b) => (b.max * (b.rarity + 1) > a.max * (a.rarity + 1) ? b : a), pool[0]);
});
export const bossMaxHp = (r, tier) => Math.round(4000 * Math.pow(r + 1, 1.5) * Math.pow(1.6, tier));
export const BOSS_IN_FISHING = false;
export const BOSS_OPEN = 3; // pontos abertos na região para liberar o chefão
export function bossState(s, r) {
  const b = (s.activities.bosses ??= {});
  return (b[r] ??= { hp: bossMaxHp(r, 0), tier: 0 });
}
export const bossUnlocked = (s, r) => s.unlocked.filter((a) => regionOf(a) === r).length >= BOSS_OPEN;
export function bossDamage(s) {
  const tech = { float: 1, surface: 1.25, bottom: 1.35, survey: 0.9 }[s.plan.technique] || 1;
  return Math.round((12 + gearPower(s) * 9) * tech * (1 + rodChance(s) * 5) * (1 + (s.boat || 0) * 0.05));
}
// Chamado a cada tentativa no modo "boss". Devolve { dmg, defeated, reward } ou null.
export function hitBoss(s, caught) {
  // Desde 09/12/2026 o chefão é um duelo da equipe (aquarium.duelLegend); a pesca não causa mais dano.
  if (BOSS_IN_FISHING === false) return null;
  if (!s.plan.enabled || s.plan.mode !== "boss") return null;
  const r = regionOf(s.area);
  if (!bossUnlocked(s, r)) return null;
  const st = bossState(s, r),
    dmg = Math.round(bossDamage(s) * (caught ? 1 : 0.4));
  st.hp = Math.max(0, st.hp - dmg);
  if (st.hp > 0) return { dmg, defeated: false };
  const reward = { gems: 15 + r * 5 + st.tier * 5, coins: 2000 * (r + 1) * (st.tier + 1) };
  s.wallet.gems += reward.gems;
  s.coins += reward.coins;
  (s.activities.legends ??= []).push({ region: r, tier: st.tier, id: bossSpecies[r].id });
  st.tier++;
  st.hp = bossMaxHp(r, st.tier);
  return { dmg, defeated: true, reward };
}
export function validateBosses(b, legends) {
  const out = {};
  for (const [k, v] of Object.entries(b ?? {})) {
    const r = +k;
    if (!Number.isInteger(r) || r < 0 || r >= regions.length || !v || !Number.isInteger(v.tier) || v.tier < 0 || v.tier > 999 || !Number.isInteger(v.hp) || v.hp < 0 || v.hp > bossMaxHp(r, v.tier))
      throw new Error("Save inválido: chefão");
    out[r] = { hp: v.hp, tier: v.tier, ...(Number.isSafeInteger(v.cd) && v.cd > 0 ? { cd: v.cd } : {}) };
  }
  const L = (legends ?? []).map((l) => {
    if (!l || !Number.isInteger(l.region) || !Number.isInteger(l.tier) || !fish[l.id]) throw new Error("Save inválido: lendário");
    return { region: l.region, tier: l.tier, id: l.id };
  });
  return { bosses: out, legends: L.slice(-200) };
}
