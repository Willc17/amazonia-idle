// Visitante do porto na tela: retrato na cena e janela do pedido.
import { gi } from "./gameicons.js?v=2.0.0-f6fa7732";
import { fishThumb } from "./art.js?v=2.0.0-f6fa7732";
import { fish } from "./data.js?v=2.0.0-f6fa7732";
import { clock } from "./events.js?v=2.0.0-f6fa7732";
import { VISIT_HEARTS } from "./visitor.js?v=2.0.0-f6fa7732";
import { num } from "./num.js?v=2.0.0-f6fa7732";
export const visitorPin = (v) => `<img src="assets/art/rio/${v.guest.face}.webp" width="54" height="54" alt=""><i>${v.give ? "✓" : v.status === "on" ? "…" : "!"}</i>`;
export function visitorCard(v, now) {
  const f = fish[v.id], done = v.status === "done";
  const btn = done ? "" : v.give ? `<button class="primary wide" data-action="visit-give">🎁 Entregar</button>` : v.status === "new" ? `<button class="primary wide" data-action="visit-ok">🎣 Vou pescar</button>` : `<button class="wide" disabled>🎣 Esperando o peixe</button>`;
  return `<div class="visit-hero"><img src="assets/art/rio/${v.guest.face}.webp" width="112" height="112" alt=""><div class="visit-say">${done ? "<b>💛</b>" : fishThumb(v.id)}</div></div>
    <h2>${v.guest.name}</h2>
    ${done ? `<p class="visit-want"><b>Obrigado, pescador!</b></p>` : `<p class="visit-want"><b>${f.name}</b><small>📍 <span>${v.place}</span></small></p>`}
    <p class="visit-hearts" aria-label="Amizade ${v.hearts} de ${VISIT_HEARTS}">${Array.from({ length: VISIT_HEARTS }, (_, i) => `<i class="${i < v.hearts ? "on" : ""}">${i === VISIT_HEARTS - 1 ? "🎁" : "♥"}</i>`).join("")}</p>
    ${done ? "" : `<p class="visit-rw"><span title="Ouro">${gi("coin", 24)} ${num(v.gold)}</span><span title="Pérolas">${gi("pearl", 24)} ${v.gems}</span>${v.bait ? `<span title="Iscas">${gi("bait", 24)} ${v.bait}</span>` : ""}</p>`}
    ${btn}<p class="visit-time">⏳ ${clock(v.ends - now)}</p>`;
}
