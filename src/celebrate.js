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
