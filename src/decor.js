// Decoração da casa: móveis compráveis exibidos no interior (assets/art/furniture.png, grade 5×2 de 256px).
// Local e individual; custos em ouro ou pérolas.
export const furniture = [
  { id: "hammock", name: "Rede colorida", coins: 400, x: 2, y: 90, w: 22 },
  { id: "rug", name: "Tapete trançado", coins: 300, x: 34, y: 96, w: 30, floor: true },
  { id: "chair", name: "Poltrona", coins: 350, x: 62, y: 86, w: 12 },
  { id: "aquarium", name: "Aquário", gems: 12, x: 76, y: 82, w: 9 },
  { id: "shelf", name: "Estante de livros", coins: 600, x: 87, y: 80, w: 12 },
  { id: "plant", name: "Monstera", coins: 150, x: 27, y: 82, w: 8 },
  { id: "map", name: "Mapa emoldurado", coins: 250, x: 66, y: 34, w: 10 },
  { id: "rods", name: "Suporte de varas", coins: 500, x: 50, y: 72, w: 10 },
  { id: "chest", name: "Baú de redes", coins: 450, x: 16, y: 97, w: 10 },
  { id: "vase", name: "Vaso de flores", gems: 6, x: 72, y: 96, w: 6 },
];
// Placas de troféu na parede (em % do quarto).
export const plaqueSlots = Array.from({ length: 14 }, (_, i) => [8 + (i % 7) * 8.4, i < 7 ? 22 : 37]);
export function buyFurniture(s, id) {
  const f = furniture.find((x) => x.id === id),
    d = s.activities.decor;
  if (!f || d.owned.includes(id)) return false;
  if (f.coins && s.coins < f.coins) return false;
  if (f.gems && (s.wallet?.gems || 0) < f.gems) return false;
  if (f.coins) s.coins -= f.coins;
  if (f.gems) s.wallet.gems -= f.gems;
  d.owned.push(id);
  return true;
}
export function toggleFurniture(s, id) {
  const d = s.activities.decor;
  if (!d.owned.includes(id)) return false;
  d.hidden = d.hidden.includes(id) ? d.hidden.filter((x) => x !== id) : [...d.hidden, id];
  return true;
}
export function validateDecor(v) {
  const d = v ?? { owned: [], hidden: [] };
  const ok = (a) => Array.isArray(a) && a.every((id) => furniture.some((f) => f.id === id)) && new Set(a).size === a.length;
  if (!d || typeof d !== "object" || !ok(d.owned) || !ok(d.hidden)) throw new Error("Save inválido: decoração");
  return { owned: [...d.owned], hidden: d.hidden.filter((id) => d.owned.includes(id)) };
}
