// Tutorial guiado para novos jogadores: um "treinador" flutuante que aponta o próximo passo
// e avança sozinho quando o jogador faz a ação. Não altera o estado do jogo; só lê.
import { gi } from "./gameicons.js";

const KEY = "planetfish-tour"; // progresso do tutorial (separado do save do jogo)
export const TOUR = [
  { icon: "fish", title: "Bem-vindo, pescador!", text: "Aqui você pesca pelo mundo, monta uma equipe com os peixes que pega e evolui sem pressa. Vamos dar os primeiros passos juntos.", next: "Começar" },
  { icon: "hook", title: "Vá para a pesca", text: "Toque em <b>Pescar</b> no menu.", target: '[data-tab="fish"]', done: (g) => g.tab === "fish" },
  { icon: "wave", title: "Ligue a pesca automática", text: "Toque em <b>▶ Pescar automático</b>. Seu pescador trabalha sozinho, até com o jogo fechado.", target: '#right [data-action="toggle"], #fab-auto', done: (g) => g.state.auto },
  { icon: "xp", title: "Paciência, é difícil!", text: "Peixes escapam muito. Quando um <b>fisgar</b>, aparece o botão <b>🎣 PUXAR!</b>: clique com o marcador na faixa verde para capturar (com VIP é automático). Toda briga dá XP e ouro.", done: (g) => g.state.caught >= 1 },
  { icon: "pass", title: "Missões do dia", text: "No painel à direita ficam as missões diárias. Complete e toque para coletar o prêmio.", target: ".quest-board", next: "Entendi" },
  { icon: "team", title: "Monte sua equipe", text: "Os peixes que você pesca podem entrar na sua <b>Equipe</b>: recrute, alimente com outros peixes, mande em missões e evolua. Abra <b>Equipe</b> no menu.", target: '[data-tab="aqua"]', done: (g) => g.tab === "aqua" },
  { icon: "arena", title: "Explore o mundo", text: "Ao subir de nível, novos pontos abrem no <b>Mapa</b> (do nível 1 ao 1500). Toque num <b>🎣 ponto da água</b> para escolher onde pescar; o ponto com <b>cardume</b> (bolhas) dá +0,01% de captura.", target: '[data-tab="map"]', next: "Legal" },
  { icon: "chat", title: "Você não está sozinho", text: "Use o <b>chat global</b> (balão no canto) para conversar com o mundo e com sua guilda.", target: "#chat-dock", next: "Bora pescar!" },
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
  const finish = () => { write({ step: TOUR.length, done: true }); hi?.classList?.remove("tour-hi"); clearInterval(timer); box.remove?.(); };
  function draw() {
    const st = TOUR[step];
    if (!st) return finish();
    hi?.classList?.remove("tour-hi");
    hi = st.target ? doc.querySelector?.(st.target) : null;
    hi?.classList?.add("tour-hi");
    box.innerHTML = `<div class="tour-ic">${gi(st.icon, 44)}</div><div class="tour-body"><small>${step + 1}/${TOUR.length}</small><b>${st.title}</b><p>${st.text}</p>
      <div class="tour-dots">${TOUR.map((_, i) => `<i class="${i < step ? "d" : i === step ? "n" : ""}"></i>`).join("")}</div>
      <div class="tour-act">${st.next ? `<button class="primary" data-tour="next">${st.next}</button>` : `<span class="tour-wait">${gi("target", 16)} faça a ação indicada</span>`}<button class="linkish" data-tour="skip">Pular tutorial</button></div></div>`;
  }
  // Fica sempre acima do menu inferior (nav e botões flutuantes), nunca por cima.
  function place() {
    const nav = doc.getElementById?.("nav"), h = globalThis.innerHeight || 0;
    const r = nav?.getBoundingClientRect?.();
    const gap = r && r.height && r.top > h / 2 ? Math.max(8, h - r.top + 8) : 8;
    if (box.style) box.style.bottom = gap + "px";
  }
  function advance() { step++; write({ step, done: false }); draw(); place(); }
  box.addEventListener?.("click", (e) => {
    const b = e.target.closest?.("[data-tour]");
    if (!b) return;
    if (b.dataset.tour === "next") advance();
    if (b.dataset.tour === "skip") finish();
  });
  // Não disputa a tela com login/onboarding: espera qualquer janela modal fechar.
  const blocked = () => [...(doc.querySelectorAll?.("dialog[open], #modal:not([hidden]), .onboarding") || [])].some((d) => d.offsetParent !== null || d.open);
  timer = setInterval(() => {
    if (blocked()) { box.hidden = true; return; }
    box.hidden = false;
    const st = TOUR[step];
    if (!st) return finish();
    try { if (st.done?.(get())) advance(); } catch { /* estado incompleto: tenta de novo */ }
    if (st.target && !hi?.isConnected) { hi = doc.querySelector?.(st.target); hi?.classList?.add("tour-hi"); }
    place();
  }, 700);
  draw();
  place();
  return { finish, get step() { return step; } };
}
