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
    el.style.height = world.offsetHeight + "px";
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
  const feature = featureView(tab, state);
  if (tab === "activities") return bossesView(state) + feature;
  if (feature !== null) return feature;
  switch (tab) {
    case "town":
      return (
        guidanceView(state) +
        `<div class="services-strip">${buildings.map(([id, name, desc]) => `<button data-action="${id}">${icon(id)}<span>${name}<small>${desc}</small></span></button>`).join("")}</div>`
      );
    case "fish":
      return `<div class="panel"><span class="tag">${state.auto ? "PESCARIA EM ANDAMENTO" : "PONTO DE PESCA"}</span><h2 style="margin-top:12px">${areas[state.area][0]}</h2><p class="muted">${areas[state.area][3]}</p><div class="grid">${fish
        .filter((f) => f.area === state.area)
        .map(
          (f) =>
            `<div>${fishThumb(f.id, "small")} ${state.records[f.id] ? f.name : "Espécie desconhecida"} <small>· ${"◆".repeat(f.rarity)}</small></div>`,
        )
        .join("")}</div></div>`;
    case "achievements":
      return achievementsView(state);
    case "map": {
      const target = analysisArea ?? state.area;
      return worldMapView(state, target, level(state), analyzeArea(state, target, Math.max(Date.now(), state.last)));
    }
    case "bag": {
      const items = state.bag.filter(
        (c) =>
          bagFilter === "all" ||
          (bagFilter === "protected" ? c.protected : !c.protected),
      );
      return `<section class="panel"><div class="view-heading"><h2>Mochila · ${state.bag.length}/${capacity(state)}</h2>${button("Plano AFK", "afk")}</div><p class="muted">Madeira ${state.materials.madeira} · metal ${state.materials.metal} · fibra ${state.materials.fibra} · pesquisa ${state.research.points}</p><div class="preset-row">${button("Todas", "bag-filter:all")} ${button("Protegidas", "bag-filter:protected")} ${button("Comuns", "bag-filter:ordinary")}</div><p>${button("Vender não protegidas", "sell", !state.bag.some((c) => !c.protected))} ${button("Soltar não protegidas", "release", !state.bag.some((c) => !c.protected))}</p><details><summary>Gerenciar todas, incluindo protegidas</summary><p class="muted">Estas ações incluem seus exemplares novos, recordes e reservas de encomenda.</p>${button("Vender todas, incluindo protegidas", "sell-all", !state.bag.length)} ${button("Soltar todas, incluindo protegidas", "release-all", !state.bag.length)}</details></section><div class="bag-grid">${
        items
          .slice()
          .reverse()
          .map(
            (c) =>
              `<article class="bag-tile ${c.protected ? "locked" : ""}">${gradeBadge(c.id, c.weight)}${c.protected ? '<span class="lock" title="Protegido">🔒</span>' : ""}${fishThumb(c.id)}<b>${fish[c.id].name}</b><small>${c.weight} kg${c.tag ? " · " + escape(c.tag) : ""}</small>${costChips({ coins: c.value })}<div class="mini-actions"><button data-action="item-sell:${encodeURIComponent(c.uid)}" title="Vender">${pix("coin")}</button><button data-action="item-study:${encodeURIComponent(c.uid)}" title="Estudar (+3 pesquisa)">${pix("researchbook")}</button><button data-action="trophy:${encodeURIComponent(c.uid)}" title="Pendurar na parede" ${state.activities.trophies.length >= trophySlots(state) ? "disabled" : ""}>${pix("trophy")}</button><button data-action="item-protect:${encodeURIComponent(c.uid)}" title="${c.protected ? "Desproteger" : "Proteger"}">${pix("chest")}</button><button data-action="item-release:${encodeURIComponent(c.uid)}" title="Soltar no rio">${pix("net")}</button></div></article>`,
          )
          .join("") || '<div class="empty">Nenhum exemplar neste filtro.</div>'
      }</div>`;
    }
    case "catalog":
    case "research": {
      const reg = catalogRegion ?? regionOf(state.area),
        list = fish.filter((f) => regionOf(f.area) === reg),
        got = list.filter((f) => state.records[f.id]).length;
      return `<div class="panel"><h2>Atlas das águas · ${Object.keys(state.records).length}/${fish.length} <span class="tag gold-tag">✦ ${state.activities.golden?.length || 0} dourados</span></h2><p class="muted">Espécies reais (chaves GBIF). Pesos, raridade e ponto de pesca são aproximações de jogo, sem valor de orientação de pesca real. ${fish.filter((f) => f.nameLang === "en").length} nomes populares estão em inglês por falta de nome em português na base.</p><div class="region-tabs">${regions
        .map((r, ri) => {
          const all = fish.filter((f) => regionOf(f.area) === ri),
            n = all.filter((f) => state.records[f.id]).length;
          return `<button data-action="catalog-region:${ri}" class="${ri === reg ? "on" : ""}">${r.name}<small>${n}/${all.length}</small></button>`;
        })
        .join("")}</div></div><h3 class="region-title">${regions[reg].name} · ${got}/${list.length}</h3><div class="catalog-grid">${list
        .map((f) => {
          const r = state.records[f.id];
          return `<div class="cat-cell ${r ? "" : "unknown"}" title="${r ? f.name + " · " + f.scientific : "Ainda não registrada · " + areas[f.area][0]}">${fishThumb(f.id)}<b>${r ? f.name : "???"}</b><small>${r ? `<i>${f.scientific}</i><br>${r.count}× · recorde ${r.weight} kg` : areas[f.area][0] + " · " + "◆".repeat(f.rarity)}</small>${r ? `<a class="source" href="${f.source}" target="_blank" rel="noreferrer">GBIF</a>` : ""}</div>`;
        })
        .join("")}</div>`;
    }
    case "workshop":
      return (
        `<section class="panel gear-panel"><h2>${icon("rod")} Equipamento</h2><p class="muted">Cada nível melhora a força do conjunto: mais capturas e peixes maiores.</p><div class="tile-grid">${recipes
          .map((r) => {
            const n = state.gear[r.id],
              cost = { coins: r.base * n, [r.mat]: n * 2 },
              ok = n < 10 && state.coins >= cost.coins && state.materials[r.mat] >= cost[r.mat];
            return `<div class="tile">${pix(r.id, "big")}<span class="lv">Nv ${n}/10</span><h4>${r.name}</h4><div class="gear-bar"><i style="width:${n * 10}%"></i></div>${n >= 10 ? '<span class="tag">Máximo</span>' : costChips(cost, state) + button("Melhorar", "craft:" + r.id, !ok)}</div>`;
          })
          .join("")}</div></section>` + workshopExtras(state)
      );
    case "market":
      return (
        sellCounter(state) +
        `<section class="panel gem-shop"><h2>${pix("fragment", "pearl big")} Loja de pérolas <small class="muted">você tem ${fmt(state.wallet?.gems || 0)}</small></h2><p class="muted">Pérolas vêm de subir de nível (+2), peixes nota S (+1), faixas da copa (+5/10/20) e marcos (+3).</p><div class="tile-grid">${gemShop.map((g) => `<div class="tile">${pix(g.icon, "big")}<h4>${g.label}</h4><span class="chip">${pix("fragment", "pearl")}${g.gems}</span>${button("Trocar", "gem-buy:" + g.id, (state.wallet?.gems || 0) < g.gems)}</div>`).join("")}</div></section><section class="panel premium-shop"><h2>${pix("fragment", "blue big")} Gema azul <span class="tag">EM BREVE · PIX</span></h2><p class="muted">Bônus de XP e atalhos. Chega com a versão online (contas e pagamento seguro). Nada é cobrado nesta versão.</p><div class="chips">${blueUses.map((u) => `<span class="chip">${pix("energy")}${u}</span>`).join("")}</div><div class="tile-grid">${bluePacks.map((p) => `<div class="tile soon">${pix("fragment", "blue huge")}<h4>${p.gems} gemas azuis</h4><span class="lv">${p.price}</span><button disabled>Em breve</button></div>`).join("")}</div></section><section class="panel pink-shop"><h2>${pix("fragment", "pink big")} Gema rosa <span class="tag">EM ESTUDO</span></h2><p class="muted">Mercado de troca de peixes e itens entre jogadores. Depende de servidor, contas e análise jurídica antes de existir.</p></section>` +
        `<section class="panel shop-panel"><h2>${icon("market")} Loja da Rosa</h2><div class="tile-grid"><div class="tile">${pix("racao", "big")}<h4>Ceva ×10</h4><p>+8 pontos de chance.</p><span class="lv">Estoque ${state.baitStock}</span>${costChips({ coins: 20 }, state)}${button("Comprar", "buy:bait", state.coins < 20)}${button(state.useBait ? "Desativar" : "Usar ceva", "bait-toggle")}</div><div class="tile">${pix("racao", "big")}<h4>Ração ×10</h4><p>+10 pontos e peixes maiores.</p><span class="lv">Estoque ${state.supplies.racao}</span>${costChips({ coins: 60 }, state)}${button("Comprar", "buy-bait:racao", state.coins < 60)}</div>${["madeira", "metal", "fibra"].map((m) => `<div class="tile">${pix(m, "big")}<h4>${m[0].toUpperCase() + m.slice(1)} ×5</h4><span class="lv">Você tem ${state.materials[m]}</span>${costChips({ coins: 30 }, state)}${button("Comprar", "buy:" + m, state.coins < 30)}</div>`).join("")}</div></section>`
      );
    case "guild":
      return `<div class="panel guild-panel"><h2>Encontro das Águas · desafios do dia</h2><p>${button("Encomendas e expedições", "activities")}</p><span class="tag">INDIVIDUAL LOCAL · SEM ADVERSÁRIOS SIMULADOS</span><p class="muted">Três categorias gratuitas, uma recompensa por categoria por dia UTC. Capturas ausentes contam no dia em que ocorreram.</p><div class="grid">${categories.map((c) => `<div class="card"><h3>${c.name}</h3><p>${c.value(state).toFixed(c.id === "weight" ? 1 : 0)} / ${c.goal} ${c.unit}</p>${button(state.tournament.claims.includes(c.id) ? "Prêmio recebido" : "Receber " + c.reward + " ouro", "tournament:" + c.id, c.value(state) < c.goal || state.tournament.claims.includes(c.id))}</div>`).join("")}</div></div><div class="panel"><h2>Seu caminho</h2><p class="muted">Escolha livremente uma especialização. A troca é gratuita; somente o caminho ativo concede seu bônus.</p>${[
        ["explorer", "Explorador · +15% XP de captura"],
        ["guardian", "Guardião · soltura: 15 XP e 10 ouro"],
        ["artisan", "Artesão · +1 componente a cada 5 capturas"],
      ]
        .map(([id, label]) =>
          button(
            (state.specialization === id ? "✓ " : "") + label,
            "specialize:" + id,
          ),
        )
        .join(
          " ",
        )}</div><div class="grid">${missions.map((m) => `<div class="card"><h3>${m.name}</h3><p>${m.text}</p><small>${Math.min(m.goal, m.value(state))}/${m.goal} · ${m.reward} ouro</small><br>${button(state.claims.includes(m.id) ? "Concluída" : "Receber recompensa", "mission:" + m.id, m.value(state) < m.goal || state.claims.includes(m.id))}</div>`).join("")}</div>`;
    case "home":
      const decor = state.activities.decor,
        shown = furniture.filter((f) => decor.owned.includes(f.id) && !decor.hidden.includes(f.id)),
        fidx = (id) => furniture.findIndex((f) => f.id === id);
      return `<section class="panel house-panel"><div class="house-room">${shown
        .filter((f) => f.floor)
        .map((f) => `<span class="furn floor" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;background-position:${(fidx(f.id) % 5) * 25}% ${Math.floor(fidx(f.id) / 5) * 100}%"></span>`)
        .join("")}${state.activities.trophies
        .map((t, i) => {
          const [x, y] = plaqueSlots[i] || [50, 50];
          return `<button class="plaque-wall ${isRecordTrophy(state, t) ? "record" : ""}" style="left:${x}%;top:${y}%" data-action="trophy-remove:${i}" title="${fish[t.id].name} · ${t.weight} kg · clique para retirar">${fishThumb(t.id)}${isRecordTrophy(state, t) ? "<i>★</i>" : ""}</button>`;
        })
        .join("")}${plaqueSlots
        .slice(state.activities.trophies.length, trophySlots(state))
        .map(([x, y]) => `<span class="plaque-wall empty" style="left:${x}%;top:${y}%" title="Espaço livre: pendure um peixe pela mochila"></span>`)
        .join("")}${shown
        .filter((f) => !f.floor)
        .map((f) => `<span class="furn" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;background-position:${(fidx(f.id) % 5) * 25}% ${Math.floor(fidx(f.id) / 5) * 100}%" title="${f.name}"></span>`)
        .join("")}${state.activities.pet ? `<span class="pet-img in-room" style="background-position:${pets.findIndex((x) => x.id === state.activities.pet.id) * 50}% 0"></span>` : ""}<span class="house-tag">${pix("trophy")} ${state.activities.trophies.length}/${trophySlots(state)} troféus · ${decor.owned.length}/${furniture.length} móveis</span></div><p class="muted tiny">Pendure peixes pela Mochila (ícone de troféu). Clique numa placa para retirar. ★ = seu recorde da espécie.</p></section><section class="panel pet-panel"><h2>${pix("heart")} Mascote</h2>${(() => {
          const p = state.activities.pet,
            b = petBonus(state);
          if (p) {
            const i = pets.findIndex((x) => x.id === p.id),
              def = pets[i];
            return `<div class="pet-row"><span class="pet-img big" style="background-position:${i * 50}% 0"></span><div><b>${def.name} · nível ${p.level}/${PET_MAX}</b><p class="muted">${def.text}. Agora: XP ×${b.xp.toFixed(2)} · ouro ×${b.gold.toFixed(2)} · +${(b.chance * 100).toFixed(1)} captura.</p>${p.level >= PET_MAX ? '<span class="tag">Nível máximo</span>' : `<span class="chip">${pix("fragment", "pearl")}${petLevelCost(p.level)}</span> ` + button("Alimentar (subir nível)", "pet-level", (state.wallet?.gems || 0) < petLevelCost(p.level))}</div></div>`;
          }
          return `<p class="muted">Adote um companheiro com pérolas. Ele dá bônus passivo e evolui até o nível ${PET_MAX}.</p><div class="tile-grid">${pets.map((d, i) => `<div class="tile"><span class="pet-img" style="background-position:${i * 50}% 0"></span><h4>${d.name}</h4><p>${d.text}</p><span class="chip">${pix("fragment", "pearl")}${d.cost}</span>${button("Adotar", "pet-adopt:" + d.id, (state.wallet?.gems || 0) < d.cost)}</div>`).join("")}</div>`;
        })()}</section><section class="panel"><h2>${pix("house")} Decoração</h2><div class="tile-grid">${furniture
        .map((f, i) => {
          const own = decor.owned.includes(f.id),
            vis = own && !decor.hidden.includes(f.id);
          return `<div class="tile"><span class="furn-icon" style="background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 100}%"></span><h4>${f.name}</h4>${own ? button(vis ? "Guardar" : "Colocar", "decor-toggle:" + f.id) : costChips(f.coins ? { coins: f.coins } : {}, state) + (f.gems ? `<span class="chip">${pix("fragment", "pearl")}${f.gems}</span>` : "") + button("Comprar", "decor-buy:" + f.id, f.coins ? state.coins < f.coins : (state.wallet?.gems || 0) < f.gems)}</div>`;
        })
        .join("")}</div></section><section class="panel"><h2>${icon("home")} Casa e cais</h2><div class="tile-grid"><div class="tile">${pix("house", "huge")}<span class="lv">${"★".repeat(state.home)}${"☆".repeat(5 - state.home)}</span><h4>Casa</h4><p>+1h de ausência por nível.</p>${state.home >= 5 ? '<span class="tag">Máximo</span>' : costChips({ coins: 250 * (state.home + 1) }, state) + button("Ampliar", "home-up", state.coins < 250 * (state.home + 1))}</div><div class="tile">${pix("dock", "huge")}<span class="lv">${"★".repeat(state.dock)}${"☆".repeat(3 - state.dock)}</span><h4>Cais</h4><p>+50 mochila · ciclo −1s. Agora: ${capacity(state)} · ${cycleSeconds(state)}s.</p>${state.dock >= 3 ? '<span class="tag">Máximo</span>' : costChips({ coins: 180 * (state.dock + 1), madeira: 4 * (state.dock + 1) }, state) + button("Ampliar", "dock-up", state.coins < 180 * (state.dock + 1) || state.materials.madeira < 4 * (state.dock + 1))}</div></div></section>`;
    case "shipyard":
      return (
        (state.boat
          ? ""
          : `<section class="panel boat-panel"><h2>${icon("shipyard")} Estaleiro</h2><div class="tile-grid"><div class="tile">${pix("canoe", "huge")}<h4>Canoa ribeirinha</h4><p>Abre a floresta inundada, canais e expedições.</p>${costChips({ coins: 400, madeira: 12, fibra: 6 }, state)}${button("Construir", "boat", state.coins < 400 || state.materials.madeira < 12 || state.materials.fibra < 6)}</div></div></section>`) +
        boatView(state, boats)
      );
    default:
      return "";
  }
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
document.addEventListener("change", (e) => {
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
    `<h2>Seu diário de viagem</h2><p>Salvamento automático ${storageOK ? "ativo" : "indisponível"}. Exporte uma cópia para proteger seu progresso.</p><label>Nome <input id="name" maxlength="30" value="${escape(state.name)}"></label><p><button id="rename">Alterar nome</button> <button id="export">Exportar save</button> <button id="backup">Restaurar backup</button></p><label>Importar save <input id="import" type="file" accept=".json"></label><p>Jogo local de um jogador, sem servidor ou outros jogadores. Arte própria do projeto, aguardando revisão visual do usuário. Dados biológicos e equilíbrio são provisórios.</p>`,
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
