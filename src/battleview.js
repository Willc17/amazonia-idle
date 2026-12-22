// Arena animada: o registro da luta vira golpes, números e desfecho ilustrado. Só desenha; o resultado já veio pronto.
import { num } from "./num.js?v=2.0.0-14b7aeb7";
import { fish, regionOf } from "./data.js?v=2.0.0-14b7aeb7";
import { fishThumb } from "./art.js?v=2.0.0-14b7aeb7";
import { gi } from "./gameicons.js?v=2.0.0-14b7aeb7";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => num(Math.round(n || 0));
// Cenário por região do mundo (0–9).
const ARENA = ["rio", "rio", "rio", "gelo", "recife", "gelo", "rio", "lotus", "lotus", "recife"];
export const arenaFor = (id) => `assets/art/batalha/${ARENA[regionOf(fish[id]?.area ?? 0)] || "rio"}.webp`;
export const stepTime = (b) => Math.max(0.09, Math.min(0.18, 7.2 / Math.max(1, b.log.length)));
// Entrada do duelo: os dois líderes se encaram antes do primeiro golpe.
export const INTRO = 1.3;
export const battleMs = (b) => Math.round((INTRO + b.log.length * stepTime(b)) * 1000);

// Quem lutou de cada lado, na ordem de entrada. Espécies repetidas contam separado: cada nocaute abre a vaga seguinte.
export function lineup(b) {
  const side = { A: [], B: [] }, at = { A: 0, B: 0 };
  const put = (k, id) => (side[k][at[k]] ??= { id, hits: [], taken: [], ko: false });
  b.log.forEach((l, i) => {
    const foe = l.side === "A" ? "B" : "A";
    put(l.side, l.atk).hits.push(i);
    const d = put(foe, l.def);
    d.taken.push([i, l.dmg]);
    if (l.ko) { d.ko = i; at[foe]++; }
  });
  // Rivais que nem chegaram a entrar aparecem na fila.
  if (Array.isArray(b.foe)) for (let i = side.B.length; i < b.foe.length; i++) side.B.push({ id: b.foe[i].id, hits: [], taken: [], ko: false });
  return side;
}
function fighter(f, k, d) {
  const anim = [
    ...f.hits.map((i) => `bt-${k === "A" ? "hit" : "hitb"} ${(d * 1.6).toFixed(2)}s ${(INTRO + i * d).toFixed(2)}s`),
    ...(f.ko !== false ? [`bt-ko .5s ${(INTRO + (f.ko + 1) * d).toFixed(2)}s forwards`] : []),
  ].join(",");
  return `<span class="bt-f${f.ko !== false ? " ko" : ""}"><span class="bt-body" ${anim ? `style="animation:${anim}"` : ""}>${fishThumb(f.id)}</span>${f.taken.map(([i, n]) => `<i class="bt-n" style="animation-delay:${(INTRO + i * d).toFixed(2)}s;left:${30 + ((i * 37) % 45)}%" aria-hidden="true">−${fmt(n)}</i>`).join("")}</span>`;
}
export function battleLog(b) {
  if (!b?.log?.length) return "";
  const d = stepTime(b), end = (INTRO + b.log.length * d).toFixed(2), { A, B } = lineup(b);
  const got = Array.isArray(b.got) ? b.got : [];
  return `<div class="bt ${b.won ? "won" : "lost"}">
    <div class="bt-stage" style="background-image:url('${arenaFor(B[0].id)}')"><div class="bt-side">${A.map((f) => fighter(f, "A", d)).join("")}</div><b class="bt-vs">VS</b><div class="bt-side b">${B.map((f) => fighter(f, "B", d)).join("")}</div></div>
    <div class="bt-intro" aria-hidden="true"><span>${fishThumb(A[0].id)}</span><b>VS</b><span>${fishThumb(B[0].id)}</span></div>
    <div class="bt-end" role="status" style="animation-delay:${end}s;background-image:url('assets/art/batalha/${b.won ? "vitoria" : "derrota"}.webp')"><b>${b.won ? "VITÓRIA!" : "DERROTA"}</b>${got.length ? `<span class="bt-got">${got.map((g) => `<i>${esc(g)}</i>`).join("")}</span>` : ""}</div>
    <details class="bt-log"><summary title="Golpe a golpe">${gi("sword", 18)} ${b.log.length}</summary>${b.log.map((l) => `<div class="${l.side === "A" ? "me" : "foe"}">${esc(fish[l.atk].name)} → ${esc(fish[l.def].name)} <b>−${fmt(l.dmg)}</b>${l.ko ? " 💥" : ""}</div>`).join("")}</details></div>`;
}
