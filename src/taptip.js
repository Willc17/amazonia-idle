// Explicações no toque: no celular não existe "passar o mouse", então tocar num ícone com title abre um balão.
// Elementos que já fazem algo ao toque (botões ativos, links, campos) seguem funcionando como antes.
const ACTIVE = "button:not(:disabled), a[href], input, select, textarea, label, summary, [data-action], [data-tab], .hint-c";
export function tipFor(target) {
  const el = target?.closest?.("[title]");
  if (!el || !(el.getAttribute("title") || "").trim()) return null;
  const act = target.closest(ACTIVE);
  // O ícone ⓘ sempre explica; botão apagado explica por que está apagado.
  if (act && !act.disabled && !el.matches(".tip, .aq-help")) return null;
  return el;
}
// Canto do balão: abaixo do ícone; acima quando não couber. Nunca sai da tela.
export function placeTip(r, w, h, vw, vh) {
  const left = Math.max(8, Math.min(vw - w - 8, r.left + r.width / 2 - w / 2));
  const top = r.bottom + 8 + h > vh - 8 && r.top - 8 - h > 8 ? r.top - 8 - h : Math.min(r.bottom + 8, Math.max(8, vh - h - 8));
  return { left, top };
}
let bubble = null, from = null, timer = 0;
export function closeTip() {
  clearTimeout(timer);
  bubble?.remove();
  bubble = from = null;
}
function open(el) {
  closeTip();
  from = el;
  bubble = document.createElement("div");
  bubble.className = "tap-tip";
  bubble.setAttribute("role", "status");
  bubble.textContent = el.getAttribute("title");
  // Dentro de janela modal o balão precisa nascer nela, senão fica atrás.
  (el.closest("dialog[open]") || document.body).append(bubble);
  const p = placeTip(el.getBoundingClientRect(), bubble.offsetWidth, bubble.offsetHeight, innerWidth, innerHeight);
  bubble.style.left = p.left + "px";
  bubble.style.top = p.top + "px";
  timer = setTimeout(closeTip, Math.max(3500, bubble.textContent.length * 70));
}
export function mountTapTips() {
  if (typeof document === "undefined" || !document.addEventListener) return;
  document.addEventListener("pointerup", (e) => {
    const el = tipFor(e.target), same = el && el === from;
    const always = e.target.closest?.(".tip, .aq-help");
    if (bubble) closeTip();
    if (el && !same && (e.pointerType !== "mouse" || always)) open(el);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return closeTip();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".tip")) { e.preventDefault(); open(e.target); }
  });
  document.addEventListener("scroll", () => bubble && closeTip(), { capture: true, passive: true });
}
