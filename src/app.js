import { num } from "./num.js?v=2.0.0-03a89e73";
import { grade as C_grade, wildPhase as C_wildPhase } from "./companions.js?v=2.0.0-03a89e73";
import { taxonomy } from "./taxonomy.js?v=2.0.0-03a89e73";
import { wikiScreen, wikiUi } from "./wiki.js?v=2.0.0-03a89e73";
import { applyCommand, COMMANDS } from "./commands.js?v=2.0.0-03a89e73";
import { setServerMarket, setTradeView, setWithdrawView, setMarketFocus, rmtSet, rmtUi } from "./marketview.js?v=2.0.0-03a89e73";
import { focusDescriptor, restoreFocus, captureUi, restoreUi } from "./focus.js?v=2.0.0-03a89e73";
import { countryCode, eventPresentation } from "./hud.js?v=2.0.0-03a89e73";
import { BOAT, FLAGS } from "./style.js?v=2.0.0-03a89e73";
import { celebrate as party, coinBurst } from "./celebrate.js?v=2.0.0-03a89e73";
import { JOBS, jobLevel } from "./jobs.js?v=2.0.0-03a89e73";
import { ACTS } from "./campaign.js?v=2.0.0-03a89e73";
import { LUCK_MAX, MOON_BONUS, moonPhase, moonFavored, weatherAt, VARIANTS, legendOfWeek, legendEnds, ALBINO_CHANCE, ENCANTADO_CHANCE } from "./week1.js?v=2.0.0-03a89e73";
import { environmentAt } from "./environment.js?v=2.0.0-03a89e73";
import { createSoundscape } from "./soundscape.js?v=2.0.0-03a89e73";
import { createSound, hookBeep, unlockHookSound } from "./audio.js?v=2.0.0-03a89e73";
for (const ev of ["pointerdown", "keydown", "touchstart"]) globalThis.addEventListener?.(ev, unlockHookSound, { passive: true });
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
} from "./journey.js?v=2.0.0-03a89e73";
import { contracts, expeditions, boats } from "./content.js?v=2.0.0-03a89e73";
import {
  featureView,
  workshopExtras,
  sessionSidebar,
  guidanceView,
  reportView,
  reasons,
  boatView,
  setPlanDraft,
  boatStyle,
  planLook,
  planBg,
} from "./views.js?v=2.0.0-03a89e73";
import { acquireLease, renewLease, releaseLease } from "./lease.js?v=2.0.0-03a89e73";
import { icon, pix, costChips } from "./icons.js?v=2.0.0-03a89e73";
import { gradeBadge, gradeOf } from "./quality.js?v=2.0.0-03a89e73";
import { seasonAt, pets, petLevelCost, PET_MAX, adoptPet, levelPet, petBonus } from "./seasons.js?v=2.0.0-03a89e73";
import { interiorScene } from "./interiors.js?v=2.0.0-03a89e73";
import { furniture, plaqueSlots, buyFurniture, toggleFurniture } from "./decor.js?v=2.0.0-03a89e73";
import { mountTrophy, removeTrophy, trophySlots, isRecordTrophy, trophyGrade } from "./trophies.js?v=2.0.0-03a89e73";
import { lang, setLang, translateTree, setFishNames, t } from "./i18n.js?v=2.0.0-03a89e73";
import { fishEn } from "./fish-names.js?v=2.0.0-03a89e73";
import { feedbackForm, sendFeedback } from "./feedback.js?v=2.0.0-03a89e73";
import { plateFor, automationPanel, capturesPanel, fieldPanel, worldMapView, sellCounter, questBoard, retentionPanel, achievementsView, bossesView, bossBar } from "./panels.js?v=2.0.0-03a89e73";
import { bossUnlocked } from "./bosses.js?v=2.0.0-03a89e73";
import { claimQuest, checkAchievements, tierNames } from "./progress.js?v=2.0.0-03a89e73";
import { sellSpecies, sellUpToGrade, tradeForFragment, gemShop, buyWithGems } from "./market.js?v=2.0.0-03a89e73";
import { analyzeArea } from "./analyser.js?v=2.0.0-03a89e73";
import { cloudReady, cloudToken, cloudAuth, cloudPush, cloudPull, cloudLogout, cloudWallet, cloudCheckout, cloudBuy, cloudMe, cloudCompleteProfile, cloudGame, cloudCmd, cloudMarket, cloudTrade, cloudCryptoCheckout, cloudWithdrawInfo, cloudWithdraw, cloudTradeList, cloudTradeBuy, cloudTradeCancel, onlineMode, setOnlineMode, guestChosen, setGuest, cloudForgot, cloudDeleteAccount, cloudOnline, cloudArena, cloudListCompanion, cloudListTank, cloudEquip, cloudSocial, cloudSocialGet, cloudRanking, cloudProfile } from "./cloud.js?v=2.0.0-03a89e73";
import { mountChatDock } from "./chatdock.js?v=2.0.0-03a89e73";
import { mountTutorial } from "./tutorial.js?v=2.0.0-03a89e73";
import { upcoming } from "./events.js?v=2.0.0-03a89e73";
import { gearArt, gearTier, GEAR_TIERS } from "./gearart.js?v=2.0.0-03a89e73";
import { nextStep, nextStepHtml } from "./nextstep.js?v=2.0.0-03a89e73";
import { visitorView, GUESTS } from "./visitor.js?v=2.0.0-03a89e73";
import { visitorPin, visitorCard } from "./visitorui.js?v=2.0.0-03a89e73";
import { foodPick as aqFoodPick, identity as aquaIdentity, STARTERS as AQ_STARTERS } from "./aquarium.js?v=2.0.0-03a89e73";
import { pullMarker, pullInZone, PULL_ZONE, shoalSpot } from "./engine.js?v=2.0.0-03a89e73";
import { socialScreen, soc, NEEDS, ACCOUNT_ONLY, keepReply, clock as countdown } from "./socialui.js?v=2.0.0-03a89e73";
import { pocketsScreen, pockets } from "./pocketsui.js?v=2.0.0-03a89e73";
import { entitlements } from "./premium.js?v=2.0.0-03a89e73";
import { lookScreen, lookUi, paintLooks, shownLook, equippedLook } from "./lookui.js?v=2.0.0-03a89e73";
import { setFisherLook } from "./art.js?v=2.0.0-03a89e73";
import { cosmetic } from "./cosmetics.js?v=2.0.0-03a89e73";
import { WB_TOP, WB_ALL } from "./worldboss.js?v=2.0.0-03a89e73";
import { aquaScreen, starterStage, aqUi, evoCls, towerGuess, towerPick } from "./aquaui.js?v=2.0.0-03a89e73";
import { battleLog, battleMs } from "./battleview.js?v=2.0.0-03a89e73";
import { voyage } from "./voyage.js?v=2.0.0-03a89e73";
import { mountTapTips } from "./taptip.js?v=2.0.0-03a89e73";
import { finishedSpots } from "./album.js?v=2.0.0-03a89e73";
import { gi, menuPic, mountIconDefs } from "./gameicons.js?v=2.0.0-03a89e73";
import { speciesCard } from "./speciescard.js?v=2.0.0-03a89e73";
import { ageFrom, validEmail, validUsername, validPassword, MIN_AGE } from "./account.js?v=2.0.0-03a89e73";
import { setWalletView, walletView, shopItems } from "./premium.js?v=2.0.0-03a89e73";
import { setServerConfig } from "./premium.js?v=2.0.0-03a89e73";
import { cloudConfig, isGuest, markGuest, cloudRmtDeposit, cloudKyc } from "./cloud.js?v=2.0.0-03a89e73";
import { bagUi, filteredBag } from "./bagview.js?v=2.0.0-03a89e73";
import { screenContent, shopUi, secUi } from "./screens.js?v=2.0.0-03a89e73";
import { eventAt, clock } from "./events.js?v=2.0.0-03a89e73";
import { openBox, equipRod, buySanctuary } from "./relics.js?v=2.0.0-03a89e73";
import { cupStatus, claimCupTier, cupRewards } from "./cup.js?v=2.0.0-03a89e73";
import { preloadArt, fishThumb } from "./art.js?v=2.0.0-03a89e73";
import { areas, fish, recipes, buildings, regions, regionOf, geo } from "./data.js?v=2.0.0-03a89e73";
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
} from "./engine.js?v=2.0.0-03a89e73";
import { load, persist, restore, BACKUP_KEY } from "./persistence.js?v=2.0.0-03a89e73";
import { startScene, readVisuals } from "./scene.js?v=2.0.0-03a89e73";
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
let paintSound = () => {};
// "Menos movimento" do jogo vale para a tela toda, não só para o rio.
const paintCalm = () => document.documentElement?.classList?.toggle("calm", !!visualPreferences.reduced);
// Música e ambiente do rio acompanham a tela, a hora e o clima. Só com o som ligado.
const scape = createSoundscape(() => {
  const env = environmentAt(Math.max(Date.now(), state.last), state.area);
  return { ...sound.settings, tab, phase: env.phase, weather: env.weather, battle: !!document.querySelector?.("#modal[open] .bt-stage") };
});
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
const fmt = (n) => num(Math.floor(n));
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
// Confirmação já no idioma escolhido.
// Pergunta com a cara do jogo (antes era a janela cinza do navegador). Resolve true só no botão de confirmar;
// Esc, Cancelar e toque fora contam como "não". pic: HTML pronto (peixe, ícone grande).
let asking = null;
function ask(s, pic = "❔") {
  if (asking) return Promise.resolve(false);
  const d = document.createElement("dialog");
  if (typeof d.showModal !== "function") return Promise.resolve(!!globalThis.confirm?.(t(s)));
  d.className = "ask";
  d.innerHTML = `<div class="ask-pic" aria-hidden="true">${pic}</div><p></p><div class="ask-act"><button class="ask-no">✕ <span></span></button><button class="primary ask-ok">✓ <span></span></button></div>`;
  d.querySelector("p").textContent = t(s);
  d.querySelector(".ask-no span").textContent = t("Cancelar");
  d.querySelector(".ask-ok span").textContent = t("Confirmar");
  d.setAttribute("aria-label", t(s));
  document.body.append(d);
  return (asking = new Promise((done) => {
    let yes = false;
    d.querySelector(".ask-ok").onclick = () => { yes = true; d.close(); };
    d.querySelector(".ask-no").onclick = () => d.close();
    d.onclick = (e) => { if (e.target === d) d.close(); };
    d.onclose = () => { d.remove(); asking = null; done(yes); };
    d.showModal();
    d.querySelector(".ask-no").focus();
    sound.play("open");
  }));
}
function toast(s) {
  const el = $("toast");
  el.textContent = t(s);
  el.style.display = "block";
  // Camada do topo do navegador: sem isto o aviso ficava atrás dos painéis e das janelas. Reabrir põe por cima da última janela.
  try { el.hidePopover?.(); el.showPopover?.(); } catch { /* navegador antigo: vale o z-index */ }
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.style.display = "none"; try { el.hidePopover?.(); } catch { /* já fechado */ } }, 3500);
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
// Brilho rápido na tela para épicos/lendários (some sozinho; respeita "reduzir movimento" via CSS).
const CATCH_LOOK = { legendary: ["★ LENDÁRIO ★", "dourado"], dourado: ["✦ DOURADO ✦", "dourado"], albino: ["🤍 ALBINO 🤍", "albino"], encantado: ["🔮 ENCANTADO 🔮", "encantado"], epic: ["◆ ÉPICO ◆", "epico"] };
function celebrate(kind, c) {
  if (typeof document === "undefined" || state.prefs?.lowFx || !document.body?.appendChild) return;
  const [title, stage] = CATCH_LOOK[kind] || CATCH_LOOK.epic;
  document.querySelectorAll?.(".catch-show").forEach((x) => x.remove());
  const el = document.createElement("div");
  el.className = "catch-show k-" + kind;
  el.setAttribute?.("aria-hidden", "true");
  el.innerHTML = `<div class="cs-stage" style="background-image:url('assets/art/cena/${stage}.webp')"><i class="cs-rays"></i>${fishThumb(c.id, "cs-fish")}${[12, 28, 46, 64, 82].map((x, i) => `<i class="cs-bub" style="left:${x}%;animation-delay:${i * 0.22}s"></i>`).join("")}</div><b>${title}</b><span>${escape(fish[c.id]?.name || "")}${c.weight ? " · " + c.weight + " kg" : ""}</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
// Itens raros que chegaram da caça do aquário (servidor): sino de drop + aviso.
function aquaDropSound(before, after) {
  if (!before || !after) return;
  const got = ["ficha", "perola", "fragmento", "ovo"].filter((k) => (after.items?.[k] || 0) > (before.items?.[k] || 0));
  const caught = (after.list?.length || 0) > (before.list?.length || 0) && (after.stats?.captured || 0) > (before.stats?.captured || 0);
  if (!got.length && !caught) return;
  if (state.prefs?.sndSpecial !== false) sound.play(caught ? "epic" : "drop");
  toast(caught ? "🎣 Seu peixe capturou um novo companheiro!" : "✨ Item raro: " + got.map((k) => ({ ficha: "Ficha de Chefe", perola: "Pérola Abissal", fragmento: "Fragmento Ancestral", ovo: "Ovo de cardume" })[k]).join(", "));
}
function handleResults(results, attempts, active, now) {
  for (const c of results) {
    const pf = state.prefs || {};
    if (attempts <= 2) {
      const rar = c.escaped ? 0 : fish[c.id]?.rarity || 1;
      const kind = c.escaped ? "escape" : c.golden || rar >= 5 ? "legendary" : rar >= 4 ? "epic" : c.newSpecies ? "discover" : c.gems || c.fragment ? "drop" : rar >= 3 ? "rare" : "capture";
      const special = !["capture", "escape"].includes(kind);
      if (special ? pf.sndSpecial !== false : pf.sndCatch !== false) sound.play(kind);
      if (special && !c.escaped && c.variant) celebrate(c.variant, c);
      else if (special && !c.escaped && (rar >= 4 || c.golden)) celebrate(c.golden ? "dourado" : rar >= 5 ? "legendary" : "epic", c);
    }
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
      const lvKey = "pf-lv-seen:" + (state.name || "");
      let seenLv = 0; try { seenLv = Number(globalThis.localStorage?.getItem(lvKey)) || 0; } catch { /* sem storage */ }
      shownLevel = lvNow;
      // Anuncia só nível nunca anunciado (estado da nuvem pode chegar depois do local).
      if (lvNow > seenLv) { try { globalThis.localStorage?.setItem(lvKey, String(lvNow)); } catch { /* sem storage */ } levelUp(lvNow); }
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
const winHistory = [];
function modal(html) {
  modalReturn = focusDescriptor(document.activeElement);
  $("modal-content").innerHTML = html;
  translateTree($("modal-content"));
  const heading = $("modal-content").querySelector?.("h2");
  if (heading) {
    heading.id = "modal-title";
    $("modal").setAttribute("aria-labelledby", "modal-title");
  }
  translateTree($("close")?.parentElement ? $("close") : $("modal-content"));
  $("modal").showModal();
  sound.play("open");
}
function log(s) {
  logs.unshift(s);
  logs = logs.slice(0, 8);
}
const online = { on: startOnline, ready: false, syncAt: 0, carry: 0, busy: false };
// Aplica o estado devolvido pelo servidor (fonte da verdade) e mostra as capturas que ele simulou.
function applyServer(view) {
  if (!soc.me && !loadMe.t) { loadMe.t = 1; setTimeout(loadMe, 0); }
  if (!view?.state) return;
  const wasAuto = state.auto;
  aquaDropSound(state.aqua, view.state.aqua);
  state = view.state;
  online.ready = true;
  online.syncAt = Date.now();
  if (Number.isFinite(view.serverNow)) online.skew = view.serverNow - Date.now();
  online.carry = (state.run?.carryMs || 0) / 1000;
  runtimeLast = online.syncAt;
  handleResults(view.results || [], view.attempts || 0, wasAuto, online.syncAt);
  starterNudge();
}
// Uma vez por sessão: quem ainda não escolheu o peixe inicial recebe o convite.
let starterNudged = false;
function starterNudge() {
  if (starterNudged || !online.on || state.aqua?.starter || loginGate) return;
  starterNudged = true;
  setTimeout(() => {
    if ($("modal")?.open) return;
    modal(starterStage());
    $("modal").classList?.add("starter-gift");
    $("modal").addEventListener?.("close", () => $("modal").classList?.remove("starter-gift"), { once: true });
  }, 1200);
}
let nearbyAt = 0;
async function loadNearby() {
  if (!online.on || isGuest() || Date.now() - nearbyAt < 30000) return;
  nearbyAt = Date.now();
  const el = $("nearby"); if (!el) return;
  try {
    const r = await cloudSocialGet("nearby");
    const list = r.status === 200 ? r.json.list || [] : [];
    el.hidden = !list.length;
    el.innerHTML = list.length ? `<small>🛶 Pescando aqui:</small>${list.map((p) => `<span class="canoe" style="--boat-hue:${BOAT[p.boat]?.[1] || 0}deg" title="${escape(p.username)} · nível ${p.lv}">${FLAGS[p.flag] || "🚩"} ${escape(p.username)}</span>`).join("")}` : "";
  } catch {}
}
async function onlinePoll() {
  loadNearby();
  if (!online.on || online.busy) return;
  online.busy = true;
  const r = await cloudGame();
  online.busy = false;
  if (r.status === 200) {
    applyServer(r.json);
    if (tab === "aqua") contentDirty = true;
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
  cheer(a, r.json.outcomes?.[0], id, args);
  render();
  if (a.startsWith("market-")) refreshMarket();
}
// ===== Comunidade =====
async function loadMe() { if (!online.on || soc.me) return; try { const m = await cloudMe(); if (m.status === 200 && m.json.username) { soc.me = m.json.username; render(); } } catch {} }
// No celular o detalhe abre abaixo da lista: leva a tela até ele.
function showBelow(sel, block = "start") {
  const el = document.querySelector?.(sel);
  if (el && innerWidth < 900) el.scrollIntoView?.({ block, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
async function socLoad(which = NEEDS[soc.sub] || []) {
  if (!online.on) return;
  if (!soc.me) {
    const m = await cloudMe();
    if (m.status === 200) soc.me = m.json.username || "";
  }
  for (const k of which) {
    if (isGuest() && ACCOUNT_ONLY.includes(k)) continue;
    let r;
    if (k === "ranking") r = await cloudRanking(soc.rank);
    else if (k === "profile") r = await cloudProfile(soc.profile || soc.me);
    else if (k === "chat") r = await cloudSocialGet("chat", "ch=" + soc.chat);
    else if (k === "dm") r = soc.dmWith ? await cloudSocialGet("dm", "with=" + encodeURIComponent(soc.dmWith)) : null;
    else if (k === "items") r = await cloudSocialGet("items", soc.itemSel ? "item=" + soc.itemSel : "");
    else r = await cloudSocialGet(k);
    keepReply(soc.data, k, r);
    if (k === "wboss" && r?.status === 200) cheerBoss(r.json);
  }
  if (soc.sub === "chat" && !soc.data.guild && !isGuest()) {
    const g = await cloudSocialGet("guild");
    if (g.status === 200) soc.data.guild = g.json;
  }
  contentDirty = true;
  render();
  const box = document.querySelector?.("#soc-chat-box, .chat-box");
  if (box) box.scrollTop = box.scrollHeight;
}
async function socPost(route, body, reload = NEEDS[soc.sub], okMsg = "") {
  const r = await cloudSocial(route, body);
  if (r.status !== 200) return toast(r.json.error || "Não foi possível agora."), false;
  if (r.json.state) applyServer({ state: r.json.state });
  if (okMsg) toast(okMsg);
  await socLoad(reload);
  return true;
}
// Envia e já limpa o campo; se o servidor recusar, o texto volta.
function sayIt(sel, route, body) {
  const el = document.querySelector?.(sel), text = (el?.value || "").trim();
  if (!text) return;
  el.value = "";
  socPost(route, body(text), [route]).then((ok) => { const now = document.querySelector?.(sel); if (!ok && now && !now.value) now.value = text; });
}
// Enter nos campos da Comunidade faz o mesmo que o botão ao lado.
const ENTER = { "soc-dm-text": ["dm-send"], "soc-chat-text": ["chat-send"], "soc-friend": ["friend-add", ""], "soc-g-amount": ["guild", "donate"], "soc-g-name": ["guild", "create"], "soc-g-tag": ["guild", "create"] };
function socialAction(op, id) {
  const val = (sel) => document.querySelector?.(sel)?.value ?? "";
  switch (op) {
    case "sub": if (tab !== "social") tab = "social"; soc.sub = id; if (id === "perfil") soc.profile = ""; socLoad(); break;
    case "rank": soc.rank = id; socLoad(["ranking"]); return;
    case "profile": soc.profile = id; soc.sub = "perfil"; socLoad(["profile"]); break;
    case "showcase": {
      const uids = [...document.querySelectorAll(".soc-show:checked")].map((x) => x.value).slice(0, 6);
      runCommand("showcase", "", { uids, bio: val("#soc-bio") });
      setTimeout(() => socLoad(["profile"]), 800);
      break;
    }
    case "friend-add": socPost("friends", { op: "add", username: id || val("#soc-friend").trim() }, ["friends"], soc.data.friends?.incoming?.some((f) => f.username === id) ? "🎉 Agora vocês são amigos!" : "Pedido de amizade enviado."); return;
    case "friend-rem": return void ask("Remover " + id + "?", "👥").then((ok) => ok && socPost("friends", { op: "remove", username: id }, ["friends"]));
    case "dm": soc.dmWith = id; socLoad(["dm", "friends"]).then(() => showBelow("#content .fr-right", "end")); return;
    case "dm-send": sayIt("#soc-dm-text", "dm", (text) => ({ to: soc.dmWith, text })); return;
    case "chat": soc.chat = id; socLoad(["chat"]); return;
    case "wboss": hitBoss(); return;
    case "chat-send": sayIt("#soc-chat-text", "chat", (text) => ({ ch: soc.chat, text })); return;
    case "chat-stk": socPost("chat", { ch: soc.chat, text: `:${id}:` }, ["chat"]); return;
    case "dm-stk": socPost("dm", { to: soc.dmWith, text: `:${id}:` }, ["dm"]); return;
    case "report": return void ask("Denunciar mensagem de " + id + " para a moderação?", "🚩").then((ok) => ok && socPost("report", { username: id }, [], "Denúncia enviada."));
    case "guild": {
      const body = { op: id };
      if (id === "create") Object.assign(body, { name: val("#soc-g-name"), tag: val("#soc-g-tag") });
      if (id === "donate") body.amount = Number(val("#soc-g-amount"));
      const done = { donate: "💰 Doação entregue!", leave: "Você saiu da guilda." }[id] || "";
      const go = () => socPost("guild", body, ["guild"], done || (id === "create" ? "" : "Feito.")).then((ok) => {
        if (ok && id === "create") party({ img: "assets/art/social/guilda.webp", title: "🛡️ " + body.name, sub: body.tag.toUpperCase(), bits: "🛡️✨🎉" });
      });
      if (id !== "leave") return void go();
      return void ask("Sair da guilda?", "🛡️").then((ok) => ok && go());
    }
    case "guild-join": socPost("guild", { op: "join", id }, ["guild"], "Bem-vindo à guilda!"); return;
    case "guild-kick": return void ask("Remover " + id + " da guilda?", "🛡️").then((ok) => ok && socPost("guild", { op: "kick", username: id }, ["guild"]));
    case "tourney": return void ask("Inscrever o time atual? A inscrição é cobrada agora.", "🏅").then((ok) => ok && socPost("tourney", { id }, ["tourney"], "Inscrito!"));
    case "item": soc.itemSel = id; socLoad(["items"]).then(() => showBelow("#content .im-detail")); return;
    case "item-f": soc.itemF = id; break;
    case "item-sell": socPost("items", { op: "sell", item: soc.itemSel, qty: Number(val("#soc-sell-qty")), price: Number(val("#soc-sell-price")) }, ["items"], "Anunciado."); return;
    case "item-buy": socPost("items", { op: "buy", id, qty: Number(val("#q-" + id)) }, ["items"], "Comprado."); return;
    case "item-cancel": socPost("items", { op: "cancel", id }, ["items"]); return;
  }
  contentDirty = true;
  render();
}
setInterval(() => {
  if (tab === "social" && online.on && !document.hidden && (soc.sub === "chat" || (soc.sub === "amigos" && soc.dmWith))) socLoad(soc.sub === "chat" ? ["chat"] : ["dm"]);
}, 6000);
// Golpe no chefe do servidor: o peixe da frente salta no chefe e o dano aparece na cena.
async function hitBoss() {
  const r = await cloudSocial("wboss", { op: "hit" });
  if (r.status !== 200) return toast(r.json.error || "Não foi possível agora.");
  await socLoad(["wboss"]);
  const box = document.querySelector?.(".ui-banner.wboss"), lead = state.aqua?.list?.find((c) => c.uid === state.aqua.team[0]);
  if (!box) return;
  const el = document.createElement("div");
  el.className = "wb-hit";
  el.innerHTML = `${lead ? fishThumb(lead.id) : ""}<b>−${fmt(r.json.dmg)}</b>`;
  box.append(el);
  setTimeout(() => el.remove(), 1800);
}
// Relógios da tela: andam sozinhos, sem redesenhar; quando zeram, o chefe é consultado de novo.
let bossPoll = 0;
setInterval(() => {
  if (typeof document === "undefined" || document.hidden) return;
  const now = Date.now();
  let zero = false;
  for (const el of document.querySelectorAll?.("[data-until]") || []) { const left = Number(el.dataset.until) - now; el.textContent = countdown(left); zero ||= left <= 0; }
  if (tab !== "social" || soc.sub !== "chefe" || !online.on) return;
  bossPoll++;
  if ((zero && bossPoll > 2) || (soc.data.wboss?.live && bossPoll >= 15)) { bossPoll = 0; socLoad(["wboss"]); }
}, 990);
async function saveLook(look) {
  const r = await cloudEquip(look);
  if (r.status !== 200) return toast(r.json.error || "Entre na sua conta para equipar visuais.");
  setWalletView(r.json);
  lookUi.trying = null;
  toast("Visual salvo!");
  contentDirty = true;
  render();
}
function lookAction(op, id) {
  const base = lookUi.trying || equippedLook();
  switch (op) {
    case "slot": lookUi.slot = id; break;
    case "try": { const c = cosmetic(id); if (c) lookUi.trying = { ...base, [c.slot]: base[c.slot] === id && lookUi.trying ? "" : id }; break; }
    case "stop": lookUi.trying = null; break;
    case "clear": lookUi.trying = null; saveLook({}); return;
    case "save": saveLook(lookUi.trying || {}); return;
    case "equip": { const c = cosmetic(id); if (c) saveLook({ ...equippedLook(), [c.slot]: id }); return; }
    case "off": saveLook({ ...equippedLook(), [id]: "" }); return;
  }
  contentDirty = true;
  render();
}
// Ações do aquário: viram comandos "aqua" (servidor autoritativo) ou chamadas da arena.
async function arenaCall(op) {
  const r = await cloudArena(op);
  if (r.status !== 200) {
    if (!op) aqUi.arena = { error: r.json.error || "Arena indisponível." };
    else toast(r.json.error || "Arena indisponível.");
  } else {
    aqUi.arena = r.json;
    if (r.json.state) applyServer({ state: r.json.state, rev: r.json.state.rev });
    if (op === "defense") toast("🛡️ Defesa pronta!");
    if (r.json.fight?.log?.length) showBattle(r.json.fight, `⚔ ${escape(r.json.fight.foe)}`);
  }
  contentDirty = true;
  render();
}
// Janela da arena: a luta roda e o som do desfecho toca quando ela termina.
function showBattle(b, title) {
  if ($("modal").open) $("modal").close?.();
  modal(`<div class="legend-arena"><h2>${title}</h2>${battleLog(b)}</div>`);
  if (state.prefs?.sndBoss !== false) setTimeout(() => sound.play(b.won ? "victory" : "defeat"), battleMs(b));
}
// Duelo contra o chefão lendário: arena própria (janela), equipe × chefão, com o combate animado.
async function legendDuel(r) {
  if (!online.on) return toast("O duelo contra chefões é no modo online (conta conectada).");
  const res = await cloudCmd([{ a: "aqua", id: "legend", args: { id: r } }]);
  if (res.status !== 200) return toast(res.json.error || "Sem conexão.");
  applyServer(res.json);
  const out = res.json.outcomes?.[0];
  if (!out?.battle) return toast(out?.msg || "Não foi possível duelar.");
  const b = out.battle;
  showBattle(b, `👑 ${escape(fish[b.foe[0].id].name)} · Nv ${b.foe[0].lv}`);
  if (!b.won) setTimeout(() => toast(out.msg || ""), battleMs(b));
  contentDirty = true;
  render();
}
// Batalha com registro: online chama o servidor direto para receber o log.
async function battleCmd(sub, args) {
  if (!online.on) return toast("Só no modo online.");
  const r = await cloudCmd([{ a: "aqua", id: sub, args }]);
  if (r.status !== 200) return toast(r.json.error || "Sem conexão.");
  applyServer(r.json);
  const out = r.json.outcomes?.[0];
  if (out?.battle?.log?.length) showBattle(out.battle, sub === "train" ? "🎯 Treino" : sub === "tower" ? "🗼 Torre" : `👑 ${escape(fish[out.battle.foe?.[0]?.id]?.name || "Chefe")}`);
  else if (out?.msg) toast(out.msg);
  contentDirty = true;
  render();
}
function aquaAction(op, id) {
  const val = (sel) => document.querySelector?.(sel)?.value;
  const [x, y] = id.split("|");
  const cmd = (sub, args) => runCommand("aqua", sub, args);
  switch (op) {
    case "sub":
      aqUi.sub = id;
      if (id === "arena") arenaCall("");
      break;
    case "zone": aqUi.zone = Number(id); break;
    case "focus": aqUi.focus = aqUi.focus === id ? null : id;
      // Leva até a ficha: ela abre abaixo da equipe, fora da vista no celular.
      if (aqUi.focus) setTimeout(() => document.querySelector?.("#content .aq-focusbar")?.scrollIntoView?.({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60);
      break;
    case "adopt": cmd("adopt", { uid: id }); break;
    case "starterok": $("modal").close?.(); cmd("starter", { idx: Number(id) }); break;
    case "starter": {
      const st = AQ_STARTERS[Number(id)];
      if (st) ask(`Escolher ${st.title} como seu peixe inicial? A escolha é única.`, fishThumb(st.id)).then((ok) => ok && cmd("starter", { idx: Number(id) }));
      break;
    }
    case "feed": { const food = aqFoodPick(state, Number(y) || 5).map((c) => c.uid); if (food.length) cmd("feed", { uid: decodeURIComponent(x), food }); break; }
    case "mission": cmd("mission", { id }); break;
    case "mclaim": cmd("mission-claim", {}); break;
    case "team-add": {
      const team = (state.aqua?.team || []).filter((u) => u !== id);
      cmd("team", { uids: state.aqua?.team?.includes(id) ? [id, ...team] : [...(state.aqua?.team || []), id].slice(0, 5) });
      break;
    }
    case "pick": aqUi.pick = Number(id); aqUi.pickTab = state.aqua?.list?.length > (state.aqua?.team?.length || 0) ? "reserva" : "pesca"; break;
    case "pickclose": aqUi.pick = null; break;
    case "picktab": aqUi.pickTab = id; break;
    case "pickel": aqUi.pickEl = Number(id); break;
    case "pickset": { const team = [...(state.aqua?.team || [])].filter((u) => u !== id); team.splice(Math.min(aqUi.pick ?? team.length, team.length), 0, id); aqUi.pick = null; cmd("team", { uids: team.slice(0, 5) }); break; }
    case "pickadopt": aqUi.pick = null; cmd("adopt", { uid: id }); break;
    case "team-rem": cmd("team", { uids: (state.aqua?.team || []).filter((u) => u !== id) }); break;
    case "hunt": cmd("hunt", { zone: Number(val("#aq-zone")) }); break;
    case "stop": cmd("stop", {}); break;
    case "seek": cmd("focus", { uid: decodeURIComponent(x), key: y }); break;
    case "heal": cmd("heal", { item: id }); break;
    case "hatch": cmd("hatch", {}); break;
    case "incubate": cmd("incubate", {}); break;
    case "boss": battleCmd("boss", { id: Number(id) }); return;
    case "tower": ask(Number(id) > Math.max(10, towerPick(state)) ? `⚠️ Sua equipe deve parar no andar ${towerGuess(state)}. Gastar ${Number(id) / 10} 🎟️ mesmo assim?` : `Subir até o andar ${id}? Custa ${Number(id) / 10} ficha(s).`, "🗼").then((ok) => ok && cmd("tower", { floors: Number(id) })); break;
    case "train": aqUi.train = { lv: Number(val("#aq-train-lv")) || 1, area: Number(val("#aq-train-area")) || 0 }; battleCmd("train", aqUi.train); return;
    case "calc": {
      const genes = [...document.querySelectorAll(".calc-gene")].map((x) => Math.max(1, Math.min(31, Math.floor(Number(x.value) || 1))));
      const qn = id === "qr" ? val("#calc-qr") : val("#calc-q"), nid = Number(val("#calc-id")) || 0, k = aqUi.calc;
      aqUi.calc = { ...k, id: nid, genes, q: Math.max(0, Math.min(100, Number(qn) || 0)) / 100, lv: Math.max(1, Math.min(500, Number(val("#calc-lv")) || 1)), ...(nid !== k.id ? { uid: "", ini: false } : {}) };
      break;
    }
    case "bossinfo": aqUi.bossInfo = aqUi.bossInfo === Number(id) ? null : Number(id); break;
    case "calcp": aqUi.calc = { ...aqUi.calc, purity: Number(id) || 0 }; break;
    case "calcs": aqUi.calc = { ...aqUi.calc, special: !aqUi.calc.special }; break;
    case "calcph": aqUi.calc = { ...aqUi.calc, ph: Number(id) || 0 }; break;
    case "calctab": aqUi.calc = { ...aqUi.calc, tab: id }; break;
    case "calcreset": aqUi.calc = { id: aqUi.calc.id, genes: [16, 16, 16, 16, 16, 16], q: 0.5, purity: 0, special: false, lv: 1, ph: 0, tab: "calc" }; break;
    case "calcclose": aqUi.sub = aqUi.calcBack || "time"; break;
    case "cmpsel": aqUi.cmp = [val("#pc-ca") || undefined, val("#pc-cb") || undefined]; break;
    case "cmpa": aqUi.cmp = [id, (aqUi.cmp || [])[1]]; break;
    case "cmpb": aqUi.cmp = [(aqUi.cmp || [])[0], id]; break;
    case "cmpclear": aqUi.cmp = []; break;
    case "simlv": aqUi.simLv = { ...(aqUi.simLv || {}), [id]: Math.max(1, Math.min(500, Math.floor(Number(val("#aq-sim-lv")) || 1))) }; break;
    case "calcbag": { const c = state.bag.find((f) => f.uid === id); if (c) { const t = aquaIdentity({ uid: c.uid, id: c.id, w: c.weight, b: "", v: 6, lv: 1, xp: 0, ph: C_wildPhase(c.uid), rf: [0, 0, 0, 0, 0, 0], hp: 1 }); aqUi.calc = { id: c.id, genes: [...t.genes], q: t.quality, purity: t.purity, special: t.special, lv: 1, ph: C_wildPhase(c.uid), uid: "", ini: false, tab: "calc" }; aqUi.calcBack = "time"; aqUi.sub = "calc"; return navigate("aqua"); } break; }
    case "calcfish": { const c = state.aqua?.list?.find((f) => f.uid === id); if (c) { const t = aquaIdentity(c); aqUi.calc = { id: c.id, genes: [...t.genes], q: t.quality, purity: t.purity, special: t.special, lv: c.lv, ph: c.ph || 0, uid: c.uid, ini: !!c.ini, sh0: c.sh === true, g0: C_grade({ genes: t.genes, purity: t.purity, quality: t.quality, special: t.special }), tab: "calc" }; } aqUi.calcBack = aqUi.sub === "calc" ? "time" : aqUi.sub; aqUi.sub = "calc"; break; }
    case "expand": cmd("expand", {}); break;
    case "evolve": cmd("evolve", { uid: id }); break;
    case "unlock": cmd("unlock", { uid: id }); break;
    case "refine": cmd("refine", { uid: x, stat: Number(y) }); break;
    case "relic": { const k = Object.keys(state.aqua?.items || {}).find((r) => /^rel\d+$/.test(r) && state.aqua.items[r] > 0); if (k) cmd("refine", { uid: x, stat: Number(y), relic: k }); break; }
    case "sell": ask("Vender este companheiro por ouro?", fishThumb(state.aqua?.list?.find((c) => c.uid === id)?.id ?? 0)).then((ok) => ok && cmd("sell", { uid: id })); break;
    case "release": ask("Soltar este companheiro? Ele some do aquário.", fishThumb(state.aqua?.list?.find((c) => c.uid === id)?.id ?? 0)).then((ok) => ok && cmd("release", { uid: id })); break;
    case "tankcraft": cmd("tank-craft", {}); break;
    case "tankmerge": cmd("tank-merge", { r: Number(id) }); break;
    case "tankuse": cmd("tank-use", { n: Number(id) }); break;
    case "xshare": cmd("xshare", { uid: id }); break;
    case "tanklist": {
      const price = Math.floor(Number(val("#tp-" + id)));
      cloudListTank(Number(id), price).then((r) => { if (r.status !== 200) return toast(r.json.error || "Não foi possível anunciar."); applyServer({ state: r.json.state, rev: r.json.state.rev }); toast("Aquário anunciado no Mercado."); contentDirty = true; render(); });
      break;
    }
    case "nadd": cmd("nursery-add", { uid: x, el: Number(y) }); break;
    case "nrem": cmd("nursery-remove", { uid: id }); break;
    case "nup": cmd("nursery-up", { el: Number(id) }); break;
    case "buy": cmd("buy", { item: x, qty: Number(y) }); break;
    case "capture": cmd("capture", { on: !!document.querySelector?.("#aq-cap-on")?.checked, min: Number(val("#aq-cap-min")), hook: Number(val("#aq-cap-hook")), bait: val("#aq-cap-bait") || "" }); break;
    case "list": {
      const price = Math.floor(Number(val("#aq-price")));
      cloudListCompanion(id, price).then((r) => {
        if (r.status !== 200) return toast(r.json.error || "Não foi possível anunciar.");
        applyServer({ state: r.json.state, rev: r.json.state.rev });
        aqUi.focus = null;
        toast("Anunciado no mercado de diamantes.");
        contentDirty = true;
        render();
      });
      break;
    }
    case "arena-load": arenaCall(""); break;
    case "arena-def": arenaCall("defense"); break;
    case "arena-fight": arenaCall("fight"); break;
    case "arena-claim": arenaCall("claim"); break;
  }
  contentDirty = true;
  render();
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
  cheer(a, res, id, args);
  return res;
}
// Comemora o que o jogador acabou de conquistar.
function cheer(a, res, id = "", args = null) {
  if (!res?.ok) return;
  if (["quest", "login", "weekly", "wchest", "track", "milestone", "cup-claim", "deliver-contract", "claim-expedition", "project"].includes(a)) sound.play("reward");
  if (a === "travel") voyage({ img: `assets/art/chegada/porto-${regionOf(state.area)}.webp`, spot: plateFor(state.area), name: areas[state.area][0], sub: `${geo[state.area].flag} ${geo[state.area].country}`, boat: state.boat ? boatStyle(state.boat) : "" });
  else if (a === "aqua" && id === "starter") party({ img: "assets/art/janela/inicial.webp", html: fishThumb(AQ_STARTERS[args?.idx]?.id ?? 0), title: "🎉 Novo parceiro!", sub: AQ_STARTERS[args?.idx]?.title || "", bits: "🫧✨🐟" });
  else if (a === "aqua" && ["evolve", "hatch", "refine", "mission-claim", "tower"].includes(id)) cheerAqua(id, args, res);
  else if (["boat", "boat-up", "home-up", "dock-up", "facility", "craft"].includes(a)) cheerBuild(a, id);
  else if (["sell", "sell-all", "sell-grade", "sell-species", "item-sell"].includes(a) || ((a === "bulk" || a === "aqua") && id === "sell")) coinBurst(res.msg);
  else if (a === "claim-expedition") { const x = expeditions.find((e) => e.id === state.activities.expedition?.id); if (x) party({ img: `assets/art/chegada/porto-${regionOf(x.area)}.webp`, title: "🧭 Expedição cumprida!", sub: `+${fmt(x.reward)} 🪙 · +${x.research} 📖 · +1 ⚙️`, bits: "🧭🪙✨" }); }
  else if (a === "deliver-contract") party({ img: "assets/art/janela/mural.webp", title: "📦 Encomenda entregue!", bits: "📦🪙✨" });
  else if (a === "project") party({ img: "assets/art/janela/ciencia.webp", title: "🔬 Pesquisa concluída!", sub: areas[+id]?.[0] || "", bits: "🔬📖✨" });
  else if (a === "cup-claim") party({ img: "assets/art/social/podio.webp", title: "🏆 Prêmio da copa!", bits: "🏆🪙✨" });
  else if (a === "breed") party({ img: "assets/art/ui-breed.webp", title: "🥚 Nasceu um filhote!", sub: fish[state.aqua?.list?.at(-1)?.id]?.name || "", bits: "🥚✨🐟" });
  else if (a === "visit-give") { sound.play("reward"); const g = GUESTS.find((x) => res.msg.startsWith(x.name)); party({ img: "assets/art/cena/porto.webp", html: g ? `<img class="visit-face" src="assets/art/rio/${g.face}.webp" width="120" height="120" alt="">` : "", title: "💛 Pedido entregue!", sub: res.msg.split(": ")[1] || "", bits: "💛🪙🐟" }); }
  else if (a === "rio-act") { const d = ACTS[(state.campaign | 0) - 1]; if (d) party({ img: `assets/art/rio/ato-${d.id}.webp`, title: `✅ ${d.title}`, bits: "🪙⚪🌿" }); }
}
// Cena própria ao evoluir, chocar, refinar e voltar de missão, com o peixe de verdade no centro.
function cheerAqua(op, args, res) {
  const list = state.aqua?.list || [], c = op === "hatch" ? list.at(-1) : list.find((x) => x.uid === args?.uid);
  if (op === "tower") {
    const m = res.msg || "", sum = (re) => [...m.matchAll(re)].reduce((n, x) => n + Number(x[1].replace(/\./g, "")), 0), eggs = (m.match(/Ovo/g) || []).length, frags = (m.match(/Fragmento/g) || []).length;
    return party({ img: "assets/art/aquario/torre.webp", title: `🗼 ${m.match(/andar (\d+)/)?.[1] || 0}º andar`, sub: [[sum(/([\d.]+) ouro/g), "🪙"], [sum(/(\d+) pérola/g), "⚪"], [eggs, "🥚"], [frags, "🦴"]].filter(([n]) => n).map(([n, i]) => `${i} ${fmt(n)}`).join("  ·  "), bits: "🪙⚪✨" });
  }
  if (op === "mission-claim") return party({ img: `assets/art/batalha/${/falhou/.test(res.msg || "") ? "derrota" : "vitoria"}.webp`, title: /falhou/.test(res.msg || "") ? "Voltaram cansados" : "Missão cumprida!", sub: res.msg?.match(/\+.*/)?.[0] || "", bits: "🪙🐟✨" });
  if (!c || (op === "refine" && ![5, 10].includes(c.rf?.[Number(args?.stat)]))) return; // refino: só nos marcos +5 e +10
  const who = { html: fishThumb(c.id, evoCls(c)) };
  if (op === "evolve") party({ img: "assets/art/aquario/evoluir.webp", ...who, title: "🌟 Evoluiu!", sub: fish[c.id].name, bits: "🌟✨💫" });
  else if (op === "hatch") party({ img: "assets/art/aquario/chocar.webp", ...who, title: "🥚 Nasceu!", sub: fish[c.id].name, bits: "🥚✨🐟" });
  else party({ img: "assets/art/aquario/refinar.webp", ...who, title: `🔨 +${c.rf?.[Number(args?.stat)] || 1}`, sub: fish[c.id].name, bits: "🔨✨💎" });
}
// Obras e melhorias: o barco novo entra na água, a casa cresce, a vara brilha a cada marco.
function cheerBuild(a, id) {
  sound.play("forge");
  if (a === "boat" || a === "boat-up") party({ img: "assets/art/obra/barco.webp", html: `<span class="boat-img" style="${boatStyle(state.boat).replace(/"/g, "&quot;")}"></span>`, title: "⛵ Barco novo!", sub: boats.find((b) => b.level === state.boat)?.name || "Canoa", bits: "🎉⛵✨" });
  else if (a === "home-up" || a === "dock-up") party({ img: "assets/art/obra/casa.webp", title: a === "home-up" ? "🏠 Casa ampliada!" : "🪵 Cais ampliado!", sub: "★".repeat(a === "home-up" ? state.home : state.dock), bits: "🔨🏠✨" });
  else if (a === "facility") party({ img: "assets/art/obra/oficina.webp", title: "🔧 Melhoria pronta!", sub: "★".repeat(state.improvements?.[id] || 1), bits: "🔨⚙️✨" });
  else if (a === "craft" && state.gear[id] % 10 === 0) { const n = state.gear[id], up = gearTier(n) > gearTier(n - 1); party({ img: "assets/art/oficina/forja.webp", html: gearArt(id, n, "big"), title: t(recipes.find((r) => r.id === id)?.name || "Equipamento") + (up ? " · " + t(GEAR_TIERS[gearTier(n)].name) : ""), sub: `${t("Nível")} ${n}`, bits: up ? "🌟✨💎" : "🔨🎣✨" }); }
}
// Coleção de um ponto de pesca completa (só comemora o que foi completado com o jogo aberto).
let albumSeen = null;
function cheerAlbum() {
  const n = Object.keys(state.records).length;
  if (albumSeen?.n === n) return;
  const done = finishedSpots(state);
  if (albumSeen && n > albumSeen.n && n - albumSeen.n < 50) for (const i of done) if (!albumSeen.done.includes(i)) party({ img: "assets/art/colecao/completa.webp", title: "📖 Coleção completa!", sub: areas[i][0], bits: "🐟⭐🏅" });
  albumSeen = { n, done };
}
let jobSeen = null;
function cheerJob() {
  const j = JOBS.findIndex((x) => x.id === state.job);
  if (j < 0) return;
  const lv = jobLevel(state.jobs?.[state.job]), key = state.job;
  if (jobSeen?.key === key && lv > jobSeen.lv) party({ title: `${JOBS[j].icon} ${JOBS[j].name}`, sub: `Nível ${lv}`, bits: "⭐🔨✨" });
  jobSeen = { key, lv };
}
function cheerBoss(d) {
  const l = d?.last;
  if (!l || (!l.killed && !l.mine)) return; // fugiu sem você na luta: nada a comemorar
  let seen = 0;
  try { seen = Number(localStorage.getItem("pf-wboss-seen")) || 0; if (l.at > seen) localStorage.setItem("pf-wboss-seen", String(l.at)); } catch {}
  if (l.at > seen && Date.now() - l.at < 864e5) party({ img: "assets/art/ui-wboss.webp", title: l.killed ? "🏆 Piraíba derrotada!" : "💨 A Piraíba fugiu", sub: bossPrize(d) || (l.top?.[0] ? `🥇 ${l.top[0].username}` : ""), bits: "🪙🏆✨" });
}
// O que este jogador ganhou na luta que acabou de terminar.
function bossPrize(d) {
  if (d.last?.mine) return `${["🥇", "🥈", "🥉"][d.last.pos] || "🎁"} +${fmt(d.last.mine)} 🪙`;
  const i = (d.top || []).findIndex((r) => r.me);
  return i < 0 ? "" : `${["🥇", "🥈", "🥉"][i] || "🎁"} +${fmt((WB_TOP[i] || WB_ALL).coins)} 🪙`;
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
  map: "MAPA DA BACIA", achievements: "CONQUISTAS", bag: "PEIXES", catalog: "CATÁLOGO", research: "CASA DA CIÊNCIA", activities: "ATIVIDADES",
  afk: "AUTOMAÇÃO AVANÇADA", report: "RELATÓRIO", market: "MERCADO DA ROSA", rmt: "♦ MERCADO RMT", wiki: "FISHPEDIA", workshop: "OFICINA DO BENTO",
  guild: "GUILDA", home: "MINHA CASA", shipyard: "ESTALEIRO", aqua: "EQUIPE DE PEIXES", look: "VISUAL DO PESCADOR", pockets: "INVENTÁRIO", social: "COMUNIDADE",
};
// Atalhos entre telas relacionadas (mochila ↔ mercado ↔ ciência ↔ catálogo ↔ equipe).
const WIN_SHORT = { rmt: "RMT", map: "mapa", achievements: "conquistas", bag: "mochila", pockets: "mochila", catalog: "catálogo", research: "ciência", activities: "atividades", afk: "automação", report: "relatório", market: "mercado", workshop: "oficina", guild: "guilda", home: "casa", shipyard: "estaleiro", aqua: "equipe", look: "visual", social: "social" };
const WIN_HINT = { map: "Escolha onde pescar. Pontos novos abrem conforme seu nível.", achievements: "Metas difíceis de longo prazo, com prêmio em ouro e pérolas.", bag: "Seus peixes pescados: venda, estude ou recrute para a equipe.", pockets: "Seus peixes pescados: venda, estude ou recrute para a equipe.", catalog: "Todas as espécies do mundo. Descubra para completar a coleção.", research: "Estude peixes para ganhar bônus permanentes de pesca.", activities: "Missões do dia, metas da semana e prêmios para coletar.", afk: "Regras do que fazer com os peixes enquanto você está fora.", report: "O que aconteceu enquanto você estava fora.", market: "Compre iscas e equipamentos; venda o que pescou.", workshop: "Melhore vara, linha e barco para pegar peixes melhores.", guild: "Junte-se a outros pescadores e dispute em grupo.", home: "Seu canto: decoração e descanso.", shipyard: "Barcos para chegar a águas mais distantes.", aqua: "Peixes que lutam por você: alimente, evolua e mande em missões.", look: "Mude o visual do seu pescador.", social: "Amigos, ranking e chat com outros jogadores." };
const WIN_LINKS = { bag: ["market", "research", "aqua"], pockets: ["market", "research", "aqua"], market: ["bag", "workshop"], research: ["catalog", "bag"], catalog: ["research", "map"], workshop: ["market", "bag"], aqua: ["bag", "map"], map: ["catalog", "fish"], activities: ["achievements", "research"], achievements: ["activities"] };
const WIN_IC = { rmt: "shop", bag: "backpack", pockets: "backpack", market: "shop", research: "book", catalog: "book", workshop: "hook", aqua: "team", map: "arena", fish: "fish", activities: "target", achievements: "trophy" };
function winQuick(t) {
  return `<span class="win-quick">${(WIN_LINKS[t] || []).map((x) => `<button data-tab="${x}" title="${windowTitles[x] || "Pescar"}" aria-label="Abrir ${windowTitles[x] || "pesca"}">${gi(WIN_IC[x] || "box", 20)}<i>${WIN_SHORT[x] || "pescar"}</i></button>`).join("")}</span>`;
}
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
const fieldCache = new Map(); // um rio visitado há pouco não é calculado de novo
const premiumKey = () => { const e = entitlements(), n = Date.now(); return [e.vip > n, e.xp > n, e.gold > n, e.quality > n].join(); };
function fieldAnalysis() {
  // Nível não muda a estimativa; hora (clima e evento), mascote, laboratório, barco e VIP mudam.
  const hour = Math.floor(Math.max(Date.now(), state.last) / 36e5);
  const key = [state.area, JSON.stringify([state.gear, state.improvements, state.activities?.pet, petBonus(state)]), state.plan.enabled, state.plan.technique, state.relics?.equipped, state.research.ranks?.[state.area], state.specialization, state.boat, state.dock, hour, premiumKey()].join("|");
  let v = fieldCache.get(key);
  if (!v) {
    if (fieldCache.size >= 60) fieldCache.delete(fieldCache.keys().next().value);
    fieldCache.set(key, (v = analyzeArea(state, state.area, Math.max(Date.now(), state.last))));
  }
  return v;
}
// Cartão do jogador: jogadores online e bônus ativos (evento, temporada, boosts, VIP, mascote).
function meStatus(now = Date.now()) {
  const left = (t) => { const m = Math.max(0, Math.round((t - now) / 60000)); return m >= 1440 ? Math.floor(m / 1440) + "d" : m >= 60 ? Math.floor(m / 60) + "h" : m + "min"; };
  const b = [], ev = eventAt(now), se = seasonAt(now), e = entitlements(), pet = state.activities ? petBonus(state) : null;
  if (ev.active) b.push(["star", ev.name, left(ev.endsAt), "evento/" + ev.id]);
  if (se) b.push(["wave", se.name, "temporada", "evento/s-" + se.id]);
  if (e.vip > now) b.push(["medal", "VIP", left(e.vip)]);
  if (e.xp > now) b.push(["xp", "+50% XP", left(e.xp)]);
  if (e.gold > now) b.push(["coin", "+50% ouro", left(e.gold)]);
  if (e.quality > now) b.push(["fish", "+15% tamanho", left(e.quality)]);
  if (pet && pet.xp > 1) b.push(["friends", "Mascote +" + Math.round((pet.xp - 1) * 100) + "% XP", "fixo"]);
  const on = document.getElementById("online-count")?.textContent?.trim() || "";
  return `<div class="me-status">${on ? `<div class="me-online"><i></i>${escape(on)}</div>` : ""}${b.length ? `<ul class="me-buffs">${b.map(([ic, n, t, art]) => `<li title="${escape(n)} · ${escape(t)}" ${art ? `class="pic" style="background-image:linear-gradient(90deg, #07181be6, #07181b66), url('assets/art/${art}.webp')"` : ""}>${gi(ic, art ? 20 : 16)}<span>${escape(n)}</span><small>${t === "temporada" ? "🎉" : t === "fixo" ? "" : "⏳ " + escape(t)}</small></li>`).join("")}</ul>` : ""}</div>`;
}
async function refreshMarket() {
  if (!online.on) return;
  const [r, t, wd] = await Promise.all([cloudMarket(), isGuest() ? { status: 0 } : cloudTrade(), cloudWithdrawInfo()]);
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
    const pic = document.querySelector(`[data-action="${a}:${id}"]`)?.closest(".rmt-card")?.querySelector(".rmt-art .fish-thumb")?.outerHTML || "💠";
    if (!(await ask(`Comprar por ${price} 💠 RMT?`, pic))) return;
    r = await cloudTradeBuy(listing, Number(price));
  } else r = await cloudTradeCancel(id);
  if (r.status !== 200) return toast(r.json.error || "Sem conexão com o servidor.");
  if (r.json.state) applyServer({ state: r.json.state });
  if (a === "trade-list") { setMarketFocus(null); rmtSet("pick", "0"); rmtSet("view", "mine"); } // mostra o anúncio pronto
  toast(a === "trade-list" ? "Peixe anunciado." : a === "trade-buy" ? "✅ Comprado! Já é seu." : "Anúncio cancelado: o peixe voltou para a mochila.");
  refreshWallet();
  refreshMarket();
}
function navigate(to) {
  bagUi.focus = ""; // ficha da mochila fecha ao trocar de aba
  if (to === "market" || to === "rmt") refreshMarket();
  if (to === "market" && tab !== "market") shopUi.tab = "vender";
  if (to === "social") setTimeout(() => socLoad(), 0);
  if (["town", "fish"].includes(tab)) windowReturn = focusDescriptor(document.activeElement);
  // Histórico de janelas: fechar volta para a janela anterior, não para a pesca.
  if (!["town", "fish"].includes(tab) && !["town", "fish"].includes(to) && tab !== to) { winHistory.push(tab); if (winHistory.length > 8) winHistory.shift(); }
  if (["town", "fish"].includes(to)) winHistory.length = 0;
  tab = to;
  contentDirty = true;
  if (to === "town") worldMode = "town";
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
  slideIn();
}
// Troca de tela com entrada suave (o CSS desliga com "menos movimento").
let lastNav = 0;
function slideIn() {
  const el = $(tab === "town" || tab === "fish" ? "world" : "content") || $("content");
  if (!el?.classList) return;
  // Entra pelo lado da aba escolhida, como virar uma página.
  const at = [...(document.querySelectorAll?.("#nav [data-tab]") || [])].findIndex((b) => b.dataset.tab === tab);
  el.style?.setProperty?.("--from", at < lastNav ? "-26px" : "26px");
  if (at >= 0) lastNav = at;
  // A aba atual fica sempre à vista no menu de baixo.
  const bar = $("nav"), mine = bar?.querySelector?.(`[data-tab="${tab}"]`);
  if (mine && bar.scrollWidth > bar.clientWidth + 4) bar.scrollTo?.({ left: mine.offsetLeft - bar.offsetLeft - (bar.clientWidth - mine.offsetWidth) / 2, behavior: visualPreferences.reduced ? "auto" : "smooth" });
  sound.play("page");
  el.classList.remove("tab-in");
  void el.offsetWidth;
  el.classList.add("tab-in");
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
  const seenKey = "pf-ach-seen:" + (state.name || "");
  let seen; try { seen = new Set(JSON.parse(globalThis.localStorage?.getItem(seenKey) || "[]")); } catch { seen = new Set(); }
  for (const { a, tier, goal, reward } of checkAchievements(state)) {
    // Anuncia cada medalha uma vez só (o servidor pode devolver o estado antes de marcar).
    if (seen.has(a.id + ":" + tier)) continue;
    seen.add(a.id + ":" + tier);
    try { globalThis.localStorage?.setItem(seenKey, JSON.stringify([...seen].slice(-300))); } catch { /* sem storage */ }
    const prize = `+${fmt(reward.gold)} ouro · +${reward.gems} pérolas`;
    toast(`🏅 ${a.name} (${tierNames[tier]}): ${fmt(goal)} ${a.unit} · ${prize}`);
    achQueue.push(`<small>CONQUISTA ${tierNames[tier].toUpperCase()}</small><b class="ach-medal m${tier}"><img src="assets/art/colecao/medalha-${tier}.webp" alt="" width="110" height="92"></b><span>${a.name}</span><em>${fmt(goal)} ${a.unit}</em><i class="ach-prize">${gi("coin", 18)} +${fmt(reward.gold)} ${gi("pearl", 18)} +${reward.gems}</i>`);
    sound.play(tier === 2 ? "legendary" : "complete");
  }
  if (achQueue.length && !achBusy) showNextAch();
}
const achQueue = [];
let achBusy = false;
function showNextAch() {
  const el = $("levelup"), html = achQueue.shift();
  if (!html || !el?.classList) { achBusy = false; return; }
  achBusy = true;
  el.innerHTML = html;
  el.classList.add("ach-pop");
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  setTimeout(() => { el.classList.remove("ach-pop"); showNextAch(); }, 4200);
}
// Textos explicativos longos viram um ícone ⓘ que abre o texto ao tocar (telas limpas, nada se perde).
const openHints = new Set();
const HINT_SEL = "p.aq-hint, p.muted, p.notice, p.pc-intro, p.pc-foot, p.shop-note, p.auto-where, p.prot-note, p.small, .section-intro, .hint, .explain, p:not([class])";
function compactText(root) {
  root?.querySelectorAll?.(".tip:not([tabindex])").forEach((t) => { t.tabIndex = 0; t.setAttribute("role", "button"); });
  root?.querySelectorAll?.(HINT_SEL).forEach((p) => {
    if (p.classList.contains("hint-c") || p.closest(".hint-keep, dialog, .wd-warn, ul, ol, [class*=wiki], [class*=wk-]") || p.querySelector("button, input, select, a, textarea")) return;
    const t = (p.textContent || "").trim();
    if (t.length < 70) return;
    p.classList.add("hint-c"); p.tabIndex = 0; p.setAttribute("role", "button"); p.title = t; p.setAttribute("aria-label", "Ajuda: " + t); if (openHints.has(t)) p.classList.add("open");
  });
}
if (typeof document !== "undefined") document.addEventListener("click", (e) => { const h = e.target.closest?.(".hint-c"); if (h) { const on = h.classList.toggle("open"), t = (h.textContent || "").trim(); on ? openHints.add(t) : openHints.delete(t); } });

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
    ["bag", "Peixes"],
    ["catalog", "Catálogo"],
    ["research", "Ciência"],
    ["workshop", "Oficina"],
    ["market", "Mercado"],
    ["rmt", "Mercado RMT (diamantes)", "RMT"],
    ["activities", "Atividades", "Tarefas"],
    ["aqua", "Equipe"],
    ["achievements", "Conquistas", "Troféus"],
    ["social", "Comunidade", "Social"],
    ["wiki", "Fishpedia", "Wiki"],
  ]
    .map(
      ([id, name, short]) =>
        `<button data-tab="${id}" title="${name}" aria-label="${name}" class="${tab === id ? "active" : ""}">${menuPic(id) || gi("book", 24)}<span${short ? ' class="nav-lg"' : ""}>${name}</span>${short ? `<span class="nav-sm">${short}</span>` : ""}</button>`,
    )
    .join("");
  $("profile").innerHTML =
    `<div class="rail">${[["pockets", "Inventário", "bag"], ["market", "Vender", "coin"], ["map", "Mapa", "map"], ["achievements", "Conquistas", "trophy"], ["guild", "Guilda", "guild"], ["shipyard", "Estaleiro", "shipyard"]].map(([act, label, ic]) => `<button data-action="${act}" title="${label}" aria-label="${label}">${menuPic(act) || (act === "guild" ? gi(ic, 26) : icon(ic))}<span class="sr">${label}</span></button>`).join("")}</div><section class="me-card"><div class="section-title sr">SEU DIÁRIO DE VIAGEM</div><div class="me-head"><button class="avatar-art face" data-action="look" title="Mudar visual" aria-label="Mudar visual"><canvas class="avatar-canvas" data-look-avatar width="110" height="130" role="img" aria-label="Seu pescador"></canvas></button><div class="me-id"><div class="name">${escape((online.on && soc.me) || state.name)}</div><span class="lv-chip" title="Nível ${lv}">${gi("medal",16)}<b>${lv}</b><span class="sr">Pescador · nível ${lv}</span></span></div></div><div class="bar"><i style="width:${((state.xp - 35 * (lv - 1) ** 2) / (35 * lv ** 2 - 35 * (lv - 1) ** 2)) * 100}%"></i></div><small class="xp-line" title="XP · próximo nível em ${fmt(35 * lv ** 2)}">${gi("xp",16)} ${fmt(state.xp)} / ${fmt(35 * lv ** 2)}<span class="sr"> XP · próximo ${35 * lv ** 2}</span></small><div class="wallet"><span title="Ouro">${pix("coin")}<b>${fmt(state.coins)}</b></span><span title="Pérolas: moeda grátis ganha jogando (decoração, melhorias)">${pix("fragment", "pearl")}<b>${fmt(state.wallet?.gems || 0)}</b></span>${(() => { const w = walletView(); return `<span title="Diamantes azuis: comprados ou recebidos (loja, VIP, boosts)">${pix("fragment", "blue")}<b>${w.diamonds === null ? "—" : fmt(Math.max(0, w.diamonds - (w.earned || 0)))}</b></span><span title="Diamantes vermelhos: ganhos vendendo a outros jogadores">${pix("fragment", "pink")}<b>${w.diamonds === null ? "—" : fmt(w.earned || 0)}</b></span>`; })()}</div><div class="stat-icons"><span class="stat" title="Espécies">${gi("book",20)}<span class="sr">Espécies</span><b>${Object.keys(state.records).length}/${fish.length}</b></span><span class="stat" title="Capturas">${gi("hook",20)}<span class="sr">Capturas</span><b>${state.caught}</b></span></div>${meStatus()}<div class="cta-row">${vipBadge()}${voteBadge()}</div></section>${fieldPanel(state, fieldAnalysis())}<section><div class="section-title" title="Equipamento ativo">${gi("hook",18)} <span class="sr">EQUIPAMENTO ATIVO</span></div>${recipes.map((r) => `<div class="gear-row" title="${r.name} · nível ${state.gear[r.id]} · ${r.mat}"><span>${icon(r.id)}</span><b class="gear-lv">${state.gear[r.id]}</b><div class="sr"><b>${r.name} de ${state.gear[r.id] > 3 ? "expedição" : "iniciação"}</b><small>Nível ${state.gear[r.id]} · ${r.mat}</small></div></div>`).join("")}<div class="stat" title="Poder do conjunto">${gi("sword",18)}<small class="sr">Conjunto equilibrado</small><b>${power(state).toFixed(1)}</b></div><button data-action="workshop" class="icon-btn" title="Abrir oficina" aria-label="Abrir oficina">${gi("calc",20)}<span class="sr">Abrir oficina</span></button></section>`;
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
    `<div class="progress"><small id="cycle-status">${state.auto ? phases[phase] : "Pesca automática • ciclo de " + cycleSeconds(state) + " segundos"}</small><div class="bar"><i id="cycle-bar" style="width:${(tick / cycleSeconds(state)) * 100}%"></i></div></div><button data-action="map" class="icon-btn" title="Trocar de mapa" aria-label="Trocar de mapa">${icon("map")}<span class="sr">Trocar de mapa</span></button>`;
  const fab = $("fab-auto");
  if (fab) {
    fab.textContent = state.auto ? "Ⅱ" : "▶";
    fab.classList?.toggle?.("on", !!state.auto);
    fab.setAttribute?.("aria-label", state.auto ? "Pausar pesca" : "Pescar automático");
  }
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
  const oldStage = !keep && sameWindow ? document.querySelector?.("#content .aq-stage") : null;
  if (!keep) $("content").innerHTML =
    (win
      ? `<div class="win-head">${winHistory.length ? `<button class="win-back" data-action="win-back" aria-label="Voltar para ${windowTitles[winHistory.at(-1)] || "anterior"}" title="Voltar">‹ <span>${WIN_SHORT[winHistory.at(-1)] || "voltar"}</span></button>` : ""}<b>${windowTitles[tab] || "Menu"}${WIN_HINT[tab] ? `<small class="win-hint">${WIN_HINT[tab]}</small>` : ""}</b>${winQuick(tab)}<button data-action="close-window" aria-label="Fechar janela">✕</button></div>`
      : "") + `<div class="win-body">${interiorScene(tab, pix)}${content()}</div>`;
  // Abas que rolam para o lado: a aba atual fica sempre à vista.
  if (!keep) for (const bar of document.querySelectorAll?.("#content .aq-tabs") || []) {
    const on = bar.querySelector?.(".active");
    if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft += on.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - on.offsetWidth) / 2;
  }
  if (oldStage) {
    // Mantém o palco animado da caça vivo entre atualizações (a animação não reinicia).
    const fresh = document.querySelector?.("#content .aq-stage");
    if (fresh && fresh.dataset.stage === oldStage.dataset.stage) {
      const hp = fresh.querySelector(".aq-hero .aq-hp"), oldHp = oldStage.querySelector(".aq-hero .aq-hp");
      if (hp && oldHp) oldHp.replaceWith(hp);
      fresh.replaceWith(oldStage);
    }
  }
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
  $("right").innerHTML = retentionPanel(state, Math.max(Date.now(), state.last)) + questBoard(state, Math.max(Date.now(), state.last)) + automationPanel(state) + capturesPanel(state, recent, logs.filter((x) => !/ · nota /.test(x) && !/ escapou\.$/.test(x)).slice(0, 3).map(escape));
  for (const id of ["nav", "profile", "right", "content", "controls", "scene-label", "eyebrow", "location", "weather", "levelup", "world", "tour"]) translateTree($(id));
  // O04: restaurar depois da tradução para que chaves de texto (resumos) coincidam no idioma atual.
  restoreUi($("content"), contentUi);
  restoreUi($("right"), rightUi && { ...rightUi, fields: [] });
  if (rightFocus) restoreFocus(document, rightFocus);
  compactText($("content")); compactText($("right"));
  translateTree(document.querySelector?.(".world-toolbar"));
  translateTree(document.querySelector?.("header"));
  translateTree(document.querySelector?.("footer"));
  document.querySelectorAll?.("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  if (returnAfterRender) { restoreFocus(document, windowReturn); returnAfterRender = false; }
  setFisherLook(shownLook());
  paintLooks(document);
}
// Registro curto sobre o mundo (como o log de combate da referência): últimas 4 tentativas.
function updateWorldLog() {
  const el = $("world-log");
  if (!el) return;
  queueMicrotask?.(() => translateTree(el));
  // Registro compacto: 3 linhas curtas, as mais antigas somem aos poucos (detalhes completos ficam no painel de capturas).
  el.innerHTML = recent
    .slice(0, 3)
    .map((c, i) =>
      c.escaped
        ? `<div class="miss" style="--o:${1 - i * 0.28}">↩ <span>${escape(c.name)}</span> <span>escapou</span>${c.xpGain ? " · +" + c.xpGain + " XP" : ""}</div>`
        : `<div class="${c.grade === "S" || c.golden ? "s" : ""}" style="--o:${1 - i * 0.28}">${c.golden ? "✦ " : "🐟 "}${escape(fish[c.id].name)} · ${c.weight} kg${c.grade ? " · " + c.grade : ""} · +${c.xpGain || 0} XP${c.gems ? " · +" + c.gems + "💎" : ""}${c.fragment ? " · ◆" : ""}</div>`,
    )
    .reverse()
    .join("");
}
function updateBossBar() {
  const el = $("boss-bar");
  if (!el) return;
  const html = bossBar(state);
  el.innerHTML = html;
  el.hidden = !html;
}
const SKY = { dawn: "Nascer do sol", day: "Dia claro", dusk: "Pôr do sol", night: "Noite estrelada" };
function updateLuck() {
  cheerJob();
  cheerAlbum();
  const el = $("luck-strip");
  if (!el) return;
  const now = Math.max(Date.now(), state.last), m = moonPhase(now), luck = state.luck | 0, wx = weatherAt(now);
  const env = environmentAt(now, state.area);
  el.setAttribute("data-phase", env.phase);
  el.setAttribute("data-wx", wx.id);
  el.innerHTML = `<span title="${wx.name}: ${wx.text}">${wx.icon}</span><span title="Fase da lua">${m.icon}</span><span>🍀 <span class="luck-bar"><i style="width:${Math.min(100, (luck / LUCK_MAX) * 100)}%"></i></span> ${luck}/${LUCK_MAX}</span>`;
  el.setAttribute("aria-label", `${wx.name}. ${m.name}. Sorte ${luck} de ${LUCK_MAX}. Ver detalhes`);
  el.onclick = () => {
    const fav = fish.filter((f) => moonFavored(f.id, now) && state.records?.[f.id]).slice(0, 12);
    modal(`<div class="sky-hero" data-phase="${env.phase}" data-wx="${wx.id}"><i class="sky-fx"></i><b>${SKY[env.phase]}</b><span>${wx.icon} ${m.icon}</span></div><span class="tag">${wx.icon} CLIMA, LUA E SORTE</span><h2>${escape(wx.name)} · ${escape(m.name)}</h2>
      <div class="wx-grid">
      <div class="wx-tile wide"><i>${wx.icon}</i><b>${escape(wx.text)}</b><small>⏳ ${clock(wx.ends - now)}</small></div>
      <div class="wx-tile" title="Cada captura enche a barra; cheia, o próximo peixe sai dourado"><i>🍀</i><b>${luck}/${LUCK_MAX}</b><span class="luck-bar"><i style="width:${Math.min(100, (luck / LUCK_MAX) * 100)}%"></i></span><small>→ 🐟 dourado</small></div>
      <div class="wx-tile" title="Peixes favorecidos pela lua de hoje"><i>🌙</i><b>+${Math.round((MOON_BONUS - 1) * 100)}%</b><small>1 em 8 espécies</small></div>
      <div class="wx-tile" title="Albino"><i>🤍</i><b>${VARIANTS.albino.mult}×</b><small>1 em ${fmt(Math.round(1 / ALBINO_CHANCE))}</small><em>${state.variants?.albino?.length || 0}</em></div>
      <div class="wx-tile" title="Encantado"><i>🔮</i><b>${VARIANTS.encantado.mult}×</b><small>🌙 1 em ${fmt(Math.round(1 / ENCANTADO_CHANCE))}</small><em>${state.variants?.encantado?.length || 0}</em></div>
      </div>
      ${fav.length ? `<h3>🌙 Em alta hoje</h3><div class="wx-fish">${fav.slice(0, 6).map((f) => `<span title="${escape(f.name)}">${fishThumb(f.id)}<small>${escape(f.name)}</small></span>`).join("")}</div>` : ""}
      ${(() => { const L = legendOfWeek(now), top = (state.unlocked || []).map((ar) => { const sp = fish.filter((f) => f.area === ar); return { ar, n: sp.filter((f) => moonFavored(f.id, now)).length + (L && L.area === ar ? 3 : 0), leg: L && L.area === ar }; }).filter((x) => x.n > 0).sort((x, y) => y.n - x.n).slice(0, 3); return top.length ? `<h3>🗺 Melhores rios hoje</h3><p class="chips">${top.map((x, i) => `<span>${["🥇", "🥈", "🥉"][i]} ${escape(areas[x.ar]?.[0] || "")}${x.leg ? " 👑" : ""}</span>`).join("")}</p>` : ""; })()}
      ${(() => { const L = legendOfWeek(now); return L ? `<h3>👑 Lendário da semana</h3><div class="wx-legend">${fishThumb(L.id)}<div><b>${escape(L.name)}</b><small>📍 ${escape(areas[L.area]?.[0] || "")}</small></div><strong>2×</strong><small>⏳ ${Math.floor((legendEnds(now) - now) / 864e5)}d${Math.floor(((legendEnds(now) - now) % 864e5) / 36e5)}h</small></div>` : ""; })()}`);
  };
}
const EV_IC = { piracema: "xp", cheia: "scale", lua: "fragment", cardume: "fish", dourado: "crown", noite: "pearl" };
// Evento que começa com o jogo aberto ganha uma cena curta (uma vez por evento, só para quem já pescou).
let evLive = null;
function cheerEvent(now) {
  const e = eventAt(now), key = e.active ? e.id + e.endsAt : "";
  if (evLive === null) { evLive = key; return; }
  if (key === evLive || $("modal")?.open) return;
  evLive = key;
  if (key && online.on) sound.play("event");
  if (key && online.on && state.caught >= 5) party({ img: `assets/art/evento/${e.id}.webp`, title: t(e.name), sub: t(e.text), bits: "🐟✨⭐" });
}
// Próxima ação do novato: uma barra só, logo abaixo da cena.
let nextHtml = "";
function updateNext() {
  const el = $("next-step");
  if (!el) return;
  const tour = document.querySelector?.("#tour"), n = loginGate || (tour && !tour.hidden) ? null : nextStep(state, Math.max(Date.now(), state.last), online.on);
  const hide = !n || (n.tab && n.tab === tab);
  el.hidden = hide;
  if (hide) return;
  const html = nextStepHtml(n);
  if (html === nextHtml) return;
  nextHtml = html;
  el.innerHTML = html;
  el.removeAttribute?.("data-tab"); el.removeAttribute?.("data-action");
  el.setAttribute(n.tab ? "data-tab" : "data-action", n.tab || n.action);
  el.setAttribute("class", "next-step" + (n.ready || !n.place ? " ready" : ""));
  translateTree(el);
}
// Visitante do porto: retrato no canto da cena; some depois de atendido, volta com o próximo.
let pinHtml = "";
function updateVisitor() {
  const el = $("visitor-pin");
  if (!el) return;
  const now = Math.max(Date.now(), state.last), v = visitorView(state, now);
  el.hidden = loginGate || v.status === "done" || (state.caught | 0) < 1;
  if (el.hidden) return;
  const html = visitorPin(v);
  if (html === pinHtml) return;
  pinHtml = html;
  el.innerHTML = html;
  el.setAttribute("class", v.give ? "ready" : v.status);
  el.setAttribute("aria-label", t("Visitante") + ": " + v.guest.name);
  el.onclick = () => { const at = Math.max(Date.now(), state.last); modal(visitorCard(visitorView(state, at), at)); };
}
function updateEvent() {
  cheerEvent(Date.now());
  updateNext();
  updateVisitor();
  updateBossBar();
  updateLuck();
  const el = $("event-banner");
  if (!el) return;
  const info = eventPresentation(Math.max(Date.now(), state.last), t);
  el.className = info.active ? "active" : info.season ? "season" : "";
  el.textContent = info.label;
  el.setAttribute("title", [info.title, ...info.details].join("\n"));
  el.setAttribute("aria-label", `${info.title}. ${info.details.join(". ")}. ${t("Ver detalhes do evento")}`);
  el.onclick = () => {
    const now = Math.max(Date.now(), state.last);
    const list = upcoming(now, 7), top = list[0], sea = seasonAt(now);
    modal(`<div class="ev-hero" style="background-image:url('assets/art/evento/${top.id}.webp')"><small>${top.live ? "✦ AGORA" : "PRÓXIMO"}</small><h2>${escape(t(top.name))}</h2><span>${gi(EV_IC[top.id], 22)} ${escape(t(top.text))}</span><b>⏳ ${clock((top.live ? top.end : top.start) - now)}</b></div>
      ${sea ? `<div class="ev-season" style="background-image:url('assets/art/evento/s-${sea.id}.webp')"><small>🎉 TEMPORADA</small><b>${escape(t(sea.name))}</b><span>${escape(t(sea.text))}</span></div>` : ""}
      <div class="ev-grid">${list.slice(1).map((e) => `<div class="ev-card" style="background-image:url('assets/art/evento/${e.id}.webp')" title="${escape(t(e.text))}"><b>${escape(t(e.name))}</b><span>${new Date(e.start).toLocaleString(lang === "en" ? "en-US" : "pt-BR", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span>${e.weekend ? '<i class="ev-wk">+25% XP</i>' : ""}</div>`).join("")}</div>`);
  };
}
function updateProgress() {
  updateEvent();
  $("cycle-status").textContent = t(phases[phase]);
  $("cycle-bar").style.width = (tick / cycleSeconds(state)) * 100 + "%";
  if (worldMode !== "town") $("scene-label").textContent = t(phases[phase]);
}
function content() {
  if (tab === "aqua") return aquaScreen(state, { online: online.on });
  if (tab === "wiki") return wikiScreen();
  if (tab === "pockets") return pocketsScreen(state, { online: online.on });
  if (tab === "social") return socialScreen(state, { online: online.on, vip: (entitlements().vip || 0) > Date.now(), me: soc.me || "" });
  if (tab === "look") return lookScreen({ logged: cloudReady() && !!cloudToken() });
  return screenContent({ state, tab, analysisArea, catalogRegion, bagFilter, button, escape, fmt, online: online.on });
}
// Selo VIP na lateral: incentivo para quem não tem; dias restantes para quem tem (VIP é sempre por tempo).
function vipBadge() {
  const exp = entitlements().vip || 0, left = exp - Date.now();
  if (left <= 0) return `<button class="vip-badge off" data-action="vip-info" title="Ver benefícios do VIP">👑 <b>Seja VIP</b><small>captura automática e +20% XP/ouro</small></button>`;
  const d = Math.ceil(left / 86400000);
  return `<button class="vip-badge on${d <= 3 ? " low" : ""}" data-action="vip-info" title="VIP até ${new Date(exp).toLocaleDateString("pt-BR")}">👑 <b>VIP ativo</b><small>faltam ${d} dia${d > 1 ? "s" : ""}</small></button>`;
}
mountIconDefs();
mountTapTips();
const perkIcons = () => `<ul class="perk-icons">${[["hook", "Puxa sozinho"], ["xp", "+20% XP"], ["coin", "+20% ouro"], ["scale", "Peixes +5%"], ["medal", "Selo VIP"]].map(([i, t]) => `<li>${gi(i, 30)}<b>${t}</b></li>`).join("")}</ul>`;
function vipInfo() {
  const exp = entitlements().vip || 0, on = exp > Date.now();
  modal(`<div class="shop-hero vip" style="background-image:url('assets/art/loja/vip.webp')"><h2>👑 VIP</h2><span>${on ? `✓ até ${new Date(exp).toLocaleDateString("pt-BR")}` : "30 dias"}</span></div>${perkIcons()}<p><button class="primary wide" data-action="vip-shop">${on ? "Renovar VIP" : "Ver planos VIP"}</button></p>`);
}
document.addEventListener("click", (e) => {
  const pf = e.target.closest?.("[data-plan-fish]");
  if (pf?.dataset?.planFish !== undefined) return pickPlanFish(pf);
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
  scape.sync();
  if (el.dataset.tab) {
    // Tocar numa aba leva ao topo dela; na aba já aberta, sobe rolando.
    if (globalThis.scrollY > 0) globalThis.scrollTo?.({ top: 0, behavior: el.dataset.tab === tab && !visualPreferences.reduced ? "smooth" : "auto" });
    return navigate(el.dataset.tab);
  }
  let [a, id] = el.dataset.action.split(":");
  if (a.startsWith("dia-")) return premiumAction(a, id, el);
  if (a === "mkt-sell" || a === "mkt-like") { setMarketFocus(a === "mkt-sell" ? { uid: decodeURIComponent(id) } : { id }); bagUi.focus = ""; if (a === "mkt-sell") rmtSet("pick", "1"); return navigate("rmt"); }
  if (a.startsWith("rmt-")) { const k = a.slice(4); if (k === "pick" && id !== "1") setMarketFocus(null); if (k === "view" || k === "reset") setMarketFocus(null); rmtSet(k, id); contentDirty = true; return render(); }
  if (a === "trade-refresh") return refreshMarket();
  if (a.startsWith("trade-")) return tradeAction(a, id || "");
  if (a === "abandon-expedition") return void ask("Desistir da expedição? O kit usado não volta.", "🧭").then((ok) => ok && act(() => runCommand(a)));
  if (a === "legend") return legendDuel(Number(id));
  if (a === "vip-info") return vipInfo();
  if (a === "species") {
    const open = $("modal").open && document.querySelector("#modal-content .spc");
    if (!open) return modal(speciesCard(state, +id));
    $("modal-content").innerHTML = speciesCard(state, +id); // já aberta: troca de peixe sem reabrir a janela
    translateTree($("modal-content"));
    return document.querySelector("#modal-content .spc-nav." + (el.classList.contains("prev") ? "prev" : "next"))?.focus?.();
  }
  if (a.startsWith("visit-")) $("modal").close();
  if (a === "species-go") { $("modal").close(); a = "prep-species"; }
  if (a === "open-account") {
    if (isGuest()) return openClaim();
    $("settings").onclick();
    return document.querySelector(".account-forms")?.scrollIntoView?.({ block: "center" });
  }
  if (a === "sec-tab") {
    const [, page, sec] = String(el.dataset.action).split(":");
    if (tab !== page) navigate(page);
    secUi[page] = sec; contentDirty = true; render();
    return;
  }
  if (a === "shop-tab") { shopUi.tab = id; contentDirty = true; render(); const n = document.querySelector(".shop-tabs"); if (n && n.getBoundingClientRect().top > innerHeight * 0.45) n.scrollIntoView({ block: "start", behavior: visualPreferences.reduced ? "auto" : "smooth" }); return; }
  if (a === "vip-shop") { $("modal").close?.(); navigate("market"); shopUi.tab = "diamantes"; contentDirty = true; render(); setTimeout(() => document.querySelector(".vip-tile")?.scrollIntoView({ block: "center" }), 300); return; }
  if (a === "wiki") { wikiUi.ch = id; contentDirty = true; render(); document.querySelector(".wk-main")?.scrollTo?.(0, 0); return; }
  if (a === "pocket") return act(() => { pockets.open = pockets.open === id ? "" : id; });
  if (a === "bank-send") {
    const to = document.querySelector("#bank-to")?.value.trim(), amount = Number(document.querySelector("#bank-amount")?.value);
    if (to) ask(`Enviar ${amount} de ouro para ${to}? Não dá para desfazer.`, "🪙").then((ok) => ok && socPost("bank", { to, amount }, [], "Ouro enviado."));
    return;
  }
  if (a.startsWith("soc-")) return socialAction(a.slice(4), id ? decodeURIComponent(id) : "");
  if (a.startsWith("look-")) return lookAction(a.slice(5), id || "");
  if (a.startsWith("aq-")) return aquaAction(a.slice(3), id ? decodeURIComponent(id) : "");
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
      case "bag-close": bagUi.focus = ""; break;
      case "bag-pick": {
        const uid = decodeURIComponent(id);
        bagUi.focus = bagUi.focus === uid ? "" : uid;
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
      case "win-back":
        tab = winHistory.pop() || (worldMode === "town" ? "town" : "fish");
        contentDirty = true;
        break;
      case "close-window":
        winHistory.length = 0;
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
  if (e.target.dataset?.rmt === "q") { rmtUi.q = e.target.value; contentDirty = true; render(); const el = $("rmt-q"); if (el) { el.focus(); el.setSelectionRange?.(el.value.length, el.value.length); } return; }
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
document.addEventListener("change", (e) => {
  if (e.target.id !== "aq-train-lv" && e.target.id !== "aq-train-area") return;
  aqUi.train = { lv: Math.max(1, Math.min(500, Number($("aq-train-lv").value) || 1)), area: Number($("aq-train-area").value) || 0 };
  contentDirty = true;
  render();
});
document.addEventListener("submit", (e) => {
  if (e.target.classList?.contains("acct")) return e.preventDefault();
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
  if (e.target.id === "plan-area" || e.target.id === "plan-target") drawPlanLook();
});
function drawPlanLook() {
  const box = $("plan-look"), area = Number($("plan-area").value);
  if (!box) return;
  box.style.backgroundImage = planBg(area);
  box.innerHTML = planLook(state, area, Number($("plan-target").value));
  translateTree(box);
}
function pickPlanFish(b) {
  const sel = $("plan-target"), id = b.dataset.planFish;
  sel.value = sel.value === id ? "-1" : id; // tocar de novo volta para "qualquer"
  drawPlanLook();
}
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
// Entrar com Google (Google Identity Services). Só aparece quando o servidor tem GOOGLE_CLIENT_ID.
async function mountGoogle() {
  const box = $("google-btn");
  if (!box) return;
  const r = await cloudConfig().catch(() => null);
  const id = r?.status === 200 && r.json.googleClientId;
  if (!id) return;
  await new Promise((ok, fail) => { if (globalThis.google?.accounts) return ok(); const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = ok; sc.onerror = fail; document.head.append(sc); }).catch(() => null);
  if (!globalThis.google?.accounts?.id) return;
  google.accounts.id.initialize({ client_id: id, callback: async ({ credential }) => {
    const say = (t) => $("cloud-status") && ($("cloud-status").textContent = t);
    say("Entrando com Google…");
    const res = await cloudAuth("google", { credential, acceptTerms: true });
    if (res.status !== 200) return say(res.json.error || "Não foi possível entrar com Google.");
    loginGate = false;
    setOnlineMode(true);
    location.reload();
  } });
  google.accounts.id.renderButton(box, { theme: "filled_black", size: "large", text: "continue_with", shape: "pill", width: 280, locale: "pt-BR" });
  box.insertAdjacentHTML("afterend", '<p class="muted or-line">ou use e-mail e senha</p><p class="muted small">Ao entrar com Google você aceita os <a href="termos.html" target="_blank">Termos</a> e a <a href="privacidade.html" target="_blank">Privacidade</a>.</p>');
}
// Login obrigatório: a janela de entrar não fecha (Esc, clique fora ou botão) até o jogador entrar.
var loginGate = false;
const QA_PAGE = /[?&]qa=/.test(globalThis.location?.search || "");
$("modal").addEventListener?.("cancel", (e) => { if (loginGate) e.preventDefault(); });
$("modal").onclose = () => {
  if (loginGate) { $("modal").showModal(); return; }
  if (!state.tutorial) { if (online.on) runCommand("tutorial"); state.tutorial = true; save(); }
  restoreFocus(document, modalReturn);
};
document.addEventListener("keydown", e => {
  const go = e.key === "Enter" && !e.isComposing && !e.repeat && ENTER[e.target?.id];
  if (go) { e.preventDefault(); socialAction(...go); return; }
  if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || $("modal").open || ["town", "fish"].includes(tab)) return;
  e.preventDefault();
  act(() => { tab = worldMode === "town" ? "town" : "fish"; returnAfterRender = true; });
});
addEventListener("pageshow", e => {
  // A bfcache page has released its lease; reload through validated persistence.
  if (e.persisted && typeof location !== "undefined") location.reload();
});
// Convidado: botão "Salvar progresso" e janela de criar conta (mantém tudo que já pescou).
function claimForm() {
  const f = accountForms().split('<form class="acct"><h4>Criar conta</h4>')[1];
  return '<form class="acct">' + f.replace("</div>", "").replace(">Criar conta</button>", ">💾 Salvar meu progresso</button>");
}
function openClaim(why = "") {
  modal(`<div class="shop-hero painted" style="background-image:url('assets/art/janela/portal.webp')"><h2>Não perca seus peixes</h2></div>${why ? `<p>${why}</p>` : ""}<p class="chips" title="Crie sua conta em 30 segundos: tudo que você pescou continua com você, em qualquer aparelho."><span class="chip">📱💻 <span>celular e PC</span></span><span class="chip">🛒 <span>Mercado e trocas</span></span><span class="chip">⚔ <span>Arena, guilda e chat</span></span></p>${claimForm()}<p id="cloud-status" class="muted"></p>`);
  bindAccountForms(() => {});
}
function mountGuestBar() {
  if (!isGuest() || !document.getElementById || $("guest-save")) return;
  const b = document.createElement("button");
  b.id = "guest-save";
  b.type = "button";
  b.className = "guest-save";
  b.innerHTML = "💾 <span>Salvar progresso</span>";
  b.title = "Você está jogando como convidado";
  b.onclick = () => openClaim();
  document.body.appendChild(b);
  // Lembra de salvar quando já há algo a perder (uma vez por marco).
  let warned = Number(localStorage.getItem("pf-guest-warn") || 0);
  setInterval(() => {
    const c = state?.caught || 0, mark = c >= 100 ? 100 : c >= 25 ? 25 : 0;
    if (mark > warned && !document.querySelector("dialog[open], #modal:not([hidden])")) {
      warned = mark;
      localStorage.setItem("pf-guest-warn", String(mark));
      openClaim(`Você já pescou <b>${c}</b> peixes! Crie a conta para não perder nada.`);
    }
  }, 5000);
}
if (typeof document !== "undefined") {
  setTimeout(mountGuestBar, 1500);
  // Só abre quando o próprio jogador tocou em algo que precisa de conta (nunca por atualizações automáticas).
  let lastTap = 0;
  addEventListener?.("pointerdown", () => (lastTap = Date.now()), true);
  addEventListener?.("pf-need-account", () => isGuest() && Date.now() - lastTap < 3000 && !document.querySelector("#modal:not([hidden])") && openClaim("Mercado, arena, guilda e chat são para quem tem conta. Crie a sua e leve tudo que já pescou."));
}
function hadAccount() {
  try {
    if (cloudToken()) localStorage.setItem("pf-had-account", "1");
    return localStorage.getItem("pf-had-account") === "1";
  } catch { return false; }
}
function accountForms() {
  return `<div class="shop-hero painted gate" style="background-image:url('assets/art/janela/portal.webp')"><h3>☁️ <span>Sua conta</span></h3></div><div class="account-forms"><form class="acct"><h4>Entrar</h4><label>E-mail ou usuário <input id="login-id" maxlength="120" autocomplete="username"></label><label>Senha <input id="login-pass" type="password" maxlength="200" autocomplete="current-password"></label><button id="cloud-login" class="primary">Entrar</button> <button id="cloud-forgot" type="button" class="linkish">Esqueci a senha</button><p id="login-msg" class="acct-msg" role="alert" aria-live="assertive"></p></form><form class="acct"><h4>Criar conta</h4><label>Nome de usuário <input id="reg-user" maxlength="20" autocomplete="username" placeholder="3 a 20: letras, números, _ ."></label><label>E-mail <input id="reg-email" type="email" maxlength="120" autocomplete="email"></label><label>Data de nascimento <input id="reg-birth" type="date"></label><label>Senha <input id="reg-pass" type="password" maxlength="200" autocomplete="new-password" placeholder="8+ com letras e números"></label><label>Confirmar senha <input id="reg-pass2" type="password" maxlength="200" autocomplete="new-password"></label><label class="check"><input id="reg-terms" type="checkbox"> Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a>. Contas a partir de ${MIN_AGE} anos; compras só para maiores de 18.</label><button id="cloud-register">Criar conta</button><p id="reg-msg" class="acct-msg" role="alert" aria-live="assertive"></p></form></div>`;
}
// Mostra a resposta logo abaixo do botão, com "carregando" e aviso de servidor acordando (Render gratuito leva até ~1 min).
// Servidor reiniciando (a cada atualização ele some por até 1 min): insiste sozinho em vez de mandar o jogador tentar de novo.
async function whileWaking(fn, say, tries = 12, wait = 6000) {
  for (let i = 0; ; i++) {
    const r = await fn();
    if (![0, 502, 503, 504].includes(r.status) || i >= tries) return r;
    say("⏳ Abrindo o porto… já entra sozinho", "info");
    await new Promise((ok) => setTimeout(ok, wait));
  }
}
function withBusy(btn, msgId, fn) {
  return async () => {
    if (!btn || btn.disabled) return;
    const msg = $(msgId), label = btn.innerHTML;
    const say = (t, kind = "") => {
      if (!msg) return;
      msg.textContent = t;
      msg.className = "acct-msg " + kind;
      msg.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    };
    btn.disabled = true;
    btn.classList.add("loading");
    btn.textContent = "Aguarde…";
    say("Conectando ao servidor…", "info");
    const slow = setTimeout(() => say("⏳ Abrindo o porto… já entra sozinho", "info"), 4000);
    try {
      await fn(say);
    } finally {
      clearTimeout(slow);
      btn.disabled = false;
      btn.classList.remove("loading");
      btn.innerHTML = label;
    }
  };
}
function bindAccountForms(cs) {
  const enter = () => {
    setOnlineMode(true);
    location.reload();
  };
  if ($("cloud-login"))
    $("cloud-login").onclick = withBusy($("cloud-login"), "login-msg", async (say) => {
      const id = $("login-id").value.trim(), pw = $("login-pass").value;
      if (!id || !pw) return say("Preencha o e-mail (ou usuário) e a senha.", "err");
      const r = await whileWaking(() => cloudAuth("login", { login: id, password: pw }), say);
      if (r.status === 200) {
        say("Conectado! Entrando no jogo online…", "ok");
        cs("");
        return enter();
      }
      say(r.status === 401 ? "E-mail/usuário ou senha incorretos. Confira maiúsculas e o teclado do celular, ou toque em Esqueci a senha." : r.status === 0 ? "Sem conexão com o servidor. Verifique a internet e tente de novo." : r.json.error || "Falha na conexão.", "err");
    });
  if ($("cloud-forgot"))
    $("cloud-forgot").onclick = withBusy($("cloud-forgot"), "login-msg", async (say) => {
      const id = $("login-id").value.trim();
      if (!id) return say("Digite seu e-mail ou usuário no campo acima e toque de novo em Esqueci a senha.", "err");
      const r = await cloudForgot(id);
      say(r.status === 200 ? "Se houver conta com esses dados, enviamos um link para o e-mail cadastrado (veja também o spam)." : r.json.error || "Falha ao pedir o link.", r.status === 200 ? "ok" : "err");
    });
  if ($("cloud-register"))
    $("cloud-register").onclick = withBusy($("cloud-register"), "reg-msg", async (say) => {
      const cs = (m) => say(m, /^Conta criada/.test(m) ? "ok" : "err");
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
      const claim = isGuest();
      const r = await cloudAuth(claim ? "claim" : "register", { email: v("reg-email").trim(), username: v("reg-user"), password: pw, birthDate: v("reg-birth"), acceptTerms: true });
      cs(r.status === 200 ? "Conta criada. Bem-vindo, " + r.json.profile.username + "!" : r.json.error || "Falha ao criar conta.");
      if (r.status === 200) { markGuest(false); if (claim) { toast("💾 Progresso salvo na sua conta!"); setTimeout(() => location.reload(), 900); } else enter(); }
    });
}
$("settings").onclick = () => {
  save();
  modal(
    `<div class="ev-hero" style="background-image:url('assets/art/janela/diario.webp')"><h2>Seu diário de viagem</h2></div>${online.on ? '<p class="chips"><span>☁ Progresso salvo</span><span>📱 Qualquer aparelho</span></p>' : `<p class="chips"><span>${storageOK ? "💾 Salvo só neste navegador" : "⚠ Sem espaço para salvar"}</span><span>☁ Crie uma conta para não perder</span></p>`}<label>Nome <input id="name" maxlength="30" value="${escape(state.name)}"></label><p><button id="rename">Alterar nome</button><span ${online.on ? "hidden" : ""}> <button id="export">Exportar save</button> <button id="backup" ${online.on ? "disabled" : ""}>Restaurar backup</button></span></p><label ${online.on ? "hidden" : ""}>Importar save <input id="import" type="file" accept=".json" ${online.on ? "disabled" : ""}></label><h3>☁ Conta na nuvem</h3>${
      !cloudReady()
        ? '<p class="muted">Em breve: salvar o progresso numa conta e jogar em vários aparelhos. O servidor ainda não está no ar.</p>'
        : cloudToken()
          ? '<p id="cloud-profile" class="muted">Carregando conta…</p><div id="cloud-complete"></div>' + (online.on
            ? '<p><button id="cloud-logout">Sair da conta</button><button id="online-leave" hidden></button></p><details><summary>Excluir conta</summary><p class="muted">Apaga conta, progresso online e diamantes (sem reembolso, salvo o direito de 7 dias dos Termos). Registros de pagamento ficam guardados anonimizados pelo prazo legal.</p><p><label>Senha <input id="del-pass" type="password" maxlength="200" autocomplete="current-password"></label> <button id="cloud-delete">Excluir definitivamente</button></p></details>'
            : '<p><button id="online-enter" class="primary">Jogar online</button> <small class="muted">Começa um progresso novo no servidor (necessário para mercado e trocas). Seu jogo local continua salvo aqui.</small></p><p><button id="cloud-push">Enviar save local para a nuvem</button> <button id="cloud-pull">Baixar save local da nuvem</button> <button id="cloud-logout">Sair</button></p>')
          : accountForms()
    }<p id="cloud-status" class="muted"></p><details class="prefs"><summary>Preferências (som, desempenho)</summary>${[["sndCatch", "Som de captura"], ["sndSpecial", "Som de peixe dourado/especial"], ["sndBoss", "Som dos chefes"], ["sndSell", "Som de venda"], ["sndMsg", "Som de mensagem privada"], ["lowFx", "Modo leve (menos efeitos)"]].map(([k, n]) => `<label class="check"><input type="checkbox" class="pref-box" data-pref="${k}" ${(state.prefs?.[k] ?? !k.startsWith("low")) ? "checked" : ""}> ${n}</label>`).join("")}</details>`,
  );
  document.querySelectorAll?.(".pref-box").forEach((b) => (b.onchange = () => runCommand("prefs", b.dataset.pref, { on: b.checked })));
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
      if (p.guest) {
        $("cloud-profile").innerHTML = '🎣 Jogando como <b>convidado</b>. <button id="claim-open" class="primary">💾 Salvar progresso</button>';
        $("claim-open").onclick = () => openClaim();
        return;
      }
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
      if (!(await ask("Excluir a conta para sempre? Isso não pode ser desfeito.", "⚠️"))) return;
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
    else if (action === "target") toast("Toque num dos pontos da água (anzol) para escolher onde pescar.");
    else if (action === "spot") act(() => { runCommand("spot", String(label)); toast(shoalSpot(state.area) === label ? "🐟 Ponto com cardume! +0,01% de captura enquanto o cardume ficar aí." : "📍 Ponto de pesca escolhido. Procure o cardume (bolhas) para +0,01%."); });
  },
  visualPreferences,
);
paintCalm();
$("visual-settings").onclick = () => {
  modal(
    `<div class="ev-hero" data-art style="background-image:url('assets/art/clima/dawn.webp')"><h2>O ritmo do seu mundo</h2></div><label class="visual-option"><input id="reduce-motion" type="checkbox" ${visualPreferences.reduced ? "checked" : ""}> <span>🧘 Menos movimento</span></label><label class="visual-option"><input id="scene-effects" type="checkbox" ${visualPreferences.effects ? "checked" : ""}> <span>✨ Partículas, fumaça e aves</span></label><label class="visual-option"><input id="scene-atmosphere" type="checkbox" ${visualPreferences.atmosphere !== false ? "checked" : ""}> <span>🌦 Luz e clima</span></label><label class="visual-option"><input id="sound-enabled" type="checkbox" ${sound.settings.enabled ? "checked" : ""}> <span>🔊 Sons</span></label><label class="visual-option"><input id="music-enabled" type="checkbox" ${sound.settings.music !== false ? "checked" : ""}> <span>🎵 Música</span></label><label class="visual-option">🎚 Volume<input id="sound-volume" type="range" min="0" max="1" step="0.05" value="${sound.settings.volume}"></label><label class="visual-option">⚡ Desempenho <select id="scene-quality"><option value="balanced" ${visualPreferences.quality === "balanced" ? "selected" : ""}>Equilibrado · 30 quadros/s</option><option value="high" ${visualPreferences.quality === "high" ? "selected" : ""}>Fluido · 60 quadros/s</option></select></label><button id="apply-visuals" class="primary">Aplicar ambiente</button>`,
  );
  $("apply-visuals").onclick = () => {
    visualPreferences.reduced = $("reduce-motion").checked;
    visualPreferences.effects = $("scene-effects").checked;
    visualPreferences.quality = $("scene-quality").value;
    visualPreferences.atmosphere = $("scene-atmosphere").checked;
    sound.configure({
      enabled: $("sound-enabled").checked,
      music: $("music-enabled").checked,
      volume: Number($("sound-volume").value),
    });
    sound.unlock();
    scape.sync();
    try {
      storage?.setItem("amazonia-audio-v1", JSON.stringify(sound.settings));
    } catch {}
    scene.setPreferences(visualPreferences);
    paintCalm();
    try {
      storage?.setItem("amazonia-visual-v1", JSON.stringify(visualPreferences));
    } catch {}
    $("modal").close();
    paintSound();
    toast("Ambiente atualizado");
  };
};
// Liga e desliga o som com um toque, sem abrir janela.
const soundBtn = $("sound-toggle");
if (soundBtn) {
  const paint = paintSound = () => { const on = sound.settings.enabled; soundBtn.textContent = on ? "🔊" : "🔇"; soundBtn.setAttribute("aria-pressed", String(on)); soundBtn.setAttribute("title", t(on ? "Desligar sons" : "Ligar sons")); soundBtn.setAttribute("aria-label", t(on ? "Desligar sons" : "Ligar sons")); };
  paint();
  soundBtn.onclick = () => {
    sound.configure({ enabled: !sound.settings.enabled });
    sound.unlock();
    scape.sync();
    try { storage?.setItem("amazonia-audio-v1", JSON.stringify(sound.settings)); } catch { /* sem storage */ }
    paint();
    setTimeout(() => sound.play("reward"), 60);
  };
}
const inviteBtn = $("invite");
if (inviteBtn) inviteBtn.onclick = async () => {
  const url = "https://planetfishio.com.br/", text = "Vem pescar comigo no PlanetFish IO! Grátis, direto no navegador:";
  try {
    if (navigator.share) return await navigator.share({ title: "PlanetFish IO", text, url });
    await navigator.clipboard.writeText(text + " " + url);
    toast("🎣 Convite copiado! Cole no WhatsApp ou Discord.");
  } catch (e) {
    if (e?.name !== "AbortError") toast("Copie o link: planetfishio.com.br");
  }
};
$("cinema").onclick = () => {
  let active = document.body.classList.toggle("immersive");
  $("cinema").textContent = active ? "Mostrar painéis" : "Ampliar mundo";
  $("cinema").setAttribute("aria-pressed", String(active));
};
shownLevel = level(state);
hadAccount();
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
// Fisgada manual (sem VIP): peixe Raro+ fica na linha; o jogador puxa quando o marcador está na faixa verde.
const RAR_N = ["", "Comum", "Incomum", "Rara", "Épica", "Lendária"], RAR_C = ["", "#a7b0b3", "#3fbf6a", "#3a8ee8", "#b06cff", "#ffb020"];
const pullUi = { key: "", miss: 0, busy: false, done: "" };
// Alertinha ao fisgar: som, vibração, aviso na tela e título da aba piscando (se a aba estiver em segundo plano).
let titleBlink = 0;
function hookAlert(f) {
  const w = $("world"), b = document.getElementById("pull-box");
  for (const el of [w, b]) if (el?.classList) { el.classList.remove("jolt"); void el.offsetWidth; el.classList.add("jolt"); }
  if (state.prefs?.sndHook !== false) hookBeep();
  try { navigator.vibrate?.([120, 60, 120]); } catch {}
  clearInterval(titleBlink);
  const base = document.title.replace(/^🎣 .*? · /, "");
  let on = false, n = 0;
  titleBlink = setInterval(() => {
    on = !on; n++;
    document.title = on ? "🎣 FISGOU! · " + base : base;
    if (n > 40 || !state.hooked) { clearInterval(titleBlink); document.title = base; }
  }, 500);
  if (document.hidden && globalThis.Notification?.permission === "granted") { try { new Notification("🎣 Peixe fisgado!", { body: (f?.name || "Peixe") + " está na linha: volte e puxe!", tag: "planetfish-hook" }); } catch {} }
}
function pullTick() {
  const h = state.hooked, box = document.getElementById("pull-box") || Object.assign(document.createElement("div"), { id: "pull-box", hidden: true });
  if (!box.isConnected) { document.body.appendChild(box); box.addEventListener("click", pullClick); }
  const left = h ? h.exp - (Date.now() + (online.skew || 0)) : 0, key = h ? h.id + ":" + h.at : "";
  if (pullUi.key && pullUi.key !== key && pullUi.done !== pullUi.key) toast("💨 O peixe escapou!");
  if (!h || left <= 0) { if (h && left <= 0 && pullUi.done !== key) { pullUi.done = key; toast("💨 O peixe escapou!"); } pullUi.key = h && left > 0 ? key : ""; box.hidden = true; return; }
  if (pullUi.key !== key) hookAlert(fish[h.id]);
  pullUi.key = key;
  const f = fish[h.id], r = f.rarity, zone = PULL_ZONE[r] || 20, st = Date.now() + (online.skew || 0);
  const pos = pullMarker(h, st), inZone = pullInZone(h, st);
  box.dataset.in = inZone ? "1" : "";
  box.hidden = false;
  box.style.setProperty("--rc", RAR_C[r]);
  if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = `<div class="pull-card"><div class="pull-art"><span class="pull-fish">${fishThumb(h.id)}</span>${[14, 30, 48, 66, 84].map((x, i) => `<i style="left:${x}%;animation-delay:${i * 130}ms"></i>`).join("")}<b class="pull-tag">PEIXE NA LINHA!</b><span class="pull-rar">${"◆".repeat(r)}</span></div><b class="pull-name">${f.name}</b><div class="pull-bar"><i class="zone" style="left:${50 - zone / 2}%;width:${zone}%"></i><i class="mark" style="left:${pos}%"></i></div><button class="primary pull-btn" data-pull="1" ${pullUi.busy || Date.now() < pullUi.miss ? "disabled" : ""}>🎣 PUXAR! (${Math.ceil(left / 1000)}s)</button><small class="muted"><span>Puxe na faixa verde</span> · <a href="#" data-pull-vip="1">Com VIP é automático</a></small></div>`; translateTree(box); }
  const mk = box.querySelector(".mark"), bt = box.querySelector(".pull-btn");
  if (mk) mk.style.left = pos + "%";
  if (bt) { bt.disabled = pullUi.busy || Date.now() < pullUi.miss; bt.textContent = t(`🎣 PUXAR! (${Math.ceil(left / 1000)}s)`); }
  box.dataset.end = left < 6000 ? "1" : "";
}
async function pullClick(e) {
  if (e.target.closest?.("[data-pull-vip]")) { e.preventDefault(); navigate("market"); shopUi.tab = "diamantes"; contentDirty = true; render(); return; }
  if (!e.target.closest?.("[data-pull]") || pullUi.busy) return;
  const box = document.getElementById("pull-box");
  const at = Date.now() + (online.skew || 0);
  if (!box?.dataset.in) { pullUi.miss = Date.now() + 700; toast("Espere a faixa verde 🟩"); return; }
  pullUi.busy = true;
  pullUi.done = pullUi.key;
  const hid = state.hooked?.id, before = state.caught, had = new Set(state.bag.map((c) => c.uid));
  try { if (online.on) await onlineCommand("pull", "", { at }); else runCommand("pull", "", { at }); } finally { pullUi.busy = false; pullTick(); }
  if (state.caught > before && fish[hid]) catchPop(hid, state.bag.find((c) => !had.has(c.uid) && c.id === hid));
}
// Peixe puxado: ele salta na tela com nome, peso e raridade (no lugar do aviso em texto).
function catchPop(id, c) {
  if (!document.body?.append) return;
  document.querySelector(".catch-pop")?.remove();
  const d = document.createElement("div");
  d.className = "catch-pop";
  d.setAttribute("role", "status");
  d.style.setProperty("--rc", RAR_C[fish[id].rarity]);
  d.innerHTML = `<span class="cp-fish">${fishThumb(id)}</span><b>${escape(fish[id].name)}</b><small>${"◆".repeat(fish[id].rarity)}${c ? ` · ${c.weight} kg` : ""}</small>`;
  translateTree(d);
  document.body.append(d);
  $("toast").style.display = "none";
  setTimeout(() => d.remove(), 1900);
}
setInterval(pullTick, 60);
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
    `<div class="ev-hero" style="background-image:url('assets/art/janela/volta.webp')"><h2>O rio seguiu seu plano</h2><span>🎣 ${report.attempts}</span></div>` +
      reportView(state.run.report),
  );
else if (cloudReady() && /^[0-9a-f]{64}$/.test(resetToken())) {
  const rt = resetToken();
  history.replaceState(null, "", location.pathname);
  modal(`<div class="shop-hero painted" style="background-image:url('assets/art/janela/portal.webp')"><h2>🔑 <span>Criar nova senha</span></h2></div><form class="acct"><label>Nova senha <input id="rs-pass" type="password" maxlength="200" autocomplete="new-password" placeholder="8+ com letras e números"></label><label>Confirmar <input id="rs-pass2" type="password" maxlength="200" autocomplete="new-password"></label><button id="rs-save" class="primary">Salvar e entrar</button></form><p id="cloud-status" class="muted"></p>`);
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
} else if (cloudReady() && !QA_PAGE && cloudToken() && !online.on) {
  // Login obrigatório: quem tem conta sempre joga no servidor (sem modo local).
  setOnlineMode(true);
  location.reload();
} else if (cloudReady() && !QA_PAGE && !cloudToken()) {
  loginGate = true;
  // Visitante novo vê primeiro o que é o jogo e o cadastro; quem já entrou neste aparelho vê o login.
  const isNew = !hadAccount();
  modal(
    `<div class="porto" role="img" aria-label="Porto das Águas ao anoitecer"><video src="assets/art/cena/porto.mp4" poster="assets/art/cena/porto.webp" autoplay muted loop playsinline preload="none" aria-hidden="true"></video></div><span class="tag">BEM-VINDO A PORTO DAS ÁGUAS</span><h2>${isNew ? "Pesque no mundo todo, de graça" : "Entre para jogar"}</h2>${isNew ? `<div class="gate-fish" aria-hidden="true">${[0, 7, 12, 15, 21].map((i) => fishThumb(i)).join("")}</div><ul class="gate-perks"><li>🎣<span>Pesca sozinho</span></li><li>🐟<span>1000 espécies</span></li><li>⚔<span>Equipe e chefes</span></li></ul>` : '<p class="chips"><span>☁️ Progresso salvo</span><span>📱 Qualquer aparelho</span><span>🤝 Mercado</span></p>'}${isNew ? '<button id="guest-play" type="button" class="primary guest-play">▶ JOGAR AGORA<small>sem cadastro · salve depois</small></button><p id="guest-msg" class="acct-msg" role="alert"></p><p class="gate-or">ou</p>' : ""}<div id="google-btn" class="google-btn"></div><div class="gate-tabs" role="group" aria-label="Conta"><button type="button" data-gate="new">Criar conta</button><button type="button" data-gate="login">Já tenho conta</button></div>${accountForms()}<p id="cloud-status" class="muted"></p>`,
  );
  $("modal").classList?.add("gate");
  const gateTabs = [...($("modal").querySelectorAll?.("[data-gate]") || [])];
  const showGate = (id) => {
    $("modal").dataset.gate = id;
    gateTabs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gate === id)));
  };
  gateTabs.forEach((b) => (b.onclick = () => showGate(b.dataset.gate)));
  if (gateTabs.length) showGate(isNew ? "none" : "login");
  bindAccountForms((m) => $("cloud-status") && ($("cloud-status").textContent = m));
  if ($("guest-play"))
    $("guest-play").onclick = withBusy($("guest-play"), "guest-msg", async (say) => {
      const r = await whileWaking(() => cloudAuth("guest", {}), say);
      if (r.status !== 200) return say(r.json.error || "Sem conexão. Tente de novo.", "err");
      markGuest(true);
      setOnlineMode(true);
      location.reload();
    });
  mountGoogle();
} else if (!state.tutorial && !(cloudReady() && cloudToken()))
  modal(
    '<div class="porto" role="img" aria-label="Porto das Águas ao anoitecer"><video src="assets/art/cena/porto.mp4" poster="assets/art/cena/porto.webp" autoplay muted loop playsinline preload="none" aria-hidden="true"></video></div><span class="tag">BEM-VINDO A PORTO DAS ÁGUAS</span><h2>Seu tempo, no ritmo do rio.</h2><p class="chips"><span>🎣 Pescar é grátis</span><span>🐟 1000 espécies</span><span>🏠 Melhore casa e barco</span></p>',
  );

// Quantos pescadores estão jogando agora (contador público do servidor).
async function refreshOnlineCount() {
  const el = $("online-count");
  if (!el || !cloudReady()) return;
  const r = await cloudOnline();
  if (r.status !== 200 || !Number.isFinite(r.json.online)) return (el.hidden = true);
  const n = Math.max(r.json.online, online.on ? 1 : 0);
  el.textContent = `● ${n.toLocaleString("pt-BR")} ${n === 1 ? "pescador online" : "pescadores online"}`;
  el.title = `${Math.max(r.json.today, n)} jogaram nas últimas 24h · ${r.json.players} contas`;
  el.hidden = false;
}
if (typeof document !== "undefined" && $("online-count")) {
  refreshOnlineCount();
  setInterval(refreshOnlineCount, 30000);
}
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
    if (a === "dia-rmtdep") {
      const v = Number($("dep-usdt")?.value);
      if (!(await ask(`Depositar ${v} USDT (rede Solana)? Você será levado à página de pagamento.`, "💎"))) return;
      const r = await cloudRmtDeposit(v);
      if (r.status === 200 && /^https:\/\/(www\.)?nowpayments\.io\//.test(r.json.url)) location.assign(r.json.url);
      else toast(r.json.error || "Depósito indisponível agora.");
      return;
    }
    if (a === "dia-kyc") {
      const r = await cloudKyc(String($("kyc-name")?.value || ""));
      toast(r.status === 200 ? "🪪 Pedido enviado. O suporte confere e libera." : r.json.error || "Não enviado.");
      if (r.status === 200) refreshMarket();
      return;
    }
    if (a === "dia-withdraw") {
      const d = Number($("wd-amount")?.value), addr = String($("wd-address")?.value || "").trim();
      if (!(await ask(`Pedir saque de ${d} diamantes para ${addr}? Confira o endereço: envio para endereço errado não tem volta.`, "⚠️"))) return;
      const r = await cloudWithdraw(d, addr);
      toast(r.status === 200 ? "Pedido de saque enviado para análise." : r.json.error || "Saque não enviado.");
      if (r.status === 200) refreshMarket();
      return;
    }
    if (a === "dia-buy") {
      const item = shopItems.find((i) => i.id === id);
      if (!item || !(await ask(`Ativar ${item.name} por ${item.price} diamantes?`, "💎"))) return;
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

// Animação leve dos visuais (auras/mascotes) nos canvases da interface.
setInterval(() => {
  if (typeof document !== "undefined" && !document.hidden) paintLooks(document);
}, 120);

// Chat global flutuante (Mundo/Comércio/Dúvidas/Guilda), visível só no modo online.
if (typeof document !== "undefined" && document.body && !globalThis.__noChatDock) mountChatDock({ isOnline: () => online.on, toast, sound: (k) => sound.play(k) });

// Tutorial guiado (novos jogadores) e botão para rever no rodapé.
if (typeof document !== "undefined" && document.body && /^https?:/.test(globalThis.location?.protocol || "")) {
  // Altura real do menu para as janelas ocuparem o resto da área central.
  const navH = () => { const n = document.getElementById("nav"), h = document.querySelector("body > header, header"), st = document.documentElement.style; if (n) { st.setProperty("--navh", n.offsetHeight + "px"); st.setProperty("--navb", Math.max(0, innerHeight - n.getBoundingClientRect().top) + "px"); } if (h) st.setProperty("--hdrh", h.getBoundingClientRect().bottom + "px"); };
  document.addEventListener("scroll", (e) => { const n = e.target; if (n?.id === "nav") n.classList.toggle("at-end", n.scrollLeft + n.clientWidth >= n.scrollWidth - 4); }, { capture: true, passive: true });
  document.addEventListener("change", (e) => { if (e.target?.classList?.contains("pc-in")) aquaAction("calc", e.target.id === "calc-qr" ? "qr" : ""); else if (e.target?.classList?.contains("pc-sel")) aquaAction("cmpsel", ""); });
  document.addEventListener("change", (e) => { const t = e.target?.dataset?.tank; if (!t) return; const [n, slot] = t.split("|").map(Number); runCommand("aqua", "tank-set", { n, slot, uid: e.target.value }); });
  document.addEventListener("input", (e) => { if (e.target?.id !== "wd-amount") return; const box = e.target.closest(".wd-calc"), out = document.getElementById("wd-out"); if (!box || !out) return; const d = Math.max(0, Math.floor(Number(e.target.value) || 0)); out.textContent = (Math.floor(d * Number(box.dataset.rate) * (1 - Number(box.dataset.fee)) * 100) / 100).toFixed(2); });
  if (cloudReady()) cloudConfig().then((r) => { if (r.status === 200) { setServerConfig(r.json); contentDirty = true; render(); } }).catch(() => {});
  navH(); globalThis.addEventListener?.("resize", navH); setTimeout(navH, 500);
  // Tutorial só depois do estado do servidor chegar (o save local de um visitante não é o da conta).
  { let tries = 0; const t = setInterval(() => { if (online.ready || QA_PAGE || ++tries > 40) { clearInterval(t); mountTutorial(() => ({ state, tab })); } }, 1500); }
  const tb = document.createElement("button");
  tb.id = "tour-replay"; tb.type = "button"; tb.title = t("Rever tutorial"); tb.innerHTML = "🧭<span>Tutorial</span>";
  tb.onclick = () => mountTutorial(() => ({ state, tab }), { force: true });
  const tl = document.querySelector(".top-links");
  // Celular: os atalhos saem do cabeçalho fixo e viram uma fileira própria logo abaixo dele.
  const mq = globalThis.matchMedia?.("(max-width: 760px)"), hd = document.querySelector("body > header");
  const placeLinks = () => { if (!tl || !hd) return; if (mq?.matches) hd.after(tl); else hd.insertBefore(tl, hd.querySelector(".lang-switch")); };
  placeLinks(); mq?.addEventListener?.("change", placeLinks);
  tl?.insertBefore(tb, $("feedback"));
  const wk = document.createElement("a");
  wk.id = "wiki-btn"; wk.href = "#"; wk.onclick = (e) => { e.preventDefault(); navigate("wiki"); }; wk.className = "wiki-btn"; wk.title = "Fishpedia: seu catálogo"; wk.innerHTML = "🐠<span>Fishpedia</span>";
  tl?.insertBefore(wk, $("feedback"));
  // PC: idioma e "online" entram no rodapé, em linha, sem nada sobreposto.
  { const ft = document.querySelector("footer"), mid = document.createElement("span"); mid.className = "foot-mid";
    const oc = document.getElementById("online-count"), ls = document.querySelector("body > header .lang-switch");
    if (false && ft && oc && ls) { mid.append(oc, ls); ft.insertBefore(mid, tb); document.body.classList.add("foot-merged"); } }
}

document.addEventListener("input", (e) => {
  if (e.target?.id !== "wiki-q") return;
  wikiUi.q = e.target.value; contentDirty = true; render();
  const q = document.getElementById("wiki-q"); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
});
// Botão do rodapé "Votar no IdleHub": leva só o nick da conta (nunca e-mail ou token) para o prêmio chegar.
if (typeof document !== "undefined" && $("vote-idlehub") && cloudReady() && cloudToken() && !isGuest())
  cloudMe().then((r) => {
    const nick = r.status === 200 ? r.json.username : "";
    if (nick) $("vote-idlehub").href = "https://idlehub.io/votar/planetfish-io?jogador=" + encodeURIComponent(nick);
  });
// Selo "Votar no IdleHub" na lateral, logo abaixo do VIP (leva só o nick).
var voteNick = "";
function voteBadge() {
  const href = "https://idlehub.io/votar/planetfish-io" + (voteNick ? "?jogador=" + encodeURIComponent(voteNick) : "");
  return `<a class="vote-badge" href="${href}" target="_blank" rel="noopener noreferrer" title="Votar no IdleHub: ajuda o jogo a crescer">⭐ <b>Votar</b><small>IdleHub · ganhe 💎</small></a>`;
}
if (typeof document !== "undefined" && cloudReady() && cloudToken() && !isGuest())
  cloudMe().then((r) => { if (r.status === 200 && r.json.username) { voteNick = r.json.username; contentDirty = true; } });

// Abertura: sai assim que a primeira tela foi desenhada.
// Usa relógio, não quadro de animação: aba aberta em segundo plano também sai da abertura.
setTimeout(() => { const s = document.getElementById?.("splash"); s?.classList?.add("off"); setTimeout(() => s?.remove?.(), 500); }, 60);
