// Sede da guilda (cresce com os pontos de guerra), membros, pódio da guerra e mapa de territórios. Só desenho.
import { num } from "./num.js?v=2.0.0-14b7aeb7";
import { areas, geo, regions, regionOf } from "./data.js?v=2.0.0-14b7aeb7";
import { gi } from "./gameicons.js?v=2.0.0-14b7aeb7";

// Nível da sede = pontos da guilda (GP) já ganhos. É só aparência: não dá bônus nem custa nada.
export const HALL = [["Acampamento", 0], ["Palafita", 150], ["Casa de pesca", 600], ["Salão da guilda", 2000], ["Fortaleza do rio", 6000]];
export function hallOf(gp) {
  let lv = 0;
  HALL.forEach(([, min], i) => { if ((gp || 0) >= min) lv = i; });
  const next = HALL[lv + 1];
  return { lv, name: HALL[lv][0], next: next?.[1] ?? null, pct: next ? Math.min(100, (((gp || 0) - HALL[lv][1]) / (next[1] - HALL[lv][1])) * 100) : 100 };
}
export const hallArt = (lv) => `assets/art/guilda/sede-${lv}.webp`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => num(Math.round(n || 0));
// Cor do estandarte sai da sigla: a mesma guilda tem sempre a mesma cor.
export const tagHue = (tag) => [...String(tag || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
export const flag = (tag, cls = "") => `<span class="g-flag ${cls}" style="--h:${tagHue(tag)}"><b data-raw>${esc(tag)}</b></span>`;

export function hallHero(g) {
  const h = hallOf(g.gp);
  return `<div class="hall" style="background-image:url('${hallArt(h.lv)}')">${flag(g.tag, "big")}<div class="hall-t"><h3 data-raw>${esc(g.name)}</h3><span><span>${h.name}</span> ${"★".repeat(h.lv + 1)}${"☆".repeat(HALL.length - h.lv - 1)}</span>
    <span class="q-bar" title="Pontos de guerra para a próxima sede"><i style="width:${Math.max(3, h.pct).toFixed(0)}%"></i></span><small>${gi("medal", 14)} ${fmt(g.gp)}${h.next ? " / " + fmt(h.next) : ""} · ${gi("friends", 14)} ${g.members?.length || 0}/50</small></div></div>
    <div class="hall-steps" aria-hidden="true">${HALL.map((x, i) => `<i class="${i <= h.lv ? "on" : ""}${i === h.lv ? " now" : ""}" style="background-image:url('${hallArt(i)}')">${i > h.lv ? "🔒" : ""}</i>`).join("")}</div>`;
}
export function memberCards(g, me) {
  const boss = g.owner === me;
  return `<div class="g-mem">${[...g.members].sort((a, b) => b.online - a.online || b.power - a.power).map((m) => `<div class="gm${m.online ? " on" : ""}"><button class="gm-who" data-action="soc-profile:${esc(m.username)}" title="Ver ficha"><span class="gm-face" style="--h:${tagHue(m.username)}"><b data-raw>${esc((m.username || "?")[0].toUpperCase())}</b></span><b data-raw>${esc(m.username)}</b></button><small>${m.username === g.owner ? "👑 " : ""}⭐ ${m.level} · ⚔️ ${fmt(m.power)}</small>${boss && m.username !== me ? `<button class="mini linkish" data-action="soc-guild-kick:${esc(m.username)}" title="Remover" aria-label="Remover">✕</button>` : ""}</div>`).join("")}</div>`;
}
export function warPodium(war) {
  if (!war) return `<p class="chips" title="Todo dia, na virada do dia (UTC), somamos o poder das 15 melhores defesas de arena de cada guilda."><span class="chip">⚔️ <span>Guerra todo dia</span></span><span class="chip">🛡️ <span>15 melhores defesas</span></span></p>`;
  return `<h4>⚔️ <span>Última guerra</span> <small>${esc(war.day)}</small></h4><div class="g-pod">${war.rows.slice(0, 10).map((r, i) => `<div class="gp-${i}">${flag(r.tag)}<b>${["🥇", "🥈", "🥉"][i] || i + 1 + "º"}</b><small>⚔️ ${fmt(r.score)}</small><small>${gi("medal", 12)} +${r.gp}</small></div>`).join("")}</div>`;
}
// Territórios: um cartão por mapa em disputa ou com dono, com a foto do lugar e o estandarte.
export function territoryMap(tr, plate) {
  const own = tr?.owners || {}, live = tr?.live || {};
  const ids = [...new Set([...Object.keys(live), ...Object.keys(own)])].filter((i) => areas[i]).sort((a, b) => (own[b]?.mine ? 1 : 0) - (own[a]?.mine ? 1 : 0) || a - b);
  const regs = regions.map((r, i) => [r, i, Object.entries(own).filter(([a]) => regionOf(+a) === i)]);
  return `<div class="terr-hero${tr?.warDay ? " live" : ""}"><h4>🗺️ <span>Guerra de território</span></h4><p class="chips" title="No sábado (horário de Manaus) cada peixe pescado vale 1 ponto para a guilda naquele mapa. Quem fizer mais domina o mapa por uma semana."><span class="chip">${tr?.warDay ? "🔥 <span>Guerra aberta!</span>" : "🗓️ <span>Sábado</span>"}</span><span class="chip">🐟 1 = 1 ⚑</span><span class="chip">🚩 +10% ${gi("coin", 16)}</span></p></div>
    <div class="terr-reg">${regs.map(([r, i, os]) => `<span class="${os.length ? "has" : ""}" title="${esc(r.name)}" style="background-image:url('assets/art/wiki/regiao-${i}.webp')">${os.slice(0, 3).map(([, o]) => flag(o.tag, "tiny")).join("")}<b>${os.length}/5</b></span>`).join("")}</div>
    ${ids.length ? `<div class="terr">${ids.slice(0, 24).map((i) => { const o = own[i], top = live[i] || [], max = top[0]?.pts || 1; return `<div class="tc${o?.mine ? " mine" : ""}"><i class="tc-pic" style="background-image:url('${plate(+i)}')">${o ? flag(o.tag) : ""}</i><b>${geo[i].flag} <span>${esc(areas[i][0])}</span></b>${top.map((r) => `<span class="tc-r${r.mine ? " me" : ""}"><em data-raw>${esc(r.tag)}</em><span class="q-bar"><i style="width:${Math.max(6, (r.pts / max) * 100).toFixed(0)}%;background:hsl(${tagHue(r.tag)} 65% 55%)"></i></span><small>${fmt(r.pts)}</small></span>`).join("")}</div>`; }).join("")}</div>` : '<p class="sc-none">🚩 <small>Nenhum mapa tem dono ainda</small></p>'}`;
}
