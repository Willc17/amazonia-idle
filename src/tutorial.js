// Tutorial guiado para novos jogadores: um "treinador" flutuante que aponta o próximo passo
// e avança sozinho quando o jogador faz a ação. Não altera o estado do jogo; só lê.
import { gi } from "./gameicons.js?v=2.0.0-14b7aeb7";
import { translateTree } from "./i18n.js?v=2.0.0-14b7aeb7";

const KEY = "planetfish-tour"; // progresso do tutorial (separado do save do jogo)
export const TOUR = [
  { icon: "fish", art: "cena/porto", who: "iracema", title: "Bem-vindo, pescador!", text: "🎣 → 🐟 → 🪙", next: "▶ Começar" },
  { icon: "hook", art: "cena/pescar", who: "raimundo", title: "Vá pescar", text: "Toque em <b>🎣 Pescar</b>", target: '[data-tab="fish"]', done: (g) => g.tab === "fish" },
  { icon: "wave", art: "cena/pescar", who: "raimundo", title: "Ligue o automático", text: "Toque em <b>▶</b>", target: '#fab-auto:not([hidden]), #right [data-action="toggle"]', done: (g) => g.state.auto },
  { icon: "pass", art: "cena/premios", who: "socorro", title: "Missões = prêmios", text: "✅ → 🎁", target: ".quest-board", next: "👍 Entendi" },
  { icon: "team", art: "cena/equipe", who: "tome", title: "Monte sua equipe", text: "Abra <b>Equipe</b>", target: '[data-tab="aqua"]', done: (g) => g.tab === "aqua" },
  { icon: "backpack", art: "cena/equipe", who: "tome", title: "Recrute um peixe", text: "🎒 → ⭐", target: ".aq-panel.recruit", skip: (doc) => !doc.querySelector?.('.recruit [data-action^="aq-adopt"]'), done: (g) => (g.state.aqua?.list?.length || 0) >= 2, next: "Depois" },
  { icon: "arena", art: "rio/ato-3", who: "iracema", title: "Explore o mundo", text: "⬆ nível = 🗺 novos rios", target: '[data-tab="map"]', next: "👍 Entendi" },
  // Fica por último: fisgar leva alguns minutos. Enquanto não fisga, vira só uma pílula no canto.
  { icon: "xp", art: "cena/puxar", who: "raimundo", title: "Fisgou? PUXE!", text: "🎣 → 🟩", target: ".pull-btn", quiet: "Esperando o peixe…", hold: 4500, done: (g) => g.state.caught >= 1 },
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
  if (!saved) saved = { step: 0, done: get().state.caught >= 20 || get().state.xp >= 5000 }; // veteranos não veem
  if (saved.done) return null;
  doc.getElementById?.("tour")?.remove?.();
  const box = doc.createElement("div");
  box.id = "tour";
  box.className = "tour";
  box.setAttribute?.("role", "dialog");
  box.setAttribute?.("aria-live", "polite");
  doc.body?.appendChild?.(box);
  let step = saved.step, hi = null, timer = 0, heldAt = 0;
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
    if (st.quiet) { globalThis.scrollTo?.({ top: 0, behavior: "smooth" }); if (get().tab !== "fish") doc.querySelector?.('[data-tab="fish"]')?.click?.(); }
    box.innerHTML = `<div class="tour-art" style="background-image:url('assets/art/${st.art}.webp')"><img src="assets/art/rio/${st.who}.webp" width="64" height="64" alt=""><span class="tour-ic">${gi(st.icon, 30)}</span></div><div class="tour-body"><small>${step + 1}/${TOUR.length}</small><b>${st.title}</b><p>${st.text}</p>
      <div class="tour-dots">${TOUR.map((_, i) => `<i class="${i < step ? "d" : i === step ? "n" : ""}"></i>`).join("")}</div>
      ${st.quiet ? `<span class="tour-quiet">🎣 <span>${st.quiet}</span></span>` : ""}<div class="tour-act">${st.next && !st.done ? `<button class="primary" data-tour="next">${st.next}</button>` : st.next ? `<span class="tour-wait">👆 toque no destaque</span><button data-tour="next">${st.next}</button>` : `<span class="tour-wait">👆 toque no destaque</span>`}${step === 0 && doc.getElementById?.("sound-toggle")?.getAttribute?.("aria-pressed") === "false" ? '<button class="tour-sound" data-tour="sound">🎵 Ligar música</button>' : ""}<button class="linkish" data-tour="skip">Pular</button></div></div>`;
    translateTree(box);
  }
  // Fica sempre acima do menu inferior (nav e botões flutuantes), nunca por cima.
  function place() {
    const nav = doc.getElementById?.("nav"), h = globalThis.innerHeight || 0;
    const r = nav?.getBoundingClientRect?.();
    let gap = r && r.height && r.top > h / 2 ? Math.max(8, h - r.top + 8) : 8;
    // Se o cartão cobriria o botão que manda tocar, sobe para cima dele (com espaço para a seta).
    const b = box.getBoundingClientRect?.(), g = hi?.isConnected && hi.offsetParent !== null ? hi.getBoundingClientRect?.() : null;
    if (b?.height && g?.height && g.top < h - gap + 58 && g.bottom > h - gap - b.height && g.right > b.left && g.left < b.right) {
      const up = h - g.top + 58;
      if (up + b.height < h) gap = up;
    }
    box.style?.setProperty?.("bottom", gap + "px", "important");
  }
  function advance() { step++; write({ step, done: false }); draw(); place(); aim(); }
  addEventListener?.("resize", aim);
  addEventListener?.("scroll", aim, true);
  box.addEventListener?.("click", (e) => {
    const b = e.target.closest?.("[data-tour]");
    if (!b) return;
    if (b.dataset.tour === "next") advance();
    if (b.dataset.tour === "sound") { doc.getElementById("sound-toggle")?.click?.(); b.remove?.(); }
    if (b.dataset.tour === "skip") finish();
  });
  // Não disputa a tela com login/onboarding: espera qualquer janela modal fechar.
  const blocked = () => [...(doc.querySelectorAll?.("dialog[open], #modal:not([hidden]), .onboarding") || [])].some((d) => d.offsetParent !== null || d.open);
  timer = setInterval(() => {
    if (blocked()) { box.hidden = true; arrow.hidden = true; return; }
    box.hidden = false;
    const st = TOUR[step];
    if (!st) return finish();
    // skip: passo impossível agora (ex.: nenhum peixe livre para recrutar). hold: deixa a comemoração aparecer antes de seguir.
    try {
      if (st.skip?.(doc)) { advance(); return; }
      if (st.done?.(get())) {
        if (st.hold && !heldAt) heldAt = Date.now();
        if (!st.hold || Date.now() - heldAt >= st.hold) { heldAt = 0; advance(); return; }
        hi?.classList?.remove("tour-hi"); box.hidden = true; arrow.hidden = true; return;
      }
    } catch { /* estado incompleto: tenta de novo */ }
    if (st.target && !hi?.isConnected) { hi = doc.querySelector?.(st.target); hi?.classList?.add("tour-hi"); }
    if (!hi) arrow.hidden = true;
    box.classList?.toggle?.("mini", !!st.quiet && !hi?.isConnected);
    place();
    aim();
  }, 400);
  draw();
  place();
  return { finish, get step() { return step; } };
}
