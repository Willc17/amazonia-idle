// Parede de troféus: o jogador monta exemplares da mochila na casa. Local e individual.
import { fish } from "./data.js?v=2.0.0-97976ccc";
import { gradeOf } from "./quality.js?v=2.0.0-97976ccc";
export const trophySlots = (s) => 3 + s.home * 2;
export function mountTrophy(s, uid) {
  const list = s.activities.trophies;
  const i = s.bag.findIndex((c) => c.uid === uid);
  if (i < 0 || list.length >= trophySlots(s)) return false;
  const [c] = s.bag.splice(i, 1);
  list.push({ id: c.id, weight: c.weight, length: c.length, at: Date.now() });
  return true;
}
export function removeTrophy(s, index) {
  if (!s.activities.trophies[index]) return false;
  s.activities.trophies.splice(index, 1);
  return true;
}
// Estrela: troféu é o maior peso já registrado da espécie por você (recorde pessoal).
export const isRecordTrophy = (s, t) =>
  s.records[t.id] && t.weight >= s.records[t.id].weight;
export const trophyGrade = (t) => gradeOf(t.id, t.weight).id;
export function validateTrophies(list) {
  if (list === undefined || list === null) return [];
  if (!Array.isArray(list) || list.length > 13)
    throw new Error("Save inválido: troféus");
  return list.map((t) => {
    if (
      !t ||
      !Number.isInteger(t.id) ||
      !fish[t.id] ||
      !(t.weight > 0 && t.weight < 1e4) ||
      !(t.length > 0 && t.length < 1e4) ||
      !Number.isInteger(t.at) ||
      t.at < 0
    )
      throw new Error("Save inválido: troféu");
    return { id: t.id, weight: t.weight, length: t.length, at: t.at };
  });
}
