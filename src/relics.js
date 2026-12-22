// Fragmentos, caixa de varas e Santuário das Águas. Tudo com moeda/recursos do jogo, local e individual.
import { fish } from "./data.js?v=2.0.0-03a89e73";

// Chance de um fragmento acompanhar uma captura (não substitui o peixe, para não quebrar encomendas/expedições).
export const FRAGMENT_CHANCE = 0.06;
export const BOX_COST = 10;
// Bônus em pontos percentuais de chance de captura; size multiplica o porte.
export const rodTypes = [
  { id: "bambu", name: "Vara de bambu-açu", weight: 34, chance: 0.02, size: 1 },
  { id: "taquara", name: "Vara de taquara trançada", weight: 26, chance: 0.03, size: 1.03 },
  { id: "jatoba", name: "Vara de jatobá", weight: 18, chance: 0.045, size: 1.05 },
  { id: "pupunha", name: "Vara de pupunheira", weight: 12, chance: 0.06, size: 1.08 },
  { id: "acariquara", name: "Vara de acariquara", weight: 7, chance: 0.08, size: 1.1 },
  { id: "boto", name: "Vara Lenda do Boto", weight: 3, chance: 0.1, size: 1.15 },
];
export const equippedRod = (s) =>
  rodTypes.find((r) => r.id === s.relics?.equipped) || null;
export const rodChance = (s) => equippedRod(s)?.chance || 0;
export const rodSize = (s) => equippedRod(s)?.size || 1;

export function openBox(s, rng = Math.random) {
  if (s.supplies.fragments < BOX_COST) return null;
  s.supplies.fragments -= BOX_COST;
  let roll = rng() * rodTypes.reduce((n, r) => n + r.weight, 0),
    rod = rodTypes[0];
  for (const r of rodTypes) {
    roll -= r.weight;
    if (roll < 0) {
      rod = r;
      break;
    }
  }
  const duplicate = s.relics.rods.includes(rod.id);
  if (duplicate) s.supplies.parts += 1;
  else s.relics.rods.push(rod.id);
  if (!s.relics.equipped || rod.chance > rodChance(s)) s.relics.equipped = rod.id;
  return { rod, duplicate };
}
export function equipRod(s, id) {
  if (s.auto || (id && !s.relics.rods.includes(id))) return false;
  s.relics.equipped = id;
  return true;
}

// Santuário: ingresso caro dá N tentativas com todas as espécies e porte maior.
export const SANCTUARY = { coins: 1500, kits: 1, research: 20, attempts: 60, size: 1.25, level: 10 };
export function buySanctuary(s, level) {
  if (
    s.auto ||
    level < SANCTUARY.level ||
    s.sanctuary.left > 0 ||
    s.coins < SANCTUARY.coins ||
    s.supplies.kit < SANCTUARY.kits ||
    s.research.points < SANCTUARY.research
  )
    return false;
  s.coins -= SANCTUARY.coins;
  s.supplies.kit -= SANCTUARY.kits;
  s.research.points -= SANCTUARY.research;
  s.sanctuary.left = SANCTUARY.attempts;
  s.sanctuary.passes++;
  return true;
}
export const inSanctuary = (s) =>
  s.plan.enabled && s.plan.mode === "sanctuary" && s.sanctuary.left > 0;
// Pool do santuário: todas as espécies; raras um pouco menos frequentes.
export const sanctuaryPool = () => fish.slice();
export const sanctuaryWeight = (f) => 1 / (0.6 + f.rarity * 0.4);

export function validateRelics(r, sanc) {
  const int = (v, max = 1e9) => Number.isInteger(v) && v >= 0 && v <= max;
  const relics = r ?? { rods: [], equipped: "" };
  const sanctuary = sanc ?? { passes: 0, left: 0 };
  if (
    typeof relics !== "object" ||
    !Array.isArray(relics.rods) ||
    relics.rods.some((id) => !rodTypes.some((t) => t.id === id)) ||
    new Set(relics.rods).size !== relics.rods.length ||
    typeof relics.equipped !== "string" ||
    (relics.equipped && !relics.rods.includes(relics.equipped))
  )
    throw new Error("Save inválido: varas");
  if (
    typeof sanctuary !== "object" ||
    !int(sanctuary.passes) ||
    !int(sanctuary.left, SANCTUARY.attempts)
  )
    throw new Error("Save inválido: santuário");
  return {
    relics: { rods: [...relics.rods], equipped: relics.equipped },
    sanctuary: { passes: sanctuary.passes, left: sanctuary.left },
  };
}
