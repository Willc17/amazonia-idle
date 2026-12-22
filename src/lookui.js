// Loja de visuais + provador. Só desenha; compra/equipar passam pelo servidor (app.js).
import { COSMETICS, SLOTS, cosmetic } from "./cosmetics.js?v=2.0.0-13251ee6";
import { drawFisher } from "./art.js?v=2.0.0-13251ee6";
import { walletView, entitlements, SHOP_OPEN } from "./premium.js?v=2.0.0-13251ee6";

export const lookUi = { slot: "hat", trying: null };
const SLOT_IC = { hat: "🎩", glasses: "🕶️", outfit: "👕", aura: "✨", pet: "🐾", line: "🎣", frame: "🖼️" };
const TIERS = ["", "Comum", "Incomum", "Raro", "Lendário"];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const ownedLooks = () => entitlements().cos || [];
export const equippedLook = () => ({ ...(entitlements().look || {}) });
// O que aparece no mundo: o provador (se ativo) ou o equipado.
export const shownLook = () => lookUi.trying || equippedLook();

export function lookScreen({ logged }) {
  const owned = ownedLooks(), eq = equippedLook(), cur = shownLook(), w = walletView();
  const items = COSMETICS.filter((c) => c.slot === lookUi.slot);
  return `<section class="panel look-shop"><div class="shop-hero painted look-hero" style="background-image:url('assets/art/casa/casa-3.webp')"><h2>Provador</h2><span title="Só aparência: nenhum visual dá vantagem na pesca, na caça ou na arena. Prove de graça antes de comprar.">✨ <span>Só aparência</span></span>${logged && w.diamonds !== null ? `<span title="Diamantes">💎 ${w.diamonds}</span>` : ""}</div>
  <div class="look-wrap"><div class="look-stage"><canvas class="look-canvas" data-look-big width="200" height="240"></canvas>
    <div class="look-worn">${SLOTS.map(([s, n]) => `<button type="button" data-action="look-slot:${s}" class="${cur[s] ? "on" : ""}" title="${n}: ${esc(cosmetic(cur[s])?.name || "—")}" aria-label="${n}">${SLOT_IC[s] || "✨"}</button>`).join("")}</div>
    ${lookUi.trying ? `<p><button data-action="look-stop">Parar de provar</button>${Object.entries(lookUi.trying).every(([s, id]) => !id || owned.includes(id)) ? ` <button data-action="look-save">Equipar este visual</button>` : ""}</p>` : ""}
    <p><button data-action="look-clear">Tirar tudo</button></p></div>
  <div class="look-list"><nav class="aq-tabs">${SLOTS.map(([s, n]) => `<button data-action="look-slot:${s}" class="${lookUi.slot === s ? "active" : ""}"><i class="sl-ic">${SLOT_IC[s] || "✨"}</i><span>${n}</span></button>`).join("")}</nav>
  <div class="look-grid">${items.map((c) => {
    const has = owned.includes(c.id), on = eq[c.slot] === c.id;
    return `<div class="look-tile tier-${c.tier}${on ? " worn" : ""}" title="${esc(c.text)}"><canvas class="look-canvas" data-look-item="${c.id}" width="96" height="116"></canvas><b>${esc(c.name)}</b><small class="tier" title="${TIERS[c.tier]}">${"◆".repeat(c.tier)}</small>
      <span><button data-action="look-try:${c.id}">Provar</button>${has ? (on ? `<button data-action="look-off:${c.slot}">Tirar</button>` : `<button data-action="look-equip:${c.id}">Equipar</button>`) : `<button data-action="dia-buy:${c.id}" ${logged && w.diamonds >= c.price ? "" : "disabled"}>💎 ${c.price}</button>`}</span></div>`;
  }).join("")}</div></div></div></section>`;
}

// Desenha o pescador em cada <canvas> da tela (chamado depois do render).
export function paintLooks(root = document) {
  const t = Date.now();
  for (const cv of root.querySelectorAll?.("canvas[data-look-big],canvas[data-look-item],canvas[data-look-avatar],canvas[data-look-of]") || []) {
    const ctx = cv.getContext?.("2d");
    if (!ctx) continue;
    ctx.clearRect(0, 0, cv.width, cv.height);
    let look = shownLook();
    if (cv.dataset.lookOf) try { look = JSON.parse(cv.dataset.lookOf) || {}; } catch { look = {}; }
    if (cv.dataset.lookItem) {
      const c = cosmetic(cv.dataset.lookItem);
      look = c ? { [c.slot]: c.id } : {};
    }
    drawFisher(ctx, 0, cv.width * 0.42, cv.height * 0.95, cv.height * 1.55, false, look);
    cv.dataset.frame = look.frame || "";
  }
}
