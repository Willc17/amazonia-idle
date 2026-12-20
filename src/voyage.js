// Viagem entre pontos: o barco chega ao porto da região (um cenário por região) e atraca. Não bloqueia cliques.
export function voyage({ img, spot = "", name, sub = "", boat = "" }) {
  if (typeof document === "undefined" || !document.body?.append) return;
  document.querySelector?.(".voyage")?.remove();
  const el = document.createElement("div");
  el.className = "voyage";
  el.setAttribute("role", "status");
  const art = document.createElement("div");
  art.className = "vy-art";
  art.style.backgroundImage = `url("${img}")`;
  const ship = document.createElement("span");
  ship.className = "vy-boat" + (boat ? " boat-img" : "");
  if (boat) ship.style.cssText = boat; else ship.textContent = "🛶";
  if (spot) { const p = document.createElement("i"); p.className = "vy-spot"; p.style.backgroundImage = `url("${spot}")`; art.append(p); }
  const b = document.createElement("b"), s = document.createElement("small");
  b.textContent = name; s.textContent = sub;
  el.append(art, ship, b, s);
  document.body.append(el);
  setTimeout(() => el.remove(), 3000);
}
