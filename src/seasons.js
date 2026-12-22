// Eventos sazonais pelo calendário (mês UTC) e mascotes. Efeitos aplicados em catchFish.
import { FISH_MAX } from "./data.js?v=2.0.0-f6fa7732";
export const seasons = [
  { id: "carnaval", name: "Carnaval das Águas", months: [1], text: "+25% de ouro nas vendas", gold: 1.25, xp: 1, size: 1 },
  { id: "parintins", name: "Festival de Parintins", months: [5], text: "+30% de XP e peixes dourados mais frequentes", gold: 1, xp: 1.3, size: 1, golden: 2 },
  { id: "junina", name: "Festa Junina do Porto", months: [6], text: "+15% XP e +15% ouro", gold: 1.15, xp: 1.15, size: 1 },
  { id: "piracema", name: "Piracema", months: [10, 11], text: "Peixes 20% maiores", gold: 1, xp: 1, size: 1.2 },
];
export const GOLDEN_CHANCE = 0.006; // 0,6% por captura (×2 no Parintins)
// Guarda a resposta do dia: é consultado em toda captura e em toda tela.
let seasonDay = NaN, seasonNow = null;
export const seasonAt = (now = Date.now()) => {
  const day = Math.floor(now / 864e5);
  if (day !== seasonDay) { seasonDay = day; const m = new Date(now).getUTCMonth(); seasonNow = seasons.find((s) => s.months.includes(m)) || null; }
  return seasonNow;
};

export const pets = [
  { id: "boto", name: "Boto-cor-de-rosa", text: "+4% XP por nível", cost: 20, xp: 0.04, chance: 0, gold: 0 },
  { id: "ariranha", name: "Ariranha", text: "+0,8 ponto de captura por nível", cost: 20, xp: 0, chance: 0.008, gold: 0 },
  { id: "tucano", name: "Tucano", text: "+4% ouro por nível", cost: 20, xp: 0, chance: 0, gold: 0.04 },
];
export const PET_MAX = 10;
export const petLevelCost = (lv) => 10 + lv * 8;
export function petBonus(s) {
  const p = s.activities?.pet,
    def = p && pets.find((x) => x.id === p.id);
  if (!def) return { xp: 1, chance: 0, gold: 1 };
  return { xp: 1 + def.xp * p.level, chance: def.chance * p.level, gold: 1 + def.gold * p.level };
}
export function adoptPet(s, id) {
  const def = pets.find((x) => x.id === id);
  if (!def || (s.wallet?.gems || 0) < def.cost) return false;
  s.wallet.gems -= def.cost;
  s.activities.pet = { id, level: 1 };
  return true;
}
export function levelPet(s) {
  const p = s.activities.pet;
  if (!p || p.level >= PET_MAX) return false;
  const c = petLevelCost(p.level);
  if ((s.wallet?.gems || 0) < c) return false;
  s.wallet.gems -= c;
  p.level++;
  return true;
}
export function validateSeasonal(pet, golden) {
  let p = null;
  if (pet) {
    if (!pets.some((x) => x.id === pet.id) || !Number.isInteger(pet.level) || pet.level < 1 || pet.level > PET_MAX) throw new Error("Save inválido: mascote");
    p = { id: pet.id, level: pet.level };
  }
  const g = golden ?? [];
  if (!Array.isArray(g) || g.some((id) => !Number.isInteger(id) || id < 0 || id > FISH_MAX) || new Set(g).size !== g.length) throw new Error("Save inválido: dourados");
  return { pet: p, golden: [...g] };
}
