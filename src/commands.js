import * as R from "./retention.js?v=2.0.0-03a89e73";
// Comandos econômicos compartilhados por cliente (modo local e previsão) e servidor (modo online, autoritativo).
// Cada comando recebe só dados serializáveis (nome, id, args) e devolve { ok, msg, go }.
// "go" é uma dica de navegação para a interface ("fish" | "afk"); o servidor a ignora.
import {
  configurePlan, startRun, stopRun, acceptContract, deliverContract, abandonContract, startExpedition, claimExpedition,
  abandonExpedition, craftItem, improveFacility, completeProject, claimMilestone, manageCapture, manageSelection, upgradeBoat,
  availableTechnique, buyBait, autoStart, quickConfigure,
} from "./journey.js?v=2.0.0-03a89e73";
import { contracts } from "./content.js?v=2.0.0-03a89e73";
import { adoptPet, levelPet } from "./seasons.js?v=2.0.0-03a89e73";
import { buyFurniture, toggleFurniture } from "./decor.js?v=2.0.0-03a89e73";
import { mountTrophy, removeTrophy } from "./trophies.js?v=2.0.0-03a89e73";
import { bossUnlocked } from "./bosses.js?v=2.0.0-03a89e73";
import { claimQuest } from "./progress.js?v=2.0.0-03a89e73";
import { sellSpecies, sellUpToGrade, tradeForFragment, buyWithGems } from "./market.js?v=2.0.0-03a89e73";
import { openBox, equipRod, buySanctuary } from "./relics.js?v=2.0.0-03a89e73";
import { cupStatus, claimCupTier, cupRewards } from "./cup.js?v=2.0.0-03a89e73";
import { areas, regionOf } from "./data.js?v=2.0.0-03a89e73";
import { marketSell, marketBuy } from "./servermarket.js?v=2.0.0-03a89e73";
import * as A from "./aquarium.js?v=2.0.0-03a89e73";
import { claimPass, setShowcase } from "./features.js?v=2.0.0-03a89e73";
import { claimAct } from "./campaign.js?v=2.0.0-03a89e73";
import { acceptVisitor, deliverVisitor } from "./visitor.js?v=2.0.0-03a89e73";
import { setStyle } from "./style.js?v=2.0.0-03a89e73";
import { runDefense } from "./defense.js?v=2.0.0-03a89e73";
import { setJob } from "./jobs.js?v=2.0.0-03a89e73";
import { breed } from "./breed.js?v=2.0.0-03a89e73";
import {
  level, upgrade, unlock, travel, sell, release, buy, improveHome, improveDock, buildBoat, claimMission, claimTournament, specialize, pullHooked, setSpot,
} from "./engine.js?v=2.0.0-03a89e73";

const r = (ok, msg = "", go = null) => ({ ok: !!ok, msg, go });
const presets = {
  trade: { action: "sell", mode: "free", protectNew: true, protectRecords: false, protectRare: false },
  research: { action: "release", mode: "research", protectNew: true, protectRecords: false, protectRare: false },
  collection: { action: "keep", mode: "free", protectNew: true, protectRecords: true, protectRare: true },
};

const handlers = {
  toggle(s, id, a, now) {
    if (s.auto) return r(stopRun(s, "manual") !== false, "");
    if (!s.plan.enabled) s.plan.bait = s.useBait ? "ceva" : "natural";
    return startRun(s, now) ? r(true, "", "fish") : r(false, "Confira requisitos do plano e aceite uma atividade antes de iniciar.");
  },
  travel(s, id, a, now) {
    if (!travel(s, +id)) return r(false, "Não foi possível viajar agora.");
    return r(true, autoStart(s, now) ? "Pescando em " + areas[+id][0] + " · automático" : "", "fish");
  },
  unlock: (s, id) => r(unlock(s, +id), "Ambiente desbloqueado", null),
  craft: (s, id) => r(upgrade(s, id), "Equipamento melhorado"),
  sell: (s) => r(true, sell(s) + " ouro recebidas"),
  release: (s) => r(true, release(s) + " peixes devolvidos ao rio"),
  "sell-all": (s) => r(true, sell(s, true) + " ouro recebidas"),
  "release-all": (s) => r(true, release(s, true) + " peixes devolvidos"),
  buy: (s, id) => r(buy(s, id), "Suprimentos recebidos"),
  "bait-toggle"(s) {
    if (s.auto) return r(false, "Pause para alterar a isca.");
    s.useBait = !s.useBait;
    s.plan.bait = s.useBait ? "ceva" : "natural";
    return r(true);
  },
  mission: (s, id) => r(claimMission(s, id), "Missão concluída"),
  tournament: (s, id, a, now) => r(claimTournament(s, id, Math.max(now, s.last)), "Prêmio recebido"),
  "home-up": (s) => r(improveHome(s) !== false),
  "dock-up": (s) => r(improveDock(s)),
  "boat-up": (s) => (upgradeBoat(s) ? r(true, "Barco evoluído.") : r(false, "Confira todos os requisitos do barco.")),
  boat: (s) => r(buildBoat(s) !== false),
  specialize: (s, id) => r(specialize(s, id) !== false),
  spot: (s, id) => (setSpot(s, id) ? r(true, "Ponto de pesca escolhido.") : r(false, "Ponto inválido.")),
  pull(s, id, a, now, rng) {
    const x = pullHooked(s, rng, now, Number(a?.at));
    return x.err ? r(false, x.err) : r(true, `Puxou! ${x.c.name} (${x.c.weight} kg) entrou.`);
  },
  "item-protect": (s, id) => item(s, id, "protect"),
  "item-study": (s, id) => item(s, id, "study"),
  "item-sell": (s, id) => item(s, id, "sell"),
  "item-release": (s, id) => item(s, id, "release"),
  recipe: (s, id) => (craftItem(s, id) ? r(true, "Receita fabricada.") : r(false, "Faltam ouro ou componentes.")),
  facility: (s, id) => (improveFacility(s, id) ? r(true, "Melhoria construída.") : r(false, "Confira materiais, pesquisa e requisitos.")),
  project: (s, id) => (completeProject(s, +id) ? r(true, "Projeto de pesquisa concluído.") : r(false, "Estude cada espécie do ambiente primeiro.")),
  milestone: (s, id) => (claimMilestone(s, id) ? r(true, "Marco recebido.") : r(false, "Marco ainda não disponível.")),
  "accept-contract": (s, id) => (acceptContract(s, id) ? r(true, "Encomenda aceita. Prepare o plano para reservá-la.") : r(false, "Já existe encomenda ou o intervalo ainda não terminou.")),
  "deliver-contract": (s) => (deliverContract(s) ? r(true, "Entrega concluída.") : r(false, "Ainda faltam exemplares na mochila.")),
  "abandon-contract": (s) => r(abandonContract(s) !== false),
  "prepare-cup"(s) {
    const st = cupStatus(s),
      area = st.open.includes(s.area) ? s.area : st.open[st.open.length - 1],
      technique = availableTechnique(s, st.rule.technique) ? st.rule.technique : "float";
    return area !== undefined && configurePlan(s, { area, target: -1, mode: "cup", technique, action: st.rule.id === "release" ? "release" : "smart" })
      ? r(true, "Plano da copa pronto. Revise e inicie a pesca.", "afk")
      : r(false, "Pause a rotina e confira os requisitos da copa.");
  },
  trophy: (s, id) => (mountTrophy(s, decodeURIComponent(id)) ? r(true, "Troféu pendurado na parede da casa.") : r(false, "Sem espaço na parede. Amplie a casa.")),
  "trophy-remove": (s, id) => r(removeTrophy(s, +id) !== false, "Troféu retirado da parede."),
  "open-box"(s, id, a, now, rng) {
    const b = openBox(s, rng);
    return !b ? r(false, "Fragmentos insuficientes.") : r(true, b.duplicate ? b.rod.name + " repetida: +1 peça." : "Nova vara: " + b.rod.name + "!");
  },
  "equip-rod": (s, id) => (equipRod(s, id) ? r(true, "Vara equipada.") : r(false, "Vara indisponível.")),
  "buy-sanctuary": (s) => (buySanctuary(s, level(s)) ? r(true, "Ingresso comprado. Prepare o santuário.") : r(false, "Requisitos do santuário não atendidos.")),
  "prepare-sanctuary": (s) => (configurePlan(s, { mode: "sanctuary", target: -1, action: "keep" }) ? r(true, "Plano do santuário pronto. Revise e inicie a pesca.", "afk") : r(false, "Pause a rotina antes de preparar.")),
  "buy-bait": (s, id) => (buyBait(s, id) ? r(true, "Isca comprada.") : r(false, "Ouro insuficiente.")),
  "auto-dest": (s, id, a, now) => (quickConfigure(s, { action: id }, now) ? r(true) : r(false, "Não foi possível aplicar agora.")),
  "sell-species"(s, id) {
    const x = sellSpecies(s, +id);
    return r(x.count > 0, x.count ? `${x.count} vendidos · +${x.gold} ouro` : "Nada para vender.");
  },
  "sell-grade"(s, id) {
    const x = sellUpToGrade(s, id);
    return r(x.count > 0, x.count ? `${x.count} peixes até nota ${id} · +${x.gold} ouro` : "Nenhum peixe dessa nota.");
  },
  "trade-fragment": (s) => (tradeForFragment(s) ? r(true, "Troca feita: +1 fragmento do rio.") : r(false, "Faltam peixes nota D.")),
  "gem-buy": (s, id) => (buyWithGems(s, id) ? r(true, "Troca feita com gemas.") : r(false, "Gemas insuficientes.")),
  "decor-buy": (s, id) => (buyFurniture(s, id) ? r(true, "Móvel comprado e colocado na casa.") : r(false, "Recursos insuficientes.")),
  "decor-toggle": (s, id) => r(toggleFurniture(s, id) !== false),
  login(s, id, a, now) {
    const x = R.claimLogin(s, Math.max(now, s.last));
    return x ? r(true, `Dia ${x.day} da sequência · +${x.gold} ouro · +${x.gems} pérolas${x.bait ? " · +" + x.bait + " iscas" : ""}`) : r(false, "Prêmio de hoje já recebido. Volte amanhã!");
  },
  weekly(s, id, a, now) {
    const x = R.claimWeekly(s, +id, Math.max(now, s.last));
    return x ? r(true, `Meta semanal · +${x.gold} ouro · +${x.gems} pérolas`) : r(false, "Meta ainda não concluída.");
  },
  track(s, id, a, now) {
    const x = R.claimTrack(s, Math.max(now, s.last));
    return x ? r(true, `Trilha nível ${x.level}${x.gold ? " · +" + x.gold + " ouro" : ""}${x.gems ? " · +" + x.gems + " pérolas" : ""}${x.bait ? " · +" + x.bait + " iscas" : ""}${x.title ? " · título: " + x.title : ""}`) : r(false, "Nada para receber na trilha agora.");
  },
  wchest(s, id, a, now) {
    const x = R.claimChest(s, Math.max(now, s.last));
    return x ? r(true, `Baú da semana! +${x.gold} ouro · +${x.gems} pérolas · +${x.bait} iscas`) : r(false, "Conclua todas as metas da semana primeiro.");
  },
  quest(s, id, a, now) {
    const x = claimQuest(s, +id, Math.max(now, s.last));
    return x ? r(true, `Missão concluída · +${x.coins} ouro · +${x.gems} pérola`) : r(false, "Missão ainda não concluída.");
  },
  "boss-fight"(s, id, a, now) {
    const reg = +id,
      spot = regionOf(s.area) === reg && s.unlocked.includes(s.area) ? s.area : s.unlocked.find((x) => regionOf(x) === reg);
    if (spot === undefined || !bossUnlocked(s, reg)) return r(false, "Abra mais pontos dessa região.");
    if (s.auto) stopRun(s, "manual");
    travel(s, spot);
    return configurePlan(s, { area: spot, mode: "boss", target: -1 }) && startRun(s, now) ? r(true, "Luta contra o lendário começou!", "fish") : r(false, "Não foi possível iniciar a luta.");
  },
  "pet-adopt": (s, id) => (adoptPet(s, id) ? r(true, "Mascote adotado!") : r(false, "Pérolas insuficientes.")),
  "pet-level": (s) => (levelPet(s) ? r(true, "Seu mascote subiu de nível!") : r(false, "Pérolas insuficientes.")),
  "cup-claim": (s, id) => (claimCupTier(s, +id) ? r(true, "Faixa " + cupRewards[+id].label + " recebida.") : r(false, "Faixa indisponível.")),
  "prepare-contract"(s, id) {
    const c = contracts.find((c) => c.id === id);
    return c && configurePlan(s, { area: c.area, target: c.fish, mode: "contracts", action: "sell" }) ? r(true, "", "afk") : r(false, "Pause a rotina antes de preparar.");
  },
  expedition: (s, id) => (startExpedition(s, id) ? r(true, "", "fish") : r(false, "Confira nível, ambiente, kit e atividade pendente.")),
  "claim-expedition": (s, id, a, now) => (claimExpedition(s) ? (autoStart(s, now), r(true, "Recompensa da expedição recebida.")) : r(false, "Recompensa indisponível.")),
  "abandon-expedition"(s, id, a, now) {
    const was = s.auto;
    if (abandonExpedition(s) === false) return r(false);
    if (was) autoStart(s, now); // volta à pesca livre no mesmo lugar
    return r(true);
  },
  preset(s, id) {
    const p = presets[id] || presets.collection;
    return configurePlan(s, { ...p, area: s.area, target: -1, autoObjectives: true }) ? r(true, "Plano preparado. Revise e inicie a rotina.", "afk") : r(false, "Pause ou encerre a expedição para alterar o plano.");
  },
  autostart: (s, id, a, now) => r(autoStart(s, now)),
  tutorial(s) {
    s.tutorial = true;
    return r(true);
  },
  // Mercado do servidor: só existe com contexto vindo do servidor (modo online).
  "market-sell": (s, id, a, now, rng, ctx) => (ctx?.market ? marketSell(s, decodeURIComponent(id), ctx.market) : r(false, "Mercado disponível só no modo online.")),
  "market-buy": (s, id, a, now, rng, ctx) => (ctx?.market ? marketBuy(s, id, ctx.market) : r(false, "Mercado disponível só no modo online.")),
  pass: (s, id, a, now, rng, ctx) => claimPass(s, now, !!ctx?.vip),
  "rio-act": (s) => claimAct(s),
  // Combinar já leva o jogador ao rio do peixe pedido, se der para viajar agora.
  "visit-ok"(s, id, a, now) {
    const v = acceptVisitor(s, now);
    if (!v) return r(false, "O visitante já foi atendido.");
    if (s.area !== v.area && travel(s, v.area)) autoStart(s, now);
    return r(true, "", "fish");
  },
  "visit-give"(s, id, a, now) {
    const v = deliverVisitor(s, now);
    return v ? r(true, `${v.guest.name}: +${v.gold} ouro, +${v.gems} pérolas`) : r(false, "Você ainda não tem esse peixe.");
  },
  style: (s, id) => setStyle(s, id),
  defense: (s, id, a, now, rng) => runDefense(s, now, rng),
  job: (s, id) => setJob(s, id),
  breed: (s, id, a, now, rng) => breed(s, id, now, rng),
  showcase(s, id, a) {
    const e = setShowcase(s, a?.uids, a?.bio);
    return e ? r(false, e) : r(true, "Vitrine salva.");
  },
  prefs(s, id, a) {
    if (!["sndCatch", "sndSpecial", "sndBoss", "sndSell", "sndMsg", "lowFx", "hideOthers"].includes(id)) return r(false, "Opção inválida.");
    s.prefs = { ...(s.prefs || {}), [id]: a?.on === true };
    return r(true);
  },
  // Peixes companheiros: só no modo online (servidor autoritativo, progresso só com presença).
  aqua(s, id, a, now, rng, ctx) {
    if (!ctx?.online) return r(false, "Companheiros só no modo online (entre na sua conta).");
    const e = (m, ok = "") => (m ? r(false, m) : r(true, ok));
    a = a && typeof a === "object" ? a : {};
    switch (id) {
      case "adopt": return e(A.adopt(s, String(a.uid), now), "Peixe adotado.");
      case "feed": { const x = A.feed(s, String(a.uid), Array.isArray(a.food) ? a.food : [], now); return x.err ? r(false, x.err) : r(true, `+${x.xp} XP${x.ups ? " · subiu " + x.ups + " nível(is)!" : ""}`); }
      case "mission": return e(A.startMission(s, String(a.id), now), "Equipe partiu em missão!");
      case "mission-claim": { const x = A.claimMission(s, now, rng); return x.err ? r(false, x.err) : r(true, (x.won ? "Missão concluída! " : "Missão falhou, mas voltaram com algo. ") + "+" + x.gold + " ouro"); }
      case "team": return e(A.setTeam(s, Array.isArray(a.uids) ? a.uids.map(String) : null));
      case "hunt": return e(A.startHunt(s, Number(a.zone), now), "A equipe partiu em expedição!");
      case "stop": A.stopHunt(s); return r(true);
      case "focus": return e(A.setFocus(s, String(a.uid), String(a.key)));
      case "buy": return e(A.buyItem(s, String(a.item), a.qty), "Comprado.");
      case "heal": return e(A.heal(s, String(a.item)));
      case "hatch": return e(A.hatchReady(s, now, rng), "O ovo chocou!");
      case "incubate": return e(A.incubate(s, now), "Ovo na chocadeira: choca em 2 horas de jogo aberto.");
      case "boss": { const x = A.fightBoss(s, a.id, now, rng); return x.err ? r(false, x.err) : { ok: true, msg: x.won ? "Vitória! " + (x.got.join(", ") || "sem drop desta vez") : "Derrota. Fortaleça o time.", go: null, battle: x }; }
      case "legend": { const x = A.duelLegend(s, a.id, now, rng); return x.err ? r(false, x.err) : { ok: true, msg: x.won ? "Chefão derrotado! " + x.got.join(" · ") : "Derrota. Fortaleça a equipe e tente de novo.", go: null, battle: x }; }
      case "tower": { const x = A.climbTower(s, a.floors, now, rng); return x.err ? r(false, x.err) : { ok: true, msg: "Torre: andar " + x.floor + ". " + x.loot.join(" · "), go: null }; }
      case "train": { const x = A.trainingFight(s, Math.max(1, Math.min(500, Math.floor(Number(a.lv) || 1))), Math.max(0, Math.min(49, Math.floor(Number(a.area) || 0))), rng); return x.err ? r(false, x.err) : { ok: true, msg: x.won ? "Treino: vitória." : "Treino: derrota.", go: null, battle: x }; }
      case "starter": { const x = A.chooseStarter(s, a.idx, now, rng); return x.err ? r(false, x.err) : { ok: true, msg: x.shiny ? "✨ Que sorte! Seu peixe inicial é BRILHANTE!" : "Peixe inicial escolhido! Ele já está na sua equipe.", go: null, starter: x }; }
      case "evolve": return e(A.evolve(s, String(a.uid), now), "Evoluiu!");
      case "refine": return e(A.refine(s, String(a.uid), a.stat, typeof a.relic === "string" ? a.relic : ""), "Refinado.");
      case "unlock": return e(A.unlockRefine(s, String(a.uid)), "Destravado para venda.");
      case "tank-craft": { const x = A.craftTank(s, rng, ctx?.nextTank); return x.err ? r(false, x.err) : r(true, `Saiu um Aquário ${A.TANKS[x.tank.r].name} (#${x.tank.n})!`); }
      case "tank-merge": { const x = A.mergeTanks(s, a.r, ctx?.nextTank); return x.err ? r(false, x.err) : r(true, `Fabricado: Aquário ${A.TANKS[x.tank.r].name} (#${x.tank.n}).`); }
      case "tank-use": return e(A.tankUse(s, a.n));
      case "xshare": return e(A.xshareToggle(s, String(a.uid), now));
      case "tank-set": return e(A.tankSet(s, a.n, a.slot, typeof a.uid === "string" ? a.uid : ""));
      case "nursery-add": return e(A.nurseryAdd(s, String(a.uid), a.el));
      case "nursery-remove": return e(A.nurseryRemove(s, String(a.uid)));
      case "nursery-up": return e(A.nurseryUp(s, a.el), "Viveiro melhorado.");
      case "expand": return e(A.expand(s), "Aquário ampliado.");
      case "release": return e(A.releaseCompanion(s, String(a.uid)));
      case "sell": { const x = A.sellCompanion(s, String(a.uid)); return x.err ? r(false, x.err) : r(true, "+" + x.gold + " ouro"); }
      case "capture": {
        const q = A.aqua(s), hook = Number(a.hook), min = Number(a.min), bait = String(a.bait ?? "");
        if (!(hook >= 0 && hook <= 3 && Number.isInteger(hook)) || !(min >= 1 && min <= 5 && Number.isInteger(min)) || !["", "isca-porte", "isca-genetica", "isca-pura", "isca-crescimento", "isca-reluzente"].includes(bait)) return r(false, "Configuração inválida.");
        q.capture = { on: a.on === true, min, hook, bait };
        return r(true);
      }
    }
    return r(false, "Ação desconhecida.");
  },
  // Comandos com argumentos estruturados.
  plan: (s, id, a) => (configurePlan(s, a && typeof a === "object" ? a : null) ? r(true, "Plano salvo. Você pode iniciar a pesca.") : r(false, "Plano inválido: confira alvo, requisitos ou atividade em andamento.")),
  auto: (s, id, a, now) => (quickConfigure(s, a && typeof a === "object" ? a : null, now) ? r(true) : r(false, "Não foi possível aplicar agora.")),
  bulk(s, id, a) {
    if (!["sell", "release", "protect", "unprotect"].includes(id) || !Array.isArray(a?.uids) || a.uids.length > 1000) return r(false, "Seleção inválida.");
    const x = manageSelection(s, new Set(a.uids.map(String)), id);
    return r(true, id === "sell" ? x.changed + " vendidos · +" + x.coins + " ouro (protegidos ficam)" : id === "release" ? x.changed + " devolvidos ao rio (protegidos ficam)" : x.changed + " alterados");
  },
  rename(s, id, a) {
    const n = String(a?.name ?? "").trim().slice(0, 30);
    s.name = n || "Explorador";
    return r(true);
  },
};
function item(s, id, op) {
  return manageCapture(s, decodeURIComponent(id), op) ? r(true) : r(false, "Exemplar não encontrado.");
}

export const COMMANDS = new Set(Object.keys(handlers));
export function applyCommand(s, name, id = "", args = null, now = Date.now(), rng = Math.random, ctx = null) {
  const h = Object.prototype.hasOwnProperty.call(handlers, name) ? handlers[name] : null;
  if (!h || typeof id !== "string" || id.length > 200) return r(false, "Comando desconhecido.");
  if (s.auto && (PREPARES.has(name) || SWAPS.has(name))) return whileFishing(s, now, name, () => h(s, id, args, now, rng, ctx));
  return h(s, id, args, now, rng, ctx);
}
// Com a pesca ligada ninguém precisa pausar antes: o comando pausa sozinho e a pesca volta em seguida.
const PREPARES = new Set(["expedition", "prepare-cup", "prepare-contract", "prepare-sanctuary", "preset"]); // começa a atividade nova
const SWAPS = new Set(["equip-rod", "boat-up", "bait-toggle", "buy-sanctuary", "plan"]); // segue a mesma rotina
function whileFishing(s, now, name, run) {
  const before = structuredClone(s.run);
  s.auto = false;
  const out = run();
  if (!out.ok) {
    s.auto = true; // recusado: a rotina continua como estava
    s.run = before;
    return out;
  }
  if (SWAPS.has(name)) s.run = before;
  if (s.auto) return out;
  if (startRun(s, now, PREPARES.has(name))) return PREPARES.has(name) ? { ...out, msg: "", go: "fish" } : name === "plan" ? { ...out, msg: "Plano salvo. A pesca já segue com ele." } : out;
  s.run.status = "paused";
  return out;
}
