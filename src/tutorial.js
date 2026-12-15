// Tutorial guiado para novos jogadores: um "treinador" flutuante que aponta o próximo passo
// e avança sozinho quando o jogador faz a ação. Não altera o estado do jogo; só lê.
import { gi } from "./gameicons.js";

const KEY = "planetfish-tour"; // progresso do tutorial (separado do save do jogo)
export const TOUR = [
  { icon: "fish", title: "Bem-vindo, pescador!", text: "🌎 1000 peixes reais · 🎣 pesca sozinho · ⚔ equipe e chefes. Bora?", next: "▶ Começar" },
  { icon: "hook", title: "Vá pescar", text: "Toque em <b>🎣 Pescar</b>.", target: '[data-tab="fish"]', done: (g) => g.tab === "fish" },
  { icon: "wave", title: "Ligue o automático", text: "Toque em <b>▶</b>. Seu pescador trabalha até com o jogo fechado.", target: '#fab-auto:not([hidden]), #right [data-action="toggle"]', done: (g) => g.state.auto },
  { icon: "xp", title: "Fisgou? PUXE!", text: "Quando aparecer <b>🎣 PUXAR!</b>, toque com o marcador na faixa verde.", target: ".pull-btn", done: (g) => g.state.caught >= 1 },
  { icon: "pass", title: "Missões = prêmios", text: "Complete e toque para coletar 🎁.", target: ".quest-board", next: "👍 Entendi" },
  { icon: "team", title: "Monte sua equipe", text: "Abra <b>Equipe</b>: peixes viram aliados que evoluem.", target: '[data-tab="aqua"]', done: (g) => g.tab === "aqua" },
  { icon: "backpack", title: "Recrute um peixe", text: "Escolha um peixe da mochila e recrute ⭐.", target: ".aq-panel.recruit", done: (g) => (g.state.aqua?.list?.length || 0) >= 2, next: "Depois" },
  { icon: "arena", title: "Explore o mundo", text: "Subindo de nível, abrem novos pontos no <b>🗺 Mapa</b>.", target: '[data-tab="map"]', next: "🚀 Bora pescar!" },
];

// Progresso por conta (nome do pescador): conta nova no mesmo aparelho vê o tutorial de novo.
let who = "";
const k = () => KEY + (who ? ":" + who : "");
const read = () => { try { return JSON.parse(globalThis.localStorage?.getItem(k()) || "null"); } catch { return null; } };
const write = (v) => { try { globalThis.localStorage?.setItem(k(), JSON.stringify(v)); } catch { /* sem storage: só nesta sessão */ } };

export function mountTutorial(get, { force = false } = {}) {
  const doc = globalThis.document;
  if (!doc?.createElement) return null;
  who = String(get().state?.name || "").slice(0, 40);
  let saved = read();
  if (force) saved = { step: 0, done: false };
  if (!saved) saved = { step: 0, done: get().state.caught >= 20 }; // veteranos não veem
  if (saved.done) return null;
  doc.getElementById?.("tour")?.remove?.();
  const box = doc.createElement("div");
  box.id = "tour";
  box.className = "tour";
  box.setAttribute?.("role", "dialog");
  box.setAttribute?.("aria-live", "polite");
  doc.body?.appendChild?.(box);
  let step = saved.step, hi = null, timer = 0;
  const arrow = doc.createElement("div");
  arrow.id = "tour-arrow";
  arrow.className = "tour-arrow";
  arrow.setAttribute?.("aria-hidden", "true");
  doc.body?.appendChild?.(arrow);
  const finish = () => { write({ step: TOUR.length, done: true }); hi?.classList?.remove("tour-hi"); clearInterval(timer); box.remove?.(); arrow.remove?.(); };
  // Seta animada apontando para o alvo (acima dele, ou abaixo se ele estiver no topo da tela).
  function aim() {
    const r = hi?.isConnected && hi.offsetParent !== null ? hi.getBoundingClientRect?.() : null;
    if (!r || !r.width || box.hidden) { arrow.hidden = true; return; }
    arrow.hidden = false;
    const up = r.top < 90;
    arrow.dataset.dir = up ? "up" : "down";
    arrow.style.left = Math.round(r.left + r.width / 2 - 22) + "px";
    arrow.style.top = Math.round(up ? r.bottom + 6 : r.top - 52) + "px";
  }
  function draw() {
    const st = TOUR[step];
    if (!st) return finish();
    hi?.classList?.remove("tour-hi");
    hi = st.target ? doc.querySelector?.(st.target) : null;
    hi?.classList?.add("tour-hi");
    hi?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    box.innerHTML = `<div class="tour-ic">${gi(st.icon, 44)}</div><div class="tour-body"><small>${step + 1}/${TOUR.length}</small><b>${st.title}</b><p>${st.text}</p>
      <div class="tour-dots">${TOUR.map((_, i) => `<i class="${i < step ? "d" : i === step ? "n" : ""}"></i>`).join("")}</div>
      <div class="tour-act">${st.next && !st.done ? `<button class="primary" data-tour="next">${st.next}</button>` : st.next ? `<span class="tour-wait">👆 toque no destaque</span><button data-tour="next">${st.next}</button>` : `<span class="tour-wait">👆 toque no destaque</span>`}<button class="linkish" data-tour="skip">Pular</button></div></div>`;
  }
  // Fica sempre acima do menu inferior (nav e botões flutuantes), nunca por cima.
  function place() {
    const nav = doc.getElementById?.("nav"), h = globalThis.innerHeight || 0;
    const r = nav?.getBoundingClientRect?.();
    const gap = r && r.height && r.top > h / 2 ? Math.max(8, h - r.top + 8) : 8;
    box.style?.setProperty?.("bottom", gap + "px", "important");
  }
  function advance() { step++; write({ step, done: false }); draw(); place(); aim(); }
  addEventListener?.("resize", aim);
  addEventListener?.("scroll", aim, true);
  box.addEventListener?.("click", (e) => {
    const b = e.target.closest?.("[data-tour]");
    if (!b) return;
    if (b.dataset.tour === "next") advance();
    if (b.dataset.tour === "skip") finish();
  });
  // Não disputa a tela com login/onboarding: espera qualquer janela modal fechar.
  const blocked = () => [...(doc.querySelectorAll?.("dialog[open], #modal:not([hidden]), .onboarding") || [])].some((d) => d.offsetParent !== null || d.open);
  timer = setInterval(() => {
    if (blocked()) { box.hidden = true; arrow.hidden = true; return; }
    box.hidden = false;
    const st = TOUR[step];
    if (!st) return finish();
    try { if (st.done?.(get())) { advance(); return; } } catch { /* estado incompleto: tenta de novo */ }
    if (st.target && !hi?.isConnected) { hi = doc.querySelector?.(st.target); hi?.classList?.add("tour-hi"); }
    if (!hi) arrow.hidden = true;
    place();
    aim();
  }, 400);
  draw();
  place();
  return { finish, get step() { return step; } };
}
