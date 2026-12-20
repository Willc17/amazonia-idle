// Comemorações curtas em tela cheia (não bloqueiam cliques). Com "menos movimento" no sistema, aparecem paradas.
const QUEUE = [];
let showing = false;
export function celebrate({ img = "", title = "", sub = "", bits = "✨⭐💫", html = "" }) {
  if (typeof document === "undefined" || QUEUE.length > 2) return;
  QUEUE.push({ img, title, sub, bits, html });
  if (!showing) next();
}
function next() {
  const c = QUEUE.shift();
  if (!c) { showing = false; return; }
  showing = true;
  const el = document.createElement("div"), glyphs = [...c.bits];
  el.className = "pf-party";
  el.setAttribute("role", "status");
  const card = document.createElement("div");
  card.className = "cel-card";
  if (c.img) { const a = document.createElement("div"); a.className = "cel-art"; a.style.backgroundImage = `url("${c.img}")`; if (c.html) a.innerHTML = `<span class="cel-fish">${c.html}</span>`; card.append(a); }
  const b = document.createElement("b"); b.textContent = c.title; card.append(b);
  if (c.sub) { const s = document.createElement("small"); s.textContent = c.sub; card.append(s); }
  el.append(card);
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("i");
    p.className = "cel-bit"; p.textContent = glyphs[i % glyphs.length]; p.setAttribute("aria-hidden", "true");
    const ang = (i / 18) * Math.PI * 2, d = 150 + (i % 4) * 45;
    p.style.setProperty("--x", Math.round(Math.cos(ang) * d) + "px"); p.style.setProperty("--y", Math.round(Math.sin(ang) * d * 0.8) + "px"); p.style.animationDelay = (i % 5) * 60 + "ms";
    el.append(p);
  }
  document.body.append(el);
  setTimeout(() => { el.remove(); next(); }, 3000);
}
// Venda: moedas sobem da banca com o total ganho. Nunca bloqueia cliques.
export const goldIn = (msg = "") => Number((/([\d.]+)\s*(?:◉|ouro)/.exec(msg) || [])[1]?.replace(/\./g, "") || 0);
export function coinBurst(msg) {
  const n = goldIn(msg);
  if (!n || typeof document === "undefined") return;
  document.querySelector?.(".pf-coins")?.remove();
  const el = document.createElement("div");
  el.className = "pf-coins";
  el.setAttribute("aria-hidden", "true");
  const total = document.createElement("b");
  total.textContent = "+" + n.toLocaleString("pt-BR");
  el.append(total);
  const many = Math.min(16, 4 + Math.floor(Math.log10(n) * 3));
  for (let i = 0; i < many; i++) {
    const c = document.createElement("i");
    c.style.setProperty("--x", Math.round(((i * 53) % 200) - 100) + "px");
    c.style.animationDelay = i * 35 + "ms";
    el.append(c);
  }
  document.body.append(el);
  setTimeout(() => el.remove(), 1700);
}
