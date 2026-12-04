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
import { icon } from "./icons.js";
import { gradeBadge, gradeOf } from "./quality.js";
import { mountTrophy, removeTrophy, trophySlots, isRecordTrophy, trophyGrade } from "./trophies.js";
import { automationPanel, capturesPanel, fieldPanel } from "./panels.js";
import { analyzeArea } from "./analyser.js";
import { eventAt, clock } from "./events.js";
import { openBox, equipRod, buySanctuary } from "./relics.js";
import { cupStatus, claimCupTier, cupRewards } from "./cup.js";
import { preloadArt, fishThumb } from "./art.js";
import { areas, fish, recipes, buildings } from "./data.js";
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
  $("toast").textContent = s;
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
        " moedas",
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
  $("modal").showModal();
}
function log(s) {
  logs.unshift(s);
  logs = logs.slice(0, 8);
}
function act(action) {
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
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  el.focus?.({ preventScroll: true });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
function render() {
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
    `<section><div class="section-title">SEU DIÁRIO DE VIAGEM</div><div class="avatar-art"><span class="fisher-avatar" role="img" aria-label="Pescador ribeirinho com chapéu de palha"></span></div><div class="name">${escape(state.name)}</div><center><small>Pescador · nível ${lv}</small></center><div class="bar"><i style="width:${((state.xp - 35 * (lv - 1) ** 2) / (35 * lv ** 2 - 35 * (lv - 1) ** 2)) * 100}%"></i></div><small>${fmt(state.xp)} XP · próximo ${35 * lv ** 2}</small><div class="stat"><span>${icon("coin")} Moedas</span><b class="coin">${fmt(state.coins)}</b></div><div class="stat"><span>Espécies</span><b>${Object.keys(state.records).length}/30</b></div><div class="stat"><span>Capturas</span><b>${state.caught}</b></div></section>${fieldPanel(state, fieldAnalysis())}<section><div class="section-title">EQUIPAMENTO ATIVO</div>${recipes.map((r) => `<div class="gear-row"><span>${icon(r.id)}</span><div><b>${r.name} de ${state.gear[r.id] > 3 ? "expedição" : "iniciação"}</b><small>Nível ${state.gear[r.id]} · ${r.mat}</small></div></div>`).join("")}<div class="stat"><small>Conjunto equilibrado</small><b>${power(state).toFixed(1)}</b></div>${button("Abrir oficina", "workshop")}</section>`;
  $("eyebrow").textContent =
    worldMode === "town" ? "VILA RIBEIRINHA" : "BACIA AMAZÔNICA";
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
  $("content").innerHTML = content();
  updateEvent();
  $("right").innerHTML = automationPanel(state) + capturesPanel(state, recent, logs.filter((x) => !/ · nota /.test(x) && !/ escapou\.$/.test(x)).slice(0, 3).map(escape));
}
function updateEvent() {
  const el = $("event-banner");
  if (!el) return;
  const now = Math.max(Date.now(), state.last),
    ev = eventAt(now);
  el.className = ev.active ? "active" : "";
  el.textContent = ev.active
    ? "EVENTO · " + ev.name + " · " + ev.text + " · " + clock(ev.endsAt - now)
    : "Próximo evento: " + ev.next.name + " em " + clock(ev.startsAt - now);
}
function updateProgress() {
  updateEvent();
  $("cycle-status").textContent = phases[phase];
  $("cycle-bar").style.width = (tick / cycleSeconds(state)) * 100 + "%";
  if (worldMode !== "town") $("scene-label").textContent = phases[phase];
}
function content() {
  const feature = featureView(tab, state);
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
    case "map": {
      const target = analysisArea ?? state.area,
        an = analyzeArea(state, target, Math.max(Date.now(), state.last));
      const analyser = `<section class="panel hunt-analyser"><div class="view-heading"><div><span class="tag">ANALISADOR DE PESCA · NÍVEL ${areas[target][1]}</span><h2>${areas[target][0]}</h2></div><small class="muted">Estimativa com seu equipamento atual, isca natural e técnica do plano. Amostra simulada, não promessa.</small></div><div class="metrics-grid"><div><small>XP / hora</small><b>${fmt(an.xpH)}</b></div><div><small>Moedas / hora (vendendo)</small><b>${fmt(an.coinsH)}</b></div><div><small>Taxa de captura</small><b>${Math.round(an.captureRate * 100)}%</b></div><div><small>Fragmentos / hora</small><b>${an.fragmentsH}</b></div></div><h3>Encontros prováveis</h3><div class="drop-list">${an.species.map((x) => `<div>${fishThumb(x.id, "small")}<span>${state.records[x.id] ? fish[x.id].name : "Espécie desconhecida"}</span><b>${x.pct.toFixed(1)}%</b></div>`).join("")}<div><span class="unknown-fish">◆</span><span>Fragmento do rio (junto da captura)</span><b>6%</b></div></div></section>`;
      return analyser + `<div class="grid">${areas.map((a, i) => `<div class="card"><span class="tag">AMBIENTE ${i + 1}</span><h3>${a[0]}</h3><p>${a[3]}</p><small>Nível ${a[1]} ${i >= 3 ? "· requer canoa" : ""}</small><br>${state.unlocked.includes(i) ? button(state.area === i ? "Pescar aqui" : "Viajar", `travel:${i}`) : button(`Desbloquear · ${a[2]} ◉`, `unlock:${i}`, level(state) < a[1] || state.coins < a[2] || (i >= 3 && !state.boat))} ${button("Analisar", "analyze:" + i)}</div>`).join("")}</div>`;
    }
    case "bag": {
      const items = state.bag.filter(
        (c) =>
          bagFilter === "all" ||
          (bagFilter === "protected" ? c.protected : !c.protected),
      );
      return `<section class="panel"><div class="view-heading"><h2>Mochila · ${state.bag.length}/${capacity(state)}</h2>${button("Plano AFK", "afk")}</div><p class="muted">Madeira ${state.materials.madeira} · metal ${state.materials.metal} · fibra ${state.materials.fibra} · pesquisa ${state.research.points}</p><div class="preset-row">${button("Todas", "bag-filter:all")} ${button("Protegidas", "bag-filter:protected")} ${button("Comuns", "bag-filter:ordinary")}</div><p>${button("Vender não protegidas", "sell", !state.bag.some((c) => !c.protected))} ${button("Soltar não protegidas", "release", !state.bag.some((c) => !c.protected))}</p><details><summary>Gerenciar todas, incluindo protegidas</summary><p class="muted">Estas ações incluem seus exemplares novos, recordes e reservas de encomenda.</p>${button("Vender todas, incluindo protegidas", "sell-all", !state.bag.length)} ${button("Soltar todas, incluindo protegidas", "release-all", !state.bag.length)}</details></section><div class="grid inventory-grid">${
        items
          .slice()
          .reverse()
          .map(
            (c) =>
              `<article class="card"><h3>${fishThumb(c.id)}${fish[c.id].name} ${gradeBadge(c.id, c.weight)}</h3><p>${c.weight}kg · ${c.length}cm · ${c.value} moedas</p><span class="tag">${c.protected ? "Protegida · " : ""}${escape(c.tag || "registro comum")}</span><div class="item-actions">${button(c.protected ? "Desproteger" : "Proteger", "item-protect:" + encodeURIComponent(c.uid))} ${button("Estudar +3 pesquisa", "item-study:" + encodeURIComponent(c.uid))} ${button("Pendurar na parede", "trophy:" + encodeURIComponent(c.uid), state.activities.trophies.length >= trophySlots(state))} ${button("Vender", "item-sell:" + encodeURIComponent(c.uid))} ${button("Soltar", "item-release:" + encodeURIComponent(c.uid))}</div></article>`,
          )
          .join("") || '<div class="empty">Nenhum exemplar neste filtro.</div>'
      }</div>`;
    }
    case "catalog":
    case "research":
      return `<div class="panel"><h2>Atlas das águas</h2><p class="muted">${Object.keys(state.records).length} de 30 espécies registradas. Nomes científicos de referência; pesos, comprimentos e distribuição por ambiente são aproximações de gameplay, sem valor de orientação de pesca real.</p><a class="source" href="https://museudaamazonia.org.br/peixes/" target="_blank" rel="noreferrer">Conheça os peixes no Museu da Amazônia</a></div><div class="grid">${fish
        .map((f) => {
          let r = state.records[f.id];
          return `<div class="card">${r ? fishThumb(f.id) : '<span class="unknown-fish">?</span>'}<h3>${r ? f.name : "Ainda não registrada"}</h3><p><i>${r ? f.scientific : "Explore novos ambientes"}</i></p>${r ? `<small>${r.count} registros · recorde ${r.weight} kg / ${r.length} cm</small><br><a class="source" href="${taxonomy[f.id]?.sourceLink || f.source}" target="_blank" rel="noreferrer">Nomenclatura · GBIF${taxonomy[f.id]?.status === "SYNONYM" ? " (sinônimo; revisar)" : ""}</a>` : ""}</div>`;
        })
        .join("")}</div>`;
    case "workshop":
      return (
        workshopExtras(state) +
        `<div class="panel"><h2>Oficina do Bento</h2><p class="muted">Cada captura bem-sucedida entrega um componente. No mercado, há uma rota garantida para comprar madeira, metal e fibra. Equipamentos não quebram. O conjunto de isca é permanente; a ceva opcional do mercado é consumível.</p><p>Madeira ${state.materials.madeira} · Metal ${state.materials.metal} · Fibra ${state.materials.fibra}</p><small>A força usa a média dos cinco itens: melhore o conjunto.</small></div><div class="grid">${recipes.map((r) => `<div class="card"><h3>${icon(r.id)} ${r.name} · Nv. ${state.gear[r.id]}</h3><p>Próximo nível: ${r.base * state.gear[r.id]} ◉ + ${state.gear[r.id] * 2} ${r.mat}</p>${button(state.gear[r.id] === 10 ? "Nível máximo" : "Fabricar melhoria", `craft:${r.id}`, state.gear[r.id] >= 10 || state.coins < r.base * state.gear[r.id] || state.materials[r.mat] < state.gear[r.id] * 2)}</div>`).join("")}</div>`
      );
    case "market":
      return `<div class="panel"><h2>Mercado da Rosa</h2><p class="muted">Trocas simples com moeda interna. Sem compras reais.</p>${button("Vender todas as capturas", "sell", !state.bag.length)} ${button("Abrir mochila", "bag")}<h3>Iscas e suprimentos</h3><p>Ceva: ${state.baitStock} unidades. Aumenta a chance de captura em 8 pontos percentuais; consome uma por tentativa. Sem estoque, a pesca gratuita continua automaticamente.</p>${button("Comprar 10 cevas · 20 moedas", "buy:bait", state.coins < 20)} ${button(state.useBait ? "Ceva ativa · desativar" : "Ativar ceva", "bait-toggle")}<p><b>Ração de engorda</b>: +10 pontos de chance e exemplares 20% maiores. Estoque: ${state.supplies.racao}. Use pelo Plano AFK (campo Isca).</p>${button("Comprar 10 rações · 60 moedas", "buy-bait:racao", state.coins < 60)}<h3>Componentes · pacote com 5 por 30 moedas</h3>${["madeira", "metal", "fibra"].map((m) => button("Comprar " + m, `buy:${m}`, state.coins < 30)).join(" ")}</div>`;
    case "guild":
      return `<div class="panel"><h2>Encontro das Águas · desafios do dia</h2><p>${button("Encomendas e expedições", "activities")}</p><span class="tag">INDIVIDUAL LOCAL · SEM ADVERSÁRIOS SIMULADOS</span><p class="muted">Três categorias gratuitas, uma recompensa por categoria por dia UTC. Capturas ausentes contam no dia em que ocorreram.</p><div class="grid">${categories.map((c) => `<div class="card"><h3>${c.name}</h3><p>${c.value(state).toFixed(c.id === "weight" ? 1 : 0)} / ${c.goal} ${c.unit}</p>${button(state.tournament.claims.includes(c.id) ? "Prêmio recebido" : "Receber " + c.reward + " moedas", "tournament:" + c.id, c.value(state) < c.goal || state.tournament.claims.includes(c.id))}</div>`).join("")}</div></div><div class="panel"><h2>Seu caminho</h2><p class="muted">Escolha livremente uma especialização. A troca é gratuita; somente o caminho ativo concede seu bônus.</p>${[
        ["explorer", "Explorador · +15% XP de captura"],
        ["guardian", "Guardião · soltura: 15 XP e 10 moedas"],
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
        )}</div><div class="grid">${missions.map((m) => `<div class="card"><h3>${m.name}</h3><p>${m.text}</p><small>${Math.min(m.goal, m.value(state))}/${m.goal} · ${m.reward} moedas</small><br>${button(state.claims.includes(m.id) ? "Concluída" : "Receber recompensa", "mission:" + m.id, m.value(state) < m.goal || state.claims.includes(m.id))}</div>`).join("")}</div>`;
    case "home":
      return `<section class="panel trophy-wall"><span class="tag">PAREDE DE TROFÉUS · ${state.activities.trophies.length}/${trophySlots(state)}</span><h2>Seus maiores encontros</h2><p class="muted">Pendure exemplares da mochila (botão "Pendurar na parede"). A estrela marca o seu recorde pessoal da espécie. Cada nível da casa abre 2 espaços. Troféus saem da mochila e não são vendidos.</p><div class="grid cup-tiers">${state.activities.trophies.map((t, i) => `<div class="card trophy ${isRecordTrophy(state, t) ? "record" : ""}"><div class="plaque">${fishThumb(t.id)}</div><h3>${isRecordTrophy(state, t) ? "★ " : ""}${fish[t.id].name} ${gradeBadge(t.id, t.weight)}</h3><small>${t.weight} kg · ${t.length} cm</small><br>${button("Retirar", "trophy-remove:" + i)}</div>`).join("") || '<div class="empty">Parede vazia. Que tal começar pelo seu maior peixe?</div>'}</div></section><div class="panel"><h2>Uma casa à beira do rio</h2><p class="muted">Nível ${state.home} de 5. Cada melhoria aumenta em uma hora o limite de progresso ausente e amplia a casa na vila.</p>${button("Ampliar · " + 250 * (state.home + 1) + " moedas", "home-up", state.home >= 5 || state.coins < 250 * (state.home + 1))}<h3>Seu cais · nível ${state.dock}/3</h3><p>Cada melhoria adiciona 50 espaços à mochila e reduz o ciclo em 1 segundo. Atual: ${capacity(state)} espaços e ${cycleSeconds(state)} segundos por tentativa.</p>${button("Ampliar cais · " + 180 * (state.dock + 1) + " moedas + " + 4 * (state.dock + 1) + " madeira", "dock-up", state.dock >= 3 || state.coins < 180 * (state.dock + 1) || state.materials.madeira < 4 * (state.dock + 1))}</div>`;
    case "shipyard":
      return (
        boatView(state, boats) +
        `<div class="panel"><h2>Estaleiro do seu Joaquim</h2><p class="muted">Uma canoa abre o caminho para a floresta inundada, o canal e as expedições.</p><p>400 moedas + 12 madeira + 6 fibra</p>${button(state.boat ? "Canoa construída" : "Construir canoa", "boat", !!state.boat || state.coins < 400 || state.materials.madeira < 12 || state.materials.fibra < 6)}</div>`
      );
    default:
      return "";
  }
}
document.addEventListener("click", (e) => {
  let el = e.target.closest("[data-tab],[data-action]");
  if (!el || el.disabled) return;
  sound.unlock();
  if (el.dataset.tab) return navigate(el.dataset.tab);
  let [a, id] = el.dataset.action.split(":");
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
        toast(sell(state) + " moedas recebidas");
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
        toast(sell(state, true) + " moedas recebidas");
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
            : "Faltam moedas ou componentes.",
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
        toast(buyBait(state, id) ? "Isca comprada." : "Moedas insuficientes.");
        break;
      case "analyze":
        analysisArea = +id;
        break;
      case "auto-dest":
        if (!quickConfigure(state, { action: id }, Date.now()))
          toast("Não foi possível aplicar agora.");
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
