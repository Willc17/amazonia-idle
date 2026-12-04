import { taxonomy } from "./taxonomy.js";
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
  upgradeBoat,
  offlineLimit,
  availableTechnique,
  buyBait,
  autoStart,
  quickConfigure,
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
import { sellSpecies, sellUpToGrade, tradeForFragment, gemShop, buyWithGems, bluePacks, blueUses } from "./market.js";
import { analyzeArea } from "./analyser.js";
import { cloudReady, cloudToken, cloudAuth, cloudPush, cloudPull, cloudLogout } from "./cloud.js";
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
const initial = load(storage, Date.now(), Math.random, {
  readOnly: !initialLease.owned,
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
  if (sessionConflict) return null;
  const active = state.auto,
    delta = advanceSimulation(state, now, Math.random, {
      away: now - runtimeLast > 5000,
    });
  tick = state.run.carryMs / 1000;
  phase = Math.min(4, Math.floor(tick / (cycleSeconds(state) / 5)));
  for (const c of delta.results) {
    if (delta.attempts <= 2) sound.play(c.escaped ? "escape" : "capture");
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
  if (now - runtimeLast > 5000 && delta.attempts)
    log(
      "Retomada: " +
        delta.attempts +
        " tentativas · " +
        delta.coins +
        " ouro",
    );
  runtimeLast = Math.max(runtimeLast, now);
  if (active && !state.auto) {
    sound.play("complete");
    log(reasons[state.run.report.reason] || "Rotina encerrada");
    // Estilo idle: ao parar, continua no mapa; o motivo aparece no painel de automações.
    toast(reasons[state.run.report.reason] || "Rotina encerrada");
  }
  return delta;
}
function save() {
  if (!ownsSession()) return;
  settle();
  storageOK = persist(storage, state);
  if (!storageOK) toast("Armazenamento indisponível. Exporte seu progresso.");
}
function modal(html) {
  $("modal-content").innerHTML = html;
  translateTree($("modal-content"));
  $("modal").showModal();
}
function log(s) {
  logs.unshift(s);
  logs = logs.slice(0, 8);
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
    center = el?.closest?.(".center"),
    world = document.querySelector?.(".world");
  if (!el || !center) return;
  center.classList.toggle("window-open", win);
  if (win && world && innerWidth > 760) {
    el.style.top = world.offsetTop + "px";
    // Janela ocupa pelo menos a altura do cenário e, se couber, quase a tela toda.
    el.style.height = Math.max(world.offsetHeight, innerHeight - world.getBoundingClientRect().top - 16) + "px";
  } else {
    el.style.top = "";
    el.style.height = "";
  }
}
const recent = [];
let fieldCache = { key: "", value: null };
function fieldAnalysis() {
  const key = [state.area, JSON.stringify(state.gear), level(state), state.plan.technique, state.relics?.equipped, state.research.ranks?.[state.area]].join("|");
  if (fieldCache.key !== key)
    fieldCache = { key, value: analyzeArea(state, state.area, Math.max(Date.now(), state.last)) };
  return fieldCache.value;
}
function navigate(to) {
  tab = to;
  contentDirty = true;
  if (to === "town" || buildings.some(([id]) => id === to)) worldMode = "town";
  if (to === "fish") {
    worldMode = "fish";
    // Entrar no mapa de pesca já liga a rotina automática.
    if (!state.auto && ownsSession()) {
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
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.setAttribute("tabindex", "-1");
  (document.querySelector?.(".world") || el).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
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
    worldMode === "town" ? "VILA RIBEIRINHA" : `${geo[state.area].flag} ${geo[state.area].country.toUpperCase()} · ${geo[state.area].biome.toUpperCase()}`;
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
  const keep = win && !contentDirty && lastWindowTab === tab;
  lastWindowTab = tab;
  contentDirty = false;
  if (!keep) $("content").innerHTML =
    (win
      ? `<div class="win-head"><b>${windowTitles[tab] || "Menu"}</b><button data-action="close-window" aria-label="Fechar janela">✕</button></div>`
      : "") + interiorScene(tab, pix) + content();
  placeWindow(win);
  updateEvent();
  updateWorldLog();
  $("right").innerHTML = questBoard(state, Math.max(Date.now(), state.last)) + automationPanel(state) + capturesPanel(state, recent, logs.filter((x) => !/ · nota /.test(x) && !/ escapou\.$/.test(x)).slice(0, 3).map(escape));
  for (const id of ["nav", "profile", "right", "content", "controls", "scene-label", "eyebrow", "location", "weather"]) translateTree($(id));
  translateTree(document.querySelector?.("header"));
  translateTree(document.querySelector?.("footer"));
  document.querySelectorAll?.("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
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
  const now = Math.max(Date.now(), state.last),
    ev = eventAt(now);
  const season = seasonAt(now);
  el.className = ev.active ? "active" : season ? "season" : "";
  el.textContent = t(ev.active
    ? "EVENTO · " + ev.name + " · " + ev.text + " · " + clock(ev.endsAt - now)
    : "Próximo evento: " + ev.next.name + " em " + clock(ev.startsAt - now)).replace(" em ", lang === "en" ? " in " : " em ") + (season ? "  ·  🎉 " + t(season.name) + ": " + t(season.text) : "");
}
function updateProgress() {
  updateEvent();
  $("cycle-status").textContent = t(phases[phase]);
  $("cycle-bar").style.width = (tick / cycleSeconds(state)) * 100 + "%";
  if (worldMode !== "town") $("scene-label").textContent = phases[phase];
}
function content() {
  return screenContent({ state, tab, analysisArea, catalogRegion, bagFilter, button, escape, fmt });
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
  if (a === "jump") {
    const t = document.querySelector?.(id);
    t?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    t?.classList?.add("flash-target");
    setTimeout(() => t?.classList?.remove("flash-target"), 1200);
    return;
  }
  act(() => {
    switch (a) {
      case "toggle":
        if (state.auto) stopRun(state, "manual");
        else {
          if (!state.plan.enabled)
            state.plan.bait = state.useBait ? "ceva" : "natural";
          if (startRun(state, Date.now())) {
            tab = "fish";
            worldMode = "fish";
          } else
            toast(
              "Confira requisitos do plano e aceite uma atividade antes de iniciar.",
            );
        }
        break;
      case "travel":
        if (travel(state, +id)) {
          tick = 0;
          tab = "fish";
          worldMode = "fish";
          if (autoStart(state, Date.now()))
            toast("Pescando em " + areas[+id][0] + " · automático");
        }
        break;
      case "unlock":
        if (unlock(state, +id)) toast("Ambiente desbloqueado");
        break;
      case "craft":
        if (upgrade(state, id)) toast("Equipamento melhorado");
        break;
      case "sell":
        toast(sell(state) + " ouro recebidas");
        break;
      case "release":
        toast(release(state) + " peixes devolvidos ao rio");
        break;
      case "buy":
        if (buy(state, id)) toast("Suprimentos recebidos");
        break;
      case "bait-toggle":
        if (state.auto) {
          toast("Pause para alterar a isca.");
          break;
        }
        state.useBait = !state.useBait;
        state.plan.bait = state.useBait ? "ceva" : "natural";
        break;
      case "mission":
        if (claimMission(state, id)) toast("Missão concluída");
        break;
      case "tournament":
        if (claimTournament(state, id, Math.max(Date.now(), state.last)))
          toast("Prêmio recebido");
        break;
      case "home-up":
        improveHome(state);
        break;
      case "dock-up":
        if (improveDock(state)) tick = 0;
        break;
      case "boat-up":
        toast(
          upgradeBoat(state)
            ? "Barco evoluído."
            : "Pause e confira todos os requisitos.",
        );
        break;
      case "boat":
        buildBoat(state);
        break;
      case "specialize":
        specialize(state, id);
        break;
      case "sell-all":
        toast(sell(state, true) + " ouro recebidas");
        break;
      case "release-all":
        toast(release(state, true) + " peixes devolvidos");
        break;
      case "bag-filter":
        bagFilter = id;
        break;
      case "item-protect":
      case "item-study":
      case "item-sell":
      case "item-release":
        if (!manageCapture(state, decodeURIComponent(id), a.slice(5)))
          toast("Exemplar não encontrado.");
        break;
      case "recipe":
        toast(
          craftItem(state, id)
            ? "Receita fabricada."
            : "Faltam ouro ou componentes.",
        );
        break;
      case "facility":
        toast(
          improveFacility(state, id)
            ? "Melhoria construída."
            : "Confira materiais, pesquisa e requisitos.",
        );
        break;
      case "project":
        toast(
          completeProject(state, +id)
            ? "Projeto de pesquisa concluído."
            : "Estude cada espécie do ambiente primeiro.",
        );
        break;
      case "milestone":
        toast(
          claimMilestone(state, id)
            ? "Marco recebido."
            : "Marco ainda não disponível.",
        );
        break;
      case "accept-contract":
        toast(
          acceptContract(state, id)
            ? "Encomenda aceita. Prepare o plano para reservá-la."
            : "Já existe encomenda ou o intervalo ainda não terminou.",
        );
        break;
      case "deliver-contract":
        toast(
          deliverContract(state)
            ? "Entrega concluída."
            : "Ainda faltam exemplares na mochila.",
        );
        break;
      case "abandon-contract":
        abandonContract(state);
        break;
      case "prepare-cup": {
        const st = cupStatus(state),
          area = st.open.includes(state.area)
            ? state.area
            : st.open[st.open.length - 1];
        const technique = availableTechnique(state, st.rule.technique)
          ? st.rule.technique
          : "float";
        if (
          area !== undefined &&
          configurePlan(state, {
            area,
            target: -1,
            mode: "cup",
            technique,
            action: st.rule.id === "release" ? "release" : "smart",
          })
        ) {
          toast("Plano da copa pronto. Revise e inicie a pesca.");
          navigate("afk");
        } else toast("Pause a rotina e confira os requisitos da copa.");
        break;
      }
      case "trophy":
        toast(
          mountTrophy(state, decodeURIComponent(id))
            ? "Troféu pendurado na parede da casa."
            : "Sem espaço na parede. Amplie a casa.",
        );
        break;
      case "trophy-remove":
        removeTrophy(state, +id);
        toast("Troféu retirado da parede.");
        break;
      case "open-box": {
        const r = openBox(state);
        toast(
          !r
            ? "Fragmentos insuficientes."
            : r.duplicate
              ? r.rod.name + " repetida: +1 peça."
              : "Nova vara: " + r.rod.name + "!",
        );
        break;
      }
      case "equip-rod":
        toast(equipRod(state, id) ? "Vara equipada." : "Pause a pesca para trocar de vara.");
        break;
      case "buy-sanctuary":
        toast(
          buySanctuary(state, level(state))
            ? "Ingresso comprado. Prepare o santuário."
            : "Requisitos do santuário não atendidos.",
        );
        break;
      case "prepare-sanctuary":
        if (
          configurePlan(state, {
            mode: "sanctuary",
            target: -1,
            action: "keep",
          })
        ) {
          toast("Plano do santuário pronto. Revise e inicie a pesca.");
          navigate("afk");
        } else toast("Pause a rotina antes de preparar.");
        break;
      case "buy-bait":
        toast(buyBait(state, id) ? "Isca comprada." : "Ouro insuficientes.");
        break;
      case "analyze":
        analysisArea = +id;
        break;
      case "auto-dest":
        if (!quickConfigure(state, { action: id }, Date.now()))
          toast("Não foi possível aplicar agora.");
        break;
      case "sell-species": {
        const r = sellSpecies(state, +id);
        toast(r.count ? `${r.count} vendidos · +${r.gold} ouro` : "Nada para vender.");
        sound.play?.("capture");
        break;
      }
      case "sell-grade": {
        const r = sellUpToGrade(state, id);
        toast(r.count ? `${r.count} peixes até nota ${id} · +${r.gold} ouro` : "Nenhum peixe dessa nota.");
        break;
      }
      case "trade-fragment":
        toast(tradeForFragment(state) ? "Troca feita: +1 fragmento do rio." : "Faltam peixes nota D.");
        break;
      case "catalog-region":
        catalogRegion = +id;
        break;
      case "gem-buy":
        toast(buyWithGems(state, id) ? "Troca feita com gemas." : "Gemas insuficientes.");
        break;
      case "decor-buy":
        toast(buyFurniture(state, id) ? "Móvel comprado e colocado na casa." : "Recursos insuficientes.");
        break;
      case "decor-toggle":
        toggleFurniture(state, id);
        break;
      case "quest": {
        const r = claimQuest(state, +id, Math.max(Date.now(), state.last));
        toast(r ? `Missão concluída · +${r.coins} ouro · +${r.gems} pérola` : "Missão ainda não concluída.");
        break;
      }
      case "boss-fight": {
        const r = +id,
          spot = regionOf(state.area) === r && state.unlocked.includes(state.area) ? state.area : state.unlocked.find((a) => regionOf(a) === r);
        if (spot === undefined || !bossUnlocked(state, r)) {
          toast("Abra mais pontos dessa região.");
          break;
        }
        if (state.auto) stopRun(state, "manual");
        travel(state, spot);
        if (configurePlan(state, { area: spot, mode: "boss", target: -1 }) && startRun(state, Date.now())) {
          tab = "fish";
          worldMode = "fish";
          toast("Luta contra o lendário começou!");
        }
        break;
      }
      case "pet-adopt":
        toast(adoptPet(state, id) ? "Mascote adotado!" : "Pérolas insuficientes.");
        break;
      case "pet-level":
        toast(levelPet(state) ? "Seu mascote subiu de nível!" : "Pérolas insuficientes.");
        break;
      case "bag-pick": {
        const uid = decodeURIComponent(id);
        bagUi.focus = uid;
        bagUi.selected.has(uid) ? bagUi.selected.delete(uid) : bagUi.selected.add(uid);
        break;
      }
      case "bag-grade":
        bagUi.grade = id || "";
        break;
      case "bag-prot":
        bagUi.prot = id || "";
        break;
      case "bulk": {
        if (id === "none") bagUi.selected.clear();
        if (id === "all") for (const x of filteredBag(state, bagUi)) bagUi.selected.add(x.c.uid);
        if (["sell", "release", "protect"].includes(id)) {
          let n = 0, gold = 0;
          for (const uid of [...bagUi.selected]) {
            const c = state.bag.find((x) => x.uid === uid);
            if (!c || (id !== "protect" && c.protected)) continue;
            if (id === "sell") gold += c.value;
            if (manageCapture(state, uid, id)) n++;
          }
          if (id !== "protect") bagUi.selected.clear();
          toast(id === "sell" ? `${n} vendidos · +${gold} ouro (protegidos ficam)` : id === "release" ? `${n} devolvidos ao rio (protegidos ficam)` : `${n} alterados`);
        }
        break;
      }
      case "close-window":
        tab = worldMode === "town" ? "town" : "fish";
        break;
      case "cup-claim":
        toast(
          claimCupTier(state, +id)
            ? "Faixa " + cupRewards[+id].label + " recebida."
            : "Faixa indisponível.",
        );
        break;
      case "prepare-contract": {
        const c = contracts.find((c) => c.id === id);
        if (
          c &&
          configurePlan(state, {
            area: c.area,
            target: c.fish,
            mode: "contracts",
            action: "sell",
          })
        )
          navigate("afk");
        else toast("Pause a rotina antes de preparar.");
        break;
      }
      case "expedition":
        if (startExpedition(state, id)) {
          worldMode = "fish";
          tab = "fish";
        } else toast("Confira nível, ambiente, kit e atividade pendente.");
        break;
      case "claim-expedition":
        toast(
          claimExpedition(state)
            ? "Recompensa da expedição recebida."
            : "Recompensa indisponível.",
        );
        break;
      case "abandon-expedition":
        abandonExpedition(state);
        break;
      case "preset": {
        const preset =
          id === "trade"
            ? {
                action: "sell",
                mode: "free",
                protectNew: true,
                protectRecords: false,
                protectRare: false,
              }
            : id === "research"
              ? {
                  action: "release",
                  mode: "research",
                  protectNew: true,
                  protectRecords: false,
                  protectRare: false,
                }
              : {
                  action: "keep",
                  mode: "free",
                  protectNew: true,
                  protectRecords: true,
                  protectRare: true,
                };
        if (
          configurePlan(state, {
            ...preset,
            area: state.area,
            target: -1,
            autoObjectives: true,
          })
        ) {
          navigate("afk");
          toast("Plano preparado. Revise e inicie a rotina.");
        } else toast("Pause ou encerre a expedição para alterar o plano.");
        break;
      }
      default:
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
    if (!quickConfigure(state, { [key]: value }, Date.now()))
      toast("Opção indisponível agora.");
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
    if (configurePlan(state, patch)) {
      tick = 0;
      phase = 0;
      toast("Plano salvo. Você pode iniciar a pesca.");
    } else
      toast(
        "Plano inválido: confira alvo, requisitos ou atividade em andamento.",
      );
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
  state.tutorial = true;
  save();
  $("modal").close();
};
$("settings").onclick = () => {
  save();
  modal(
    `<h2>Seu diário de viagem</h2><p>Salvamento automático ${storageOK ? "ativo" : "indisponível"}. Exporte uma cópia para proteger seu progresso.</p><label>Nome <input id="name" maxlength="30" value="${escape(state.name)}"></label><p><button id="rename">Alterar nome</button> <button id="export">Exportar save</button> <button id="backup">Restaurar backup</button></p><label>Importar save <input id="import" type="file" accept=".json"></label><h3>☁ Conta na nuvem</h3>${
      !cloudReady()
        ? '<p class="muted">Em breve: salvar o progresso numa conta e jogar em vários aparelhos. O servidor ainda não está no ar.</p>'
        : cloudToken()
          ? '<p><button id="cloud-push">Enviar para a nuvem</button> <button id="cloud-pull">Baixar da nuvem</button> <button id="cloud-logout">Sair</button></p>'
          : '<p><input id="cloud-email" type="email" placeholder="e-mail" maxlength="120"> <input id="cloud-pass" type="password" placeholder="senha (8+)" maxlength="200"></p><p><button id="cloud-login">Entrar</button> <button id="cloud-register">Criar conta</button></p>'
    }<p id="cloud-status" class="muted"></p><p>Jogo de um jogador. Arte própria do projeto. Dados biológicos e equilíbrio são provisórios.</p>`,
  );
  $("rename").onclick = () => {
    if (sessionConflict) return;
    state.name = $("name").value.trim().slice(0, 30) || "Explorador";
    save();
    render();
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
  for (const kind of ["login", "register"])
    if ($("cloud-" + kind))
      $("cloud-" + kind).onclick = async () => {
        const r = await cloudAuth(kind, $("cloud-email").value, $("cloud-pass").value);
        cs(r.status === 200 ? "Conectado." : r.json.error || "Falha.");
        if (r.status === 200) $("settings").onclick();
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
  if (e.key === "amazonia-v1" && e.newValue) {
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
        stopRun(state, "manual");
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
setInterval(() => {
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
else if (!state.tutorial)
  modal(
    '<span class="tag">BEM-VINDO A PORTO DAS ÁGUAS</span><h2>Seu tempo, no ritmo do rio.</h2><p>Inicie a pesca para conhecer sua primeira espécie. Depois abra Plano AFK para escolher técnica, iscas, destino das capturas, proteções e limites.</p><p>Você pode vender, estudar ou soltar peixes; cumprir encomendas, preparar expedições e melhorar casa/cais/barco. O guia da vila acompanha seus primeiros passos.</p><p>A pesca básica é gratuita e continua se as iscas acabarem. Exporte um save em Salvar e opções para guardar uma cópia.</p>',
  );
