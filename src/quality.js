// Nota de qualidade do exemplar, derivada do peso relativo ao máximo de jogo da espécie.
// Derivada (não salva) para não exigir migração: capturas antigas recebem nota ao exibir.
import { fish } from "./data.js?v=2.0.0-03a89e73";
export const grades = [
  { id: "S", min: 0.85, mult: 1.6, label: "Exemplar lendário" },
  { id: "A", min: 0.7, mult: 1.3, label: "Exemplar excelente" },
  { id: "B", min: 0.5, mult: 1.12, label: "Exemplar bom" },
  { id: "C", min: 0.3, mult: 1, label: "Exemplar comum" },
  { id: "D", min: 0, mult: 0.9, label: "Exemplar pequeno" },
];
export const qualityRatio = (id, weight) =>
  Math.max(0, Math.min(1, weight / (fish[id].max * 0.98)));
export const gradeOf = (id, weight) =>
  grades.find((g) => qualityRatio(id, weight) >= g.min);
export const gradeBadge = (id, weight) => {
  const g = gradeOf(id, weight);
  const n = Math.round(qualityRatio(id, weight) * 100);
  return `<span class="grade grade-${g.id}" title="${g.label} · nota ${n} de 100" aria-label="Nota ${g.id}, ${n} de 100">${g.id}<i class="gscore">${n}</i></span>`;
};
