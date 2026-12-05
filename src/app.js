import { taxonomy } from "./taxonomy.js";
import { applyCommand, COMMANDS } from "./commands.js";
import { setServerMarket, setTradeView, setWithdrawView } from "./marketview.js";
import { focusDescriptor, restoreFocus, captureUi, restoreUi } from "./focus.js";
import { countryCode, eventPresentation } from "./hud.js";
import { environmentAt } from "./environment.js";
import { createSound } from "./audio.js";
import {
  configurePlan,
  startRun,
  stopRun,
  acceptContract,
  deliverContract,
  abandonContract,
  startExpedition,
  claimExpedition,
  abandonExpedition,
  craftItem,
  improveFacility,
  studyCapture,
  completeProject,
  claimMilestone,
  manageCapture,
  manageSelection,
  upgradeBoat,
  offlineLimit,
  availableTechnique,
  buyBait,
  autoStart,
  quickConfigure,
  speciesRoute,
} from "./journey.js";
import { contracts, expeditions, boats } from "./content.js";
import {
  featureView,
  workshopExtras,
  sessionSidebar,
  guidanceView,
  reportView,
  reasons,
  boatView,
  setPlanDraft,
} from "./views.js";
import { acquireLease, renewLease, releaseLease } from "./lease.js";
import { icon, pix, costChips } from "./icons.js";
import { gradeBadge, gradeOf } from "./quality.js";
import { seasonAt, pets, petLevelCost, PET_MAX, adoptPet, levelPet, petBonus } from "./seasons.js";
import { interiorScene } from "./interiors.js";
import { furniture, plaqueSlots, buyFurniture, toggleFurniture } from "./decor.js";
import { mountTrophy, removeTrophy, trophySlots, isRecordTrophy, trophyGrade } from "./trophies.js";
import { lang, setLang, translateTree, setFishNames, t } from "./i18n.js";
import { fishEn } from "./fish-en.js";
import { feedbackForm, sendFeedback } from "./feedback.js";
import { automationPanel, capturesPanel, fieldPanel, worldMapView, sellCounter, questBoard, achievementsView, bossesView, bossBar } from "./panels.js";
import { bossUnlocked } from "./bosses.js";
import { claimQuest, checkAchievements, tierNames } from "./progress.js";
import { sellSpecies, sellUpToGrade, tradeForFragment, gemShop, buyWithGems } from "./market.js";
import { analyzeArea } from "./analyser.js";
import { cloudReady, cloudToken, cloudAuth, cloudPush, cloudPull, cloudLogout, cloudWallet, cloudCheckout, cloudBuy, cloudMe, cloudCompleteProfile, cloudGame, cloudCmd, cloudMarket, cloudTrade, cloudCryptoCheckout, cloudWithdrawInfo, cloudWithdraw, cloudTradeList, cloudTradeBuy, cloudTradeCancel, onlineMode, setOnlineMode, guestChosen, setGuest, cloudForgot, cloudDeleteAccount } from "./cloud.js";
import { ageFrom, validEmail, validUsername, validPassword, MIN_AGE } from "./account.js";
import { setWalletView, shopItems } from "./premium.js";
import { bagUi, filteredBag } from "./bagview.js";
import { screenContent } from "./screens.js";
import { eventAt, clock } from "./events.js";
import { openBox, equipRod, buySanctuary } from "./relics.js";
import { cupStatus, claimCupTier, cupRewards } from "./cup.js";
import { preloadArt, fishThumb } from "./art.js";
import { areas, fish, recipes, buildings, regions, regionOf, geo } from "./data.js";
import {
  level,
  power,
  capacity,
  cycleSeconds,
  catchFish,
  upgrade,
  unlock,
  travel,
  sell,
  release,
  missions,
  buy,
  improveHome,
  improveDock,
  buildBoat,
  claimMission,
  claimTournament,
  categories,
  syncDaily,
  dailyEvent,
  specialize,
  offline,
  advanceSimulation,
} from "./engine.js";
import { load, persist, restore, BACKUP_KEY } from "./persistence.js";
import { startScene, readVisuals } from "./scene.js";
const $ = (id) => document.getElementById(id);
let storage;
try {
  storage = globalThis.localStorage;
} catch {}
const artLoading = preloadArt();
artLoading.then((ready) => {
  const label = document.getElementById("art-status");
  if (label)
    label.textContent = ready
      ? "Arte carregada"
      : "Arte indisponível · verifique os arquivos locais";
});
const visualPreferences = readVisuals(storage);
const leaseOwner =
  globalThis.crypto?.randomUUID?.() ||
  Date.now() + "-" + (globalThis.performance?.now?.() || 0);
const initialLease = acquireLease(storage, leaseOwner);
let audioPreferences = { enabled: false, volume: 0.35 };
try {
  const raw = JSON.parse(storage?.getItem("amazonia-audio-v1") || "null");
  if (raw && typeof raw.enabled === "boolean" && Number.isFinite(raw.volume))
    audioPreferences = raw;
} catch {}
const sound = createSound(audioPreferences);
// Modo online: o save local (amazonia-v1) fica intocado; o estado do jogo vem do servidor.
const startOnline = onlineMode();
const initial = load(storage, Date.now(), Math.random, {
  readOnly: !initialLease.owned || startOnline,
});
let state = initial.state,
  report = initial.report,
  tab = initial.state.auto ? "fish" : "town",
  worldMode = initial.state.auto ? "fish" : "town",
  phase = 0,
  lastResult = null,
  resultSeq = 0,
  tick = 0,
  logs = initial.notice ? [initial.notice] : [],
  storageOK = initial.ok,
  sessionConflict = !initialLease.owned,
  bagFilter = "all",
  runtimeLast = Math.max(Date.now(), state.last);
if (sessionConflict) state.auto = false;
const phases = [
  "Lançando a linha",
  "Aguardando o movimento",
  "Peixe na isca",
  "Disputando a captura",
  "Recolhendo a linha",
];
const fmt = (n) => Math.floor(n).toLocaleString("pt-BR");
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function toast(s) {
  $("toast").textContent = t(s);
  $("toast").style.display = "block";
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($("toast").style.display = "none"), 3500);
}
function ownsSession() {
  if (sessionConflict) return false;
  if (!renewLease(storage, leaseOwner).owned) {
    sessionConflict = true;
    state.auto = false;
    toast("Outra aba assumiu a jornada. Recarregue quando ela encerrar.");
    return false;
  }
  return true;
}
function settle(now = Date.now()) {
  if (online.on) {
    if (online.ready && state.auto) {
      tick = Math.min(cycleSeconds(state), online.carry + (now - online.syncAt) / 1000);
      phase = Math.min(4, Math.floor(tick / (cycleSeconds(state) / 5)));
    }
    return null;
  }
  if (sessionConflict) return null;
  const active = state.auto,
    delta = advanceSimulation(state, now, Math.random, {
      away: now - runtimeLast > 5000,
    });
  tick = state.run.carryMs / 1000;
  phase = Math.min(4, Math.floor(tick / (cycleSeconds(state) / 5)));
  handleResults(delta.results, delta.attempts, active, now);
  return delta;
}
function handleResults(results, attempts, active, now) {
  for (const c of results) {
    if (attempts <= 2) sound.play(c.escaped ? "escape" : "capture");
    lastResult = { ...c, seq: ++resultSeq };
    if (c.boss?.defeated) {
      const el = $("levelup");
      toast(`⚔ Lendário derrotado! +${c.boss.reward.gems} pérolas · +${c.boss.reward.coins} ouro`);
      if (el?.classList) {
        el.innerHTML = `<small>LENDÁRIO DERROTADO</small><b>⚔</b><span>+${c.boss.reward.gems} pérolas · +${c.boss.reward.coins} ouro</span>`;
        el.classList.remove("show");
        void el.offsetWidth;
        el.classList.add("show");
      }
    }
    const lvNow = level(state);
    if (lvNow > shownLevel) {
      shownLevel = lvNow;
      levelUp(lvNow);
    }
    recent.unshift(c);
    recent.length = Math.min(recent.length, 8);
    log(
      c.escaped
        ? c.name + " escapou."
        : c.name +
            " · " +
            c.weight +
            " kg · nota " +
            (c.grade || gradeOf(c.id, c.weight).id) +
            " · " +
            ({ keep: "guardado", sell: "vendido", release: "solto" }[c.route] ||
              "registrado"),
    );
  }
  if (now - runtimeLast > 5000 && attempts)
    log(
      "Retomada: " + attempts + " tentativas",
    );
  runtimeLast = Math.max(runtimeLast, now);
  if (active && !state.auto) {
    sound.play("complete");
    log(reasons[state.run.report.reason] || "Rotina encerrada");
    // Estilo idle: ao parar, continua no mapa; o motivo aparece no painel de automações.
    toast(reasons[state.run.report.reason] || "Rotina encerrada");
  }
}
function save() {
  if (online.on) return; // nunca grava o estado do servidor no save local
  if (!ownsSession()) return;
  settle();
  storageOK = persist(storage, state);
  if (!storageOK) toast("Armazenamento indisponível. Exporte seu progresso.");
}
let modalReturn = null, windowReturn = null, returnAfterRender = false;
function modal(html) {
  modalReturn = focusDescriptor(document.activeElement);
  $("modal-content").innerHTML = html;
  translateTree($("modal-content"));
  const heading = $("modal-content").querySelector?.("h2");
  if (heading) {
    heading.id = "modal-title";
    $("modal").setAttribute("aria-labelledby", "modal-title");
  }
  $("modal").showModal();
}
function log(s) {
  logs.unshift(s);
  logs = logs.slice(0, 8);
}
const online = { on: startOnline, ready: false, syncAt: 0, carry: 0, busy: false };
// Aplica o estado devolvido pelo servidor (fonte da verdade) e mostra as capturas que ele simulou.
function applyServer(view) {
  if (!view?.state) return;
  const wasAuto = state.auto;
  state = view.state;
  online.ready = true;
  online.syncAt = Date.now();
  online.carry = (state.run?.carryMs || 0) / 1000;
  runtimeLast = online.syncAt;
  handleResults(view.results || [], view.attempts || 0, wasAuto, online.syncAt);
}
async function onlinePoll() {
  if (!online.on || online.busy) return;
  online.busy = true;
  const r = await cloudGame();
  online.busy = false;
  if (r.status === 200) {
    applyServer(r.json);
    render();
  } else if (r.status === 403 && /perfil/.test(r.json.error || "")) {
    if (!document.querySelector("#cloud-complete")) $("settings").onclick();
  } else if (r.status === 401 || r.status === 403) {
    toast(r.json.error || "Sessão online encerrada. Entre de novo.");
    cloudLogout();
    location.reload();
  } else if (!online.ready) toast("Servidor indisponível. Tentando de novo…");
}
async function onlineCommand(a, id, args) {
  const r = await cloudCmd([{ a, id, args }]);
  if (r.status !== 200) return toast(r.json.error || "Sem conexão com o servidor.");
  applyServer(r.json);
  contentDirty = true;
  afterCommand(r.json.outcomes?.[0]);
  render();
  if (a.startsWith("market-")) refreshMarket();
}
function leaveOnline() {
  setOnlineMode(false);
  location.reload();
}
// Executa um comando econômico. Local: aplica no estado do navegador. Online: o servidor decide e devolve o estado.
function runCommand(a, id = "", args = null) {
  if (online.on) {
    onlineCommand(a, id, args);
    return null;
  }
  const res = applyCommand(state, a, id, args, Date.now());
  afterCommand(res);
  return res;
}
function afterCommand(res) {
  if (!res) return;
  if (res.msg) toast(res.msg);
  if (res.go === "fish") {
    tab = "fish";
    worldMode = "fish";
    tick = 0;
  } else if (res.go === "afk") navigate("afk");
}
function act(action) {
  contentDirty = true;
  if (!ownsSession()) {
    toast("Jornada ativa em outra aba. Recarregue esta página para retomar.");
    return;
  }
  settle();
  action();
  save();
  render();
}
function button(text, action, disabled = false) {
  return `<button data-action="${action}" ${disabled ? "disabled" : ""}>${text}</button>`;
}
let analysisArea = null;
let contentDirty = true;
let lastWindowTab = "";
let catalogRegion = null;
let shownLevel = 0;
function levelUp(lv) {
  const el = $("levelup");
  if (!el || !el.classList) return;
  el.innerHTML = `<small>SUBIU DE NÍVEL</small><b>${lv}</b><span>Novos locais e técnicas podem ter sido liberados</span>`;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  sound.play?.("capture");
}
const windowTitles = {
  map: "MAPA DA BACIA", achievements: "CONQUISTAS", bag: "MOCHILA", catalog: "CATÁLOGO", research: "CASA DA CIÊNCIA", activities: "ATIVIDADES",
  afk: "AUTOMAÇÃO AVANÇADA", report: "RELATÓRIO", market: "MERCADO DA ROSA", workshop: "OFICINA DO BENTO",
  guild: "ASSOCIAÇÃO", home: "MINHA CASA", shipyard: "ESTALEIRO",
};
// Janelas de menu flutuam sobre o mundo (como na referência); vila e pesca ficam abaixo dele.
function placeWindow(win) {
  const el = $("content"),
    center = el?.closest?.(".center");
  if (!el || !center) return;
  center.classList.toggle("window-open", win);
  document.body.classList.toggle("in-window", win);
  el.classList.toggle("bag-window", win && tab === "bag");
  el.style.top = "";
  el.style.height = "";
}
const recent = [];
let fieldCache = { key: "", value: null };
function fieldAnalysis() {
  const key = [state.area, JSON.stringify(state.gear), level(state), state.plan.technique, state.relics?.equipped, state.research.ranks?.[state.area]].join("|");
  if (fieldCache.key !== key)
    fieldCache = { key, value: analyzeArea(state, state.area, Math.max(Date.now(), state.last)) };
  return fieldCache.value;
}
async function refreshMarket() {
  if (!online.on) return;
  const [r, t, wd] = await Promise.all([cloudMarket(), cloudTrade(), cloudWithdrawInfo()]);
  if (r.status === 200) setServerMarket(r.json);
  if (t.status === 200) setTradeView(t.json);
  if (wd.status === 200) setWithdrawView(wd.json);
  contentDirty = true;
  render();
}
async function tradeAction(a, id) {
  let r;
  if (a === "trade-list") {
    const price = Number($("tp-" + id)?.value);
    if (!Number.isInteger(price) || price < 1) return toast("Informe o preço em diamantes (número inteiro).");
    r = await cloudTradeList(decodeURIComponent(id), price);
  } else if (a === "trade-buy") {
    const [listing, price] = id.split("~");
    r = await cloudTradeBuy(listing, Number(price));
  } else r = await cloudTradeCancel(id);
  if (r.status !== 200) return toast(r.json.error || "Sem conexão com o servidor.");
  if (r.json.state) applyServer({ state: r.json.state });
  toast(a === "trade-list" ? "Peixe anunciado." : a === "trade-buy" ? "Compra concluída: o peixe está na sua mochila." : "Anúncio cancelado: o peixe voltou para a mochila.");
  refreshWallet();
  refreshMarket();
}
function navigate(to) {
  if (to === "market") refreshMarket();
  if (["town", "fish"].includes(tab)) windowReturn = focusDescriptor(document.activeElement);
  tab = to;
  contentDirty = true;
  if (to === "town" || buildings.some(([id]) => id === to)) worldMode = "town";
  if (to === "fish") {
    worldMode = "fish";
    // Entrar no mapa de pesca já liga a rotina automática.
    if (online.on) {
      if (!state.auto && online.ready) runCommand("autostart");
    } else if (!state.auto && ownsSession()) {
      settle();
      if (autoStart(state, Date.now())) save();
    }
  }
  render();
  revealContent();
}
// Abas de gestão renderizam abaixo do mundo: leve o foco até elas para a ação ter resposta visível.
function revealContent() {
  const el = $("content");
  if (!el || tab === "town" || tab === "fish" || typeof el.scrollIntoView !== "function") return;
  el.setAttribute("tabindex", "-1");
  el.focus?.({ preventScroll: true });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
function announceAchievements() {
  if (!ownsSession?.()) return;
  for (const { a, tier } of checkAchievements(state)) {
    const el = $("levelup");
    toast(`🏅 Conquista: ${a.name} · ${tierNames[tier]}`);
    if (el?.classList) {
      el.innerHTML = `<small>CONQUISTA · ${tierNames[tier].toUpperCase()}</small><b>🏅</b><span>${a.name}</span>`;
      el.classList.remove("show");
      void el.offsetWidth;
      el.classList.add("show");
    }
  }
}
function render() {
  announceAchievements();
  syncDaily(state, Math.max(Date.now(), state.last));
  let lv = level(state);
  const environment = environmentAt(
    Math.max(Date.now(), state.last),
    state.area,
  );
  $("weather").textContent =
    environment.name + " · " + String(environment.hour).padStart(2, "0") + "h";
  $("nav").innerHTML = [
    ["town", "Vila"],
    ["fish", "Pescar"],
    ["map", "Mapa"],
    ["bag", "Mochila"],
    ["catalog", "Catálogo"],
    ["activities", "Atividades"],
  ]
    .map(
      ([id, name]) =>
        `<button data-tab="${id}" class="${tab === id ? "active" : ""}">${icon(id === "fish" ? "rod" : id === "catalog" ? "book" : id === "afk" ? "reel" : id === "activities" ? "guild" : id)}<span>${name}</span></button>`,
    )
    .join("");
  $("profile").innerHTML =
    `<div class="rail">${[["bag", "Mochila", "bag"], ["market", "Vender", "coin"], ["map", "Mapa", "map"], ["achievements", "Conquistas", "trophy"]].map(([act, label, ic]) => `<button data-action="${act}" title="${label}">${icon(ic)}<span>${label}</span></button>`).join("")}</div><section><div class="section-title">SEU DIÁRIO DE VIAGEM</div><div class="avatar-art"><span class="fisher-avatar" role="img" aria-label="Pescador ribeirinho com chapéu de palha"></span></div><div class="name">${escape(state.name)}</div><center><small>Pescador · nível ${lv}</small></center><div class="bar"><i style="width:${((state.xp - 35 * (lv - 1) ** 2) / (35 * lv ** 2 - 35 * (lv - 1) ** 2)) * 100}%"></i></div><small>${fmt(state.xp)} XP · próximo ${35 * lv ** 2}</small><div class="wallet"><span title="Ouro">${pix("coin")}<b>${fmt(state.coins)}</b></span><span title="Pérolas (ganhas jogando)">${pix("fragment", "pearl")}<b>${fmt(state.wallet?.gems || 0)}</b></span><span title="Gema azul (Pix, em breve)">${pix("fragment", "blue")}<b>${fmt(state.wallet?.blue || 0)}</b></span><span title="Gema rosa (troca entre jogadores, em breve)">${pix("fragment", "pink")}<b>${fmt(state.wallet?.pink || 0)}</b></span></div><div class="stat"><span>Espécies</span><b>${Object.keys(state.records).length}/${fish.length}</b></div><div class="stat"><span>Capturas</span><b>${state.caught}</b></div></section>${fieldPanel(state, fieldAnalysis())}<section><div class="section-title">EQUIPAMENTO ATIVO</div>${recipes.map((r) => `<div class="gear-row"><span>${icon(r.id)}</span><div><b>${r.name} de ${state.gear[r.id] > 3 ? "expedição" : "iniciação"}</b><small>Nível ${state.gear[r.id]} · ${r.mat}</small></div></div>`).join("")}<div class="stat"><small>Conjunto equilibrado</small><b>${power(state).toFixed(1)}</b></div>${button("Abrir oficina", "workshop")}</section>`;
  $("eyebrow").textContent =
    worldMode === "town" ? "VILA RIBEIRINHA" : `${countryCode(geo[state.area].flag)} · ${geo[state.area].country.toUpperCase()} · ${geo[state.area].biome.toUpperCase()}`;
  $("location").textContent =
    worldMode === "town" ? "Porto das Águas" : areas[state.area][0];
  $("scene-label").textContent =
    worldMode === "town"
      ? "Visite os prédios ou siga pelo cais."
      : state.auto
        ? phases[phase]
        : "O rio espera por você.";
  $("controls").innerHTML =
    `<div class="progress"><small id="cycle-status">${state.auto ? phases[phase] : "Pesca automática • ciclo de " + cycleSeconds(state) + " segundos"}</small><div class="bar"><i id="cycle-bar" style="width:${(tick / cycleSeconds(state)) * 100}%"></i></div></div>${button("Trocar de mapa", "map")}`;
  const win = !["town", "fish"].includes(tab);
  // Janelas abertas não são redesenhadas a cada captura (evita botões "pulando" e perda de rolagem).
  const sameWindow = win && lastWindowTab === tab;
  const keep = sameWindow && !contentDirty;
  const scrollState = sameWindow ? [...(document.querySelectorAll?.("#content .win-body, #content .bag-grid2, #content .bag-detail") || [])].map(el => ({ className: el.className, top: el.scrollTop })) : [];
  const active = document.activeElement;
  const activeControl = sameWindow && active?.closest?.("#content") ? focusDescriptor(active) : null;
  const contentUi = sameWindow && !keep ? captureUi($("content")) : null;
  lastWindowTab = tab;
  contentDirty = false;
  if (!keep) $("content").innerHTML =
    (win
      ? `<div class="win-head"><b>${windowTitles[tab] || "Menu"}</b><button data-action="close-window" aria-label="Fechar janela">✕</button></div>`
      : "") + `<div class="win-body">${interiorScene(tab, pix)}${content()}</div>`;
  if (!keep) {
    for (const old of scrollState) {
      const el = document.querySelector?.("#content ." + old.className.split(" ")[0]);
      if (el) el.scrollTop = old.top;
    }
    restoreFocus(document, activeControl);
  }
  placeWindow(win);
  $("content").setAttribute("role", "region");
  $("content").setAttribute("aria-label", t(windowTitles[tab] || "Mundo"));
  updateEvent();
  updateWorldLog();
  const rightUi = captureUi($("right")),
    rightFocus = active?.closest?.("#right") ? focusDescriptor(active) : null;
  $("right").innerHTML = questBoard(state, Math.max(Date.now(), state.last)) + automationPanel(state) + capturesPanel(state, recent, logs.filter((x) => !/ · nota /.test(x) && !/ escapou\.$/.test(x)).slice(0, 3).map(escape));
  for (const id of ["nav", "profile", "right", "content", "controls", "scene-label", "eyebrow", "location", "weather", "levelup", "world"]) translateTree($(id));
  // O04: restaurar depois da tradução para que chaves de texto (resumos) coincidam no idioma atual.
  restoreUi($("content"), contentUi);
  restoreUi($("right"), rightUi && { ...rightUi, fields: [] });
  if (rightFocus) restoreFocus(document, rightFocus);
  translateTree(document.querySelector?.(".world-toolbar"));
  translateTree(document.querySelector?.("header"));
  translateTree(document.querySelector?.("footer"));
  document.querySelectorAll?.("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  if (returnAfterRender) { restoreFocus(document, windowReturn); returnAfterRender = false; }
}
// Registro curto sobre o mundo (como o log de combate da referência): últimas 4 tentativas.
function updateWorldLog() {
  const el = $("world-log");
  if (!el) return;
  queueMicrotask?.(() => translateTree(el));
  el.innerHTML = recent
    .slice(0, 4)
    .reverse()
    .map((c) =>
      c.escaped
        ? `<div class="miss">${escape(c.name)} escapou e sumiu na água</div>`
        : `<div class="${c.grade === "S" ? "s" : ""}">${escape(fish[c.id].name)} ${c.weight} kg · nota ${c.grade || "?"} · +${c.xpGain || 0} XP${c.golden ? " · ✦ DOURADO!" : ""}${c.boss ? " · ⚔ " + c.boss.dmg : ""}${c.route === "sell" ? " · vendido" : c.route === "release" ? " · solto" : " · guardado"}${c.fragment ? " · ◆ fragmento" : ""}${c.gems ? " · +" + c.gems + " gema" + (c.gems > 1 ? "s" : "") : ""}</div>`,
    )
    .join("");
}
function updateBossBar() {
  const el = $("boss-bar");
  if (!el) return;
  const html = bossBar(state);
  el.innerHTML = html;
  el.hidden = !html;
}
function updateEvent() {
  updateBossBar();
  const el = $("event-banner");
  if (!el) return;
  const info = eventPresentation(Math.max(Date.now(), state.last), t);
  el.className = info.active ? "active" : info.season ? "season" : "";
  el.textContent = info.label;
  el.setAttribute("title", [info.title, ...info.details].join("\n"));
  el.setAttribute("aria-label", `${info.title}. ${info.details.join(". ")}. ${t("Ver detalhes do evento")}`);
  el.onclick = () => modal(`<h2>${escape(info.title)}</h2>${info.details.map(d => `<p>${escape(d)}</p>`).join("")}`);
}
function updateProgress() {
  updateEvent();
  $("cycle-status").textContent = t(phases[phase]);
  $("cycle-bar").style.width = (tick / cycleSeconds(state)) * 100 + "%";
  if (worldMode !== "town") $("scene-label").textContent = phases[phase];
}
function content() {
  return screenContent({ state, tab, analysisArea, catalogRegion, bagFilter, button, escape, fmt, online: online.on });
}
document.addEventListener("click", (e) => {
  const lb = e.target.closest("[data-lang]");
  if (lb?.dataset?.lang && typeof location !== "undefined") {
    save();
    setLang(lb.dataset.lang);
    location.reload();
    return;
  }
  let el = e.target.closest("[data-tab],[data-action]");
  if (!el || el.disabled) return;
  sound.unlock();
  if (el.dataset.tab) return navigate(el.dataset.tab);
  let [a, id] = el.dataset.action.split(":");
  if (a.startsWith("dia-")) return premiumAction(a, id, el);
  if (a.startsWith("trade-")) return tradeAction(a, id || "");
  if (a === "jump") {
    const t = document.querySelector?.(id);
    t?.scrollIntoView?.({ behavior: globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
    t?.classList?.add("flash-target");
    setTimeout(() => t?.classList?.remove("flash-target"), 1200);
    return;
  }
  act(() => {
    switch (a) {
      case "bag-filter":
        bagFilter = id;
        break;
      case "analyze":
        analysisArea = +id;
        break;
      case "prep-species": {
        const rt = speciesRoute(state, +id);
        if (rt.ok) {
          setPlanDraft({ area: rt.area, target: rt.target });
          toast("Rascunho pronto. Revise e salve o plano.");
          navigate("afk");
        } else toast(rt.reasons[0]);
        break;
      }
      case "catalog-back":
        setPlanDraft(null);
        navigate("catalog");
        break;
      case "catalog-region":
        catalogRegion = +id;
        break;
      case "bag-pick": {
        const uid = decodeURIComponent(id);
        bagUi.focus = uid;
        bagUi.selected.has(uid) ? bagUi.selected.delete(uid) : bagUi.selected.add(uid);
        break;
      }
      case "bag-reset":
        Object.assign(bagUi, {q:"", grade:"", prot:"", region:"", sort:"recent"});
        break;
      case "bag-grade":
        bagUi.grade = id || "";
        break;
      case "bag-prot":
        bagUi.prot = id || "";
        break;
      case "bulk": {
        if (id === "none") bagUi.selected.clear();
        if (id === "all") for (const x of filteredBag(state, bagUi)) bagUi.selected.add(x.c.uid);
        if (["sell", "release", "protect", "unprotect"].includes(id)) {
          runCommand("bulk", id, { uids: [...bagUi.selected] });
          if (id === "sell" || id === "release") bagUi.selected.clear();
        }
        break;
      }
      case "close-window":
        tab = worldMode === "town" ? "town" : "fish";
        returnAfterRender = true;
        break;
      default:
        if (COMMANDS.has(a)) {
          runCommand(a, id || "");
          break;
        }
        navigate(a);
    }
  });
});
// Painel de automações: selects e chaves aplicam ao vivo, sem pausar a sessão.
// Filtros da mochila (busca, ordenação, região).
document.addEventListener("input", (e) => {
  const k = e.target.dataset?.bag;
  if (k !== "q") return;
  bagUi.q = e.target.value;
  contentDirty = true;
  render();
  const el = $("bag-q");
  if (el?.focus) {
    el.focus();
    el.setSelectionRange?.(el.value.length, el.value.length);
  }
});
document.addEventListener("change", (e) => {
  const bk = e.target.dataset?.bag;
  if (bk === "sort" || bk === "region") {
    bagUi[bk] = e.target.value;
    contentDirty = true;
    render();
    return;
  }
  const key = e.target.dataset?.auto;
  if (!key) return;
  const value =
    e.target.type === "checkbox"
      ? e.target.checked
      : key === "target"
        ? Number(e.target.value)
        : e.target.value;
  act(() => {
    const res = runCommand("auto", "", { [key]: value });
    if (res && !res.ok) toast("Opção indisponível agora.");
  });
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "plan-form") return;
  e.preventDefault();
  const patch = {};
  for (const key of ["mode", "technique", "bait", "action"])
    patch[key] = $("plan-" + key).value;
  for (const key of [
    "area",
    "target",
    "spendLimit",
    "reserveCoins",
    "stopAfter",
  ])
    patch[key] = Number($("plan-" + key).value);
  for (const key of [
    "protectNew",
    "protectRecords",
    "protectRare",
    "autoBuy",
    "stopOnFull",
    "returnOnStop",
    "autoObjectives",
  ])
    patch[key] = $("plan-" + key).checked;
  act(() => {
    const res = runCommand("plan", "", patch);
    if (!res || res.ok) {
      setPlanDraft(null);
      tick = 0;
      phase = 0;
    }
  });
});
document.addEventListener("change", (e) => {
  if (e.target.id === "plan-area") {
    $("plan-target").innerHTML =
      '<option value="-1">Qualquer espécie</option>' +
      fish
        .filter((f) => f.area === Number(e.target.value))
        .map((f) => '<option value="' + f.id + '">' + f.name + "</option>")
        .join("");
    $("plan-target").value = "-1";
  }
});
setFishNames(new Map(Object.entries(fishEn)));
setLang(lang);
if ($("feedback"))
  $("feedback").onclick = () => {
    modal(feedbackForm(lang));
    $("feedback-form").onsubmit = async (e) => {
      e.preventDefault();
      $("feedback-status").textContent = lang === "en" ? "Sending…" : "Enviando…";
      const r = await sendFeedback(e.target, { version: document.querySelector?.('meta[name="build"]')?.content || "dev", lang });
      $("feedback-status").textContent = r.ok ? (lang === "en" ? "Thank you! Sent." : "Obrigado! Enviado.") : lang === "en" ? "Could not send. Try again later." : "Não foi possível enviar. Tente mais tarde.";
      if (r.ok) e.target.reset();
    };
  };
$("close").onclick = () => {
  if (!state.tutorial && online.on) runCommand("tutorial");
  state.tutorial = true;
  save();
  $("modal").close();
  restoreFocus(document, modalReturn);
};
$("modal").onclose = () => {
  if (!state.tutorial) { if (online.on) runCommand("tutorial"); state.tutorial = true; save(); }
  restoreFocus(document, modalReturn);
};
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || $("modal").open || ["town", "fish"].includes(tab)) return;
  e.preventDefault();
  act(() => { tab = worldMode === "town" ? "town" : "fish"; returnAfterRender = true; });
});
addEventListener("pageshow", e => {
  // A bfcache page has released its lease; reload through validated persistence.
  if (e.persisted && typeof location !== "undefined") location.reload();
});
function accountForms() {
  return `<div class="account-forms"><form class="acct" onsubmit="return false"><h4>Entrar</h4><label>E-mail ou usuário <input id="login-id" maxlength="120" autocomplete="username"></label><label>Senha <input id="login-pass" type="password" maxlength="200" autocomplete="current-password"></label><button id="cloud-login" class="primary">Entrar</button> <button id="cloud-forgot" type="button" class="linkish">Esqueci a senha</button></form><form class="acct" onsubmit="return false"><h4>Criar conta</h4><label>Nome de usuário <input id="reg-user" maxlength="20" autocomplete="username" placeholder="3 a 20: letras, números, _ ."></label><label>E-mail <input id="reg-email" type="email" maxlength="120" autocomplete="email"></label><label>Data de nascimento <input id="reg-birth" type="date"></label><label>Senha <input id="reg-pass" type="password" maxlength="200" autocomplete="new-password" placeholder="8+ com letras e números"></label><label>Confirmar senha <input id="reg-pass2" type="password" maxlength="200" autocomplete="new-password"></label><label class="check"><input id="reg-terms" type="checkbox"> Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a>. Contas a partir de ${MIN_AGE} anos; compras só para maiores de 18.</label><button id="cloud-register">Criar conta</button></form></div>`;
}
function bindAccountForms(cs) {
  const enter = () => {
    setOnlineMode(true);
    location.reload();
  };
  if ($("cloud-login"))
    $("cloud-login").onclick = async () => {
      const r = await cloudAuth("login", { login: $("login-id").value.trim(), password: $("login-pass").value });
      cs(r.status === 200 ? "Conectado. Entrando no jogo online…" : r.json.error || "Falha na conexão.");
      if (r.status === 200) enter();
    };
  if ($("cloud-forgot"))
    $("cloud-forgot").onclick = async () => {
      const id = $("login-id").value.trim();
      if (!id) return cs("Digite seu e-mail ou usuário no campo acima e toque de novo em Esqueci a senha.");
      const r = await cloudForgot(id);
      cs(r.status === 200 ? "Se houver conta com esses dados, enviamos um link para o e-mail cadastrado (veja também o spam)." : r.json.error || "Falha ao pedir o link.");
    };
  if ($("cloud-register"))
    $("cloud-register").onclick = async () => {
      const v = (id) => $(id).value;
      const pw = v("reg-pass"),
        err = !validEmail(v("reg-email")) ? "E-mail inválido."
          : !validUsername(v("reg-user")) ? "Usuário: 3 a 20 letras, números, _ ou ."
          : validPassword(pw) ? "A " + validPassword(pw) + "."
          : pw !== v("reg-pass2") ? "As senhas não conferem."
          : ageFrom(v("reg-birth")) === null ? "Informe a data de nascimento."
          : ageFrom(v("reg-birth")) < MIN_AGE ? `Contas online são para maiores de ${MIN_AGE} anos. Você pode continuar jogando sem conta.`
          : !$("reg-terms").checked ? "Aceite os termos para criar a conta." : "";
      if (err) return cs(err);
      const r = await cloudAuth("register", { email: v("reg-email").trim(), username: v("reg-user"), password: pw, birthDate: v("reg-birth"), acceptTerms: true });
      cs(r.status === 200 ? "Conta criada. Bem-vindo, " + r.json.profile.username + "!" : r.json.error || "Falha ao criar conta.");
      if (r.status === 200) enter();
    };
}
$("settings").onclick = () => {
  save();
  modal(
    `<h2>Seu diário de viagem</h2><p>Salvamento automático ${storageOK ? "ativo" : "indisponível"}. Exporte uma cópia para proteger seu progresso.</p><label>Nome <input id="name" maxlength="30" value="${escape(state.name)}"></label><p><button id="rename">Alterar nome</button> <button id="export">Exportar save</button> <button id="backup" ${online.on ? "disabled" : ""}>Restaurar backup</button></p><label>Importar save <input id="import" type="file" accept=".json" ${online.on ? "disabled" : ""}></label><h3>☁ Conta na nuvem</h3>${
      !cloudReady()
        ? '<p class="muted">Em breve: salvar o progresso numa conta e jogar em vários aparelhos. O servidor ainda não está no ar.</p>'
        : cloudToken()
          ? '<p id="cloud-profile" class="muted">Carregando conta…</p><div id="cloud-complete"></div>' + (online.on
            ? '<p class="notice">Você está no <b>modo online</b>: o servidor guarda e calcula seu progresso. O save local deste navegador fica separado e intocado.</p><p><button id="online-leave">Voltar ao jogo local</button> <button id="cloud-logout">Sair da conta</button></p><details><summary>Excluir conta</summary><p class="muted">Apaga conta, progresso online e diamantes (sem reembolso, salvo o direito de 7 dias dos Termos). Registros de pagamento ficam guardados anonimizados pelo prazo legal.</p><p><label>Senha <input id="del-pass" type="password" maxlength="200" autocomplete="current-password"></label> <button id="cloud-delete">Excluir definitivamente</button></p></details>'
            : '<p><button id="online-enter" class="primary">Jogar online</button> <small class="muted">Começa um progresso novo no servidor (necessário para mercado e trocas). Seu jogo local continua salvo aqui.</small></p><p><button id="cloud-push">Enviar save local para a nuvem</button> <button id="cloud-pull">Baixar save local da nuvem</button> <button id="cloud-logout">Sair</button></p>')
          : accountForms()
    }<p id="cloud-status" class="muted"></p><p>Arte própria do projeto. Dados biológicos e equilíbrio são provisórios.</p>`,
  );
  $("rename").onclick = () => {
    if (sessionConflict) return;
    act(() => runCommand("rename", "", { name: $("name").value }));
  };
  $("export").onclick = () => {
    save();
    let url = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
    );
    let a = document.createElement("a");
    a.href = url;
    a.download = "amazonia-idle-save.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  $("backup").onclick = () => {
    if (online.on) return;
    try {
      if (sessionConflict) return;
      state = restore(storage?.getItem(BACKUP_KEY), state, storage);
      runtimeLast = state.last;
      tick = 0;
      save();
      render();
      toast("Backup restaurado");
    } catch (e) {
      toast("Backup indisponível: " + e.message);
    }
  };
  const cs = (m) => $("cloud-status") && ($("cloud-status").textContent = m);
  bindAccountForms(cs);
  if ($("cloud-profile"))
    cloudMe().then((r) => {
      if (r.status !== 200) return ($("cloud-profile").textContent = r.status === 401 ? "Sessão expirada: saia e entre de novo." : "Conta indisponível agora.");
      const p = r.json;
      $("cloud-profile").textContent = `Conectado como ${p.username || "(sem usuário)"} · ${p.email}${p.age !== null ? " · " + p.age + " anos" : ""}${p.age !== null && !p.adult ? " · compras bloqueadas (menor de 18)" : ""}`;
      if (!p.complete && $("cloud-complete")) {
        $("cloud-complete").innerHTML = `<p class="notice">Complete seu perfil (uma vez só):</p><p><label>Nome de usuário <input id="fix-user" maxlength="20" autocomplete="username"></label> <label>Nascimento <input id="fix-birth" type="date"></label> <button id="fix-save">Salvar perfil</button></p>`;
        $("fix-save").onclick = async () => {
          const u = await cloudCompleteProfile($("fix-user").value, $("fix-birth").value);
          cs(u.status === 200 ? "Perfil completo." : u.json.error || "Falha.");
          if (u.status === 200) $("settings").onclick();
        };
      }
    });
  if ($("online-enter"))
    $("online-enter").onclick = () => {
      save();
      setOnlineMode(true);
      location.reload();
    };
  if ($("online-leave")) $("online-leave").onclick = leaveOnline;
  if ($("cloud-delete"))
    $("cloud-delete").onclick = async () => {
      if (!confirm("Excluir a conta para sempre? Isso não pode ser desfeito.")) return;
      const r = await cloudDeleteAccount($("del-pass").value);
      if (r.status !== 200) return cs(r.json.error || "Falha ao excluir.");
      cs("Conta excluída.");
      setTimeout(() => location.reload(), 800);
    };
  if ($("cloud-push"))
    $("cloud-push").onclick = async () => {
      save();
      const r = await cloudPush(state);
      cs(r.status === 200 ? "Progresso salvo na nuvem (revisão " + r.json.revision + ")." : r.status === 409 ? "Há uma versão mais nova na nuvem: baixe antes de enviar." : r.json.error || "Falha.");
    };
  if ($("cloud-pull"))
    $("cloud-pull").onclick = async () => {
      const r = await cloudPull();
      if (r.status !== 200 || !r.json.save) return cs(r.json.error || "Nada salvo na nuvem ainda.");
      try {
        state = restore(JSON.stringify(r.json.save), state, storage);
        runtimeLast = state.last;
        save();
        render();
        cs("Progresso baixado da nuvem.");
      } catch (e) {
        cs("Save da nuvem recusado: " + e.message);
      }
    };
  if ($("cloud-logout"))
    $("cloud-logout").onclick = () => {
      cloudLogout();
      $("settings").onclick();
    };
  $("import").onchange = async (e) => {
    if (online.on) return;
    try {
      let f = e.target.files[0];
      if (!f) return;
      if (f.size > 2e6) throw Error("Arquivo muito grande");
      if (sessionConflict) return;
      state = restore(await f.text(), state, storage);
      runtimeLast = state.last;
      tick = 0;
      save();
      render();
      $("modal").close();
      toast("Jornada restaurada");
    } catch (e) {
      toast("Importação recusada: " + e.message);
    }
  };
};
addEventListener("storage", (e) => {
  if (e.key === "amazonia-v1" && e.newValue && !online.on) {
    sessionConflict = true;
    state.auto = false;
    toast(
      "Jornada ativa em outra aba. Esta aba foi pausada; recarregue para retomar.",
    );
    render();
  }
});
const scene = startScene(
  $("world"),
  () => ({
    state,
    town: worldMode === "town",
    phase,
    tick,
    cycle: cycleSeconds(state),
    result: lastResult,
    clock: Math.max(Date.now(), state.last),
  }),
  navigate,
  (action, label) => {
    if (action === "pause" && state.auto) {
      act(() => {
        runCommand("toggle");
        tick = 0;
        phase = 0;
      });
    } else if (action === "destination") toast("Caminhando até " + label);
    else if (action === "target") toast("Novo ponto de arremesso escolhido");
  },
  visualPreferences,
);
$("visual-settings").onclick = () => {
  modal(
    `<h2>O ritmo do seu mundo</h2><p>Ajuste os efeitos sem alterar capturas, recompensas ou progressão.</p><label class="visual-option"><input id="reduce-motion" type="checkbox" ${visualPreferences.reduced ? "checked" : ""}> Reduzir movimento: sem tremor, aves e canoas em trânsito</label><label class="visual-option"><input id="scene-effects" type="checkbox" ${visualPreferences.effects ? "checked" : ""}> Partículas, fumaça e aves</label><label class="visual-option"><input id="scene-atmosphere" type="checkbox" ${visualPreferences.atmosphere !== false ? "checked" : ""}> Ciclo de luz e clima visuais</label><label class="visual-option"><input id="sound-enabled" type="checkbox" ${sound.settings.enabled ? "checked" : ""}> Sons suaves da jornada</label><label class="visual-option">Volume<input id="sound-volume" type="range" min="0" max="1" step="0.05" value="${sound.settings.volume}"></label><label class="visual-option">Desempenho <select id="scene-quality"><option value="balanced" ${visualPreferences.quality === "balanced" ? "selected" : ""}>Equilibrado · 30 quadros/s</option><option value="high" ${visualPreferences.quality === "high" ? "selected" : ""}>Fluido · 60 quadros/s</option></select></label><button id="apply-visuals" class="primary">Aplicar ambiente</button><p><small>Prefere menos movimento no sistema? Essa preferência é respeitada na primeira abertura. Caminhada e fases da pesca permanecem legíveis.</small></p>`,
  );
  $("apply-visuals").onclick = () => {
    visualPreferences.reduced = $("reduce-motion").checked;
    visualPreferences.effects = $("scene-effects").checked;
    visualPreferences.quality = $("scene-quality").value;
    visualPreferences.atmosphere = $("scene-atmosphere").checked;
    sound.configure({
      enabled: $("sound-enabled").checked,
      volume: Number($("sound-volume").value),
    });
    sound.unlock();
    try {
      storage?.setItem("amazonia-audio-v1", JSON.stringify(sound.settings));
    } catch {}
    scene.setPreferences(visualPreferences);
    try {
      storage?.setItem("amazonia-visual-v1", JSON.stringify(visualPreferences));
    } catch {}
    $("modal").close();
    toast("Ambiente atualizado");
  };
};
$("cinema").onclick = () => {
  let active = document.body.classList.toggle("immersive");
  $("cinema").textContent = active ? "Mostrar painéis" : "Ampliar mundo";
  $("cinema").setAttribute("aria-pressed", String(active));
};
shownLevel = level(state);
render();
let pollCount = 0;
setInterval(() => {
  if (online.on) {
    settle();
    if (++pollCount % 5 === 0 || !online.ready) onlinePoll();
    else if (state.auto) updateProgress();
    return;
  }
  if (!ownsSession()) return;
  const active = state.auto,
    delta = settle();
  if (delta?.attempts || active !== state.auto) {
    save();
    render();
  } else if (state.auto) updateProgress();
  else updateEvent();
}, 1000);
setInterval(save, 15000);
// Aviso de versão nova (somente no build publicado: a meta "build" vem preenchida).
const buildId = document.querySelector?.('meta[name="build"]')?.content || "dev";
async function checkVersion() {
  if (buildId === "dev" || typeof fetch !== "function") return;
  try {
    const r = await fetch("version.json", { cache: "no-store" });
    const v = await r.json();
    if (v.build && v.build !== buildId) $("update-bar").hidden = false;
  } catch {}
}
if ($("update-bar")) {
  $("update-reload").onclick = () => {
    save();
    location.reload();
  };
  checkVersion();
  setInterval(checkVersion, 300000);
}
addEventListener("pagehide", () => {
  save();
  releaseLease(storage, leaseOwner);
});
if (report.attempts)
  modal(
    "<h2>O rio seguiu seu plano</h2><p>" +
      report.attempts +
      " tentativas durante sua ausência. Confira destinos, consumos e recompensas abaixo.</p>" +
      reportView(state.run.report),
  );
else if (cloudReady() && /^[0-9a-f]{64}$/.test(resetToken())) {
  const rt = resetToken();
  history.replaceState(null, "", location.pathname);
  modal(`<h2>Criar nova senha</h2><form class="acct" onsubmit="return false"><label>Nova senha <input id="rs-pass" type="password" maxlength="200" autocomplete="new-password" placeholder="8+ com letras e números"></label><label>Confirmar <input id="rs-pass2" type="password" maxlength="200" autocomplete="new-password"></label><button id="rs-save" class="primary">Salvar e entrar</button></form><p id="cloud-status" class="muted"></p>`);
  $("rs-save").onclick = async () => {
    const pw = $("rs-pass").value, st = (m) => ($("cloud-status").textContent = m);
    if (validPassword(pw)) return st("A " + validPassword(pw) + ".");
    if (pw !== $("rs-pass2").value) return st("As senhas não conferem.");
    const r = await cloudAuth("reset", { token: rt, password: pw });
    if (r.status !== 200) return st(r.json.error || "Falha.");
    st("Senha alterada. Entrando…");
    setOnlineMode(true);
    location.reload();
  };
} else if (cloudReady() && !cloudToken() && !guestChosen()) {
  modal(
    `<span class="tag">BEM-VINDO A PORTO DAS ÁGUAS</span><h2>Entre para jogar online</h2><p>Com uma conta, seu progresso fica no servidor: jogue em qualquer aparelho, use o mercado e negocie com outros pescadores.</p>${accountForms()}<p id="cloud-status" class="muted"></p><p><button id="guest-play">Jogar sem conta</button> <small class="muted">Teste: o progresso fica só neste aparelho e não tem mercado nem trocas.</small></p>`,
  );
  bindAccountForms((m) => $("cloud-status") && ($("cloud-status").textContent = m));
  $("guest-play").onclick = () => {
    setGuest();
    location.reload();
  };
} else if (!state.tutorial)
  modal(
    '<span class="tag">BEM-VINDO A PORTO DAS ÁGUAS</span><h2>Seu tempo, no ritmo do rio.</h2><p>Inicie a pesca para conhecer sua primeira espécie. Depois abra Plano AFK para escolher técnica, iscas, destino das capturas, proteções e limites.</p><p>Você pode vender, estudar ou soltar peixes; cumprir encomendas, preparar expedições e melhorar casa/cais/barco. O guia da vila acompanha seus primeiros passos.</p><p>A pesca básica é gratuita e continua se as iscas acabarem. Exporte um save em Salvar e opções para guardar uma cópia.</p>',
  );

function resetToken() {
  return typeof location === "undefined" ? "" : new URLSearchParams(location.search).get("reset") || "";
}
// Loja premium: tudo passa pelo servidor; o cliente só exibe e aplica os direitos devolvidos.
async function refreshWallet(quiet = true) {
  if (!cloudReady() || !cloudToken()) return;
  try {
    const r = await cloudWallet();
    if (r.status === 200) {
      setWalletView(r.json);
      render();
    } else if (!quiet) toast(r.json.error || "Não foi possível ler a carteira.");
  } catch {
    if (!quiet) toast("Servidor indisponível.");
  }
}
async function premiumAction(a, id, el) {
  if (!cloudReady() || !cloudToken()) return toast("Entre na sua conta para usar a loja.");
  el.disabled = true;
  try {
    if (a === "dia-refresh") return await refreshWallet(false);
    if (a === "dia-pack") {
      const r = await cloudCheckout(id);
      if (r.status === 200 && /^https:\/\/checkout\.stripe\.com\//.test(r.json.url)) location.assign(r.json.url);
      else toast(r.json.error || "Pagamento indisponível agora.");
      return;
    }
    if (a === "dia-usdt") {
      const r = await cloudCryptoCheckout(id);
      if (r.status === 200 && /^https:\/\/(www\.)?nowpayments\.io\//.test(r.json.url)) location.assign(r.json.url);
      else toast(r.json.error || "Pagamento em USDT indisponível agora.");
      return;
    }
    if (a === "dia-withdraw") {
      const d = Number($("wd-amount")?.value), addr = String($("wd-address")?.value || "").trim();
      if (!confirm(`Pedir saque de ${d} diamantes para ${addr}? Confira o endereço: envio para endereço errado não tem volta.`)) return;
      const r = await cloudWithdraw(d, addr);
      toast(r.status === 200 ? "Pedido de saque enviado para análise." : r.json.error || "Saque não enviado.");
      if (r.status === 200) refreshMarket();
      return;
    }
    if (a === "dia-buy") {
      const item = shopItems.find((i) => i.id === id);
      if (!item || !confirm(`Ativar ${item.name} por ${item.price} diamantes?`)) return;
      const key = globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2);
      const r = await cloudBuy(id, key);
      if (r.status === 200) {
        setWalletView(r.json);
        toast(item.name + " ativado!");
        render();
      } else toast(r.json.error || "Compra não concluída.");
    }
  } catch {
    toast("Servidor indisponível.");
  } finally {
    el.disabled = false;
  }
}
if (typeof location !== "undefined" && /[?&]compra=ok/.test(location.search)) {
  toast("Pagamento recebido. O Pix pode levar alguns segundos para ser confirmado.");
  for (const t of [1500, 6000, 15000, 40000]) setTimeout(() => refreshWallet(), t);
} else refreshWallet();
setInterval(() => refreshWallet(), 5 * 60000);
