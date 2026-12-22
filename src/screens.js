// Telas das janelas (extraídas do app.js na 1.5). Recebem o estado e helpers por `ctx`.
import { num } from "./num.js?v=2.0.0-13251ee6";
import { gearArt, gearTier, GEAR_TIERS } from "./gearart.js?v=2.0.0-13251ee6";
import { areas, fish, recipes, buildings, regions, regionOf, gearCost, gearCatchPct, GEAR_MAX, ESSENCE_EVERY, ESSENCE_DROP } from "./data.js?v=2.0.0-13251ee6";
import { boats } from "./content.js?v=2.0.0-13251ee6";
import { level, capacity, cycleSeconds, missions, categories, areaOdds } from "./engine.js?v=2.0.0-13251ee6";
import { featureView, workshopExtras, guidanceView, boatView, boatStyle } from "./views.js?v=2.0.0-13251ee6";
import { speciesRoute } from "./journey.js?v=2.0.0-13251ee6";
import { serverMarketView, playerMarketView, withdrawView, rmtView } from "./marketview.js?v=2.0.0-13251ee6";
import { icon, pix, costChips } from "./icons.js?v=2.0.0-13251ee6";
import { gi } from "./gameicons.js?v=2.0.0-13251ee6";
import { gradeBadge } from "./quality.js?v=2.0.0-13251ee6";
import { medalOf } from "./week1.js?v=2.0.0-13251ee6";
import { ROOF, BOAT, FLAGS, styleOf, pickerHtml } from "./style.js?v=2.0.0-13251ee6";
import { pets, petLevelCost, PET_MAX, petBonus } from "./seasons.js?v=2.0.0-13251ee6";
import { furniture, plaqueSlots } from "./decor.js?v=2.0.0-13251ee6";
import { trophySlots, isRecordTrophy } from "./trophies.js?v=2.0.0-13251ee6";
import { plateFor, regionCover, worldMapView, sellCounter, achievementsView, bossesView } from "./panels.js?v=2.0.0-13251ee6";
import { gemShop } from "./market.js?v=2.0.0-13251ee6";
import { founderTiers, supportTerms, supportUrl } from "./support.js?v=2.0.0-13251ee6";
import { diamondPacks, shopItems, shopTerms, SHOP_TEST_MODE, SHOP_OPEN, brl, walletView, entitlements, premiumMult , CRYPTO_OPEN } from "./premium.js?v=2.0.0-13251ee6";
import { cloudReady, cloudToken } from "./cloud.js?v=2.0.0-13251ee6";

const left = (until) => {
  const ms = until - Date.now();
  if (ms <= 0) return "";
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return h >= 48 ? Math.floor(h / 24) + " dias" : h + "h" + String(m).padStart(2, "0");
};
// Ícones do que cada boost dá (o texto completo fica no título do cartão).
const BOOST = { xp: [["xp", "+50%"]], gold: [["coin", "+50%"]], quality: [["scale", "+15%"]], combo: [["xp", "+50%"], ["coin", "+50%"], ["scale", "+15%"]], xshare: [["team", "+5% XP"]] };
const boostChips = (i) => `<span class="boost-chips">${(BOOST[i.kind] || []).map(([ic, t]) => `<i>${gi(ic, 18)} ${t}</i>`).join("")}${i.ms ? `<i>⏱ ${i.ms / 3600000}h</i>` : ""}</span>`;
const vipChips = `<ul class="perk-icons">${[["hook", "Puxa sozinho"], ["xp", "+20% XP"], ["coin", "+20% ouro"], ["scale", "Peixes +5%"], ["medal", "Selo VIP"]].map(([i, t]) => `<li>${gi(i, 30)}<b>${t}</b></li>`).join("")}</ul>`;
function diamondShop() {
  const fmt = (n) => num(Math.round(n));
  const w = walletView(), e = entitlements(), m = premiumMult();
  const online = cloudReady() && SHOP_OPEN, logged = online && cloudToken();
  const status = !online
    ? '<p class="shop-note">Pagamentos liberados em breve. A loja já está pronta e abre assim que Pix e cartão forem aprovados.</p>'
    : !logged
      ? '<button class="primary lg-go" data-action="open-account"><span>Entrar para comprar</span></button>'
      : "";
  const can = (price) => logged && w.diamonds !== null && w.diamonds >= price;
  // Explica por que o botão está apagado (antes parecia "desativado").
  const need = (price) => can(price) ? "" : `<small class="shop-need">${!online ? "Loja indisponível agora." : !logged ? "Entre na conta para comprar." : w.diamonds === null ? "Carregando saldo…" : `Faltam ${fmt(price - w.diamonds)} diamantes: compre um pacote acima (Pix ou cartão).`}</small>`;
  const active = [["xp", "XP +50%"], ["gold", "Ouro +50%"], ["quality", "Exemplares maiores"], ["vip", "VIP"]]
    .filter(([k]) => e[k] > Date.now())
    .map(([k, n]) => `<span class="chip on">${n} · ${left(e[k])}</span>`)
    .join("");
  return `<section class="panel diamond-shop"><h2>${pix("fragment", "blue big")} Loja de diamantes ${m.vip ? '<span class="tag vip">VIP</span>' : ""}${logged && w.diamonds !== null ? `<span class="chip dia-have" title="Seus diamantes">💎 <b>${fmt(w.diamonds)}</b></span>` : ""}${logged ? '<button class="mini" data-action="dia-refresh" title="Atualizar" aria-label="Atualizar">⟳</button>' : ""}</h2>${SHOP_TEST_MODE ? '<p class="shop-note test-mode"><b>Beta: loja em modo de teste.</b> Nenhum valor é cobrado. Para testar, pague com o cartão 4242 4242 4242 4242, validade futura e CVC 123. Saldos de teste podem ser zerados no lançamento.</p>' : ""}${status}${active ? `<div class="chips">${active}</div>` : ""}
<h3>Pacotes de diamantes <small class="muted">Pix ou cartão</small></h3><div class="tile-grid">${diamondPacks
    .map((p, n) => `<div class="tile pack p${n + 1}"><span class="pack-art" style="background-image:url('assets/art/loja/pacote-${n + 1}.webp')"></span><h4>${pix("fragment", "blue")} ${fmt(p.diamonds)}${p.bonus ? ` <small class="bonus">+${fmt(p.bonus)} bônus</small>` : ""}</h4><span class="lv">${brl(p.cents)}</span><button data-action="dia-pack:${p.id}" ${logged ? "" : "disabled"}>Pix ou cartão</button>${CRYPTO_OPEN ? `<button data-action="dia-usdt:${p.id}" ${logged ? "" : "disabled"}>USDT (Solana)</button>` : ""}</div>`)
    .join("")}</div>
<h3 class="boost-head"><span class="pack-art" style="background-image:url('assets/art/loja/boosts.webp')"></span>Boosts</h3><div class="tile-grid">${shopItems
    .filter((i) => i.kind !== "vip" && i.kind !== "cosmetic")
    .map((i) => `<div class="tile" title="${i.text}">${pix(i.icon, "big")}<h4>${i.name}</h4>${boostChips(i)}${i.kind === "xshare" ? `<p>${i.text}</p>` : ""}<span class="lv">${pix("fragment", "blue")} ${i.price}</span><button data-action="dia-buy:${i.id}" ${can(i.price) ? "" : "disabled"}>Ativar</button>${need(i.price)}</div>`)
    .join("")}</div>
<div class="vip-tile"><div class="shop-hero vip" style="background-image:url('assets/art/loja/vip.webp')"><h3>👑 VIP</h3></div>${vipChips}${shopItems
    .filter((i) => i.kind === "vip")
    .map((i) => `<span class="lv">${pix("fragment", "blue")} ${i.price} · 30 dias</span><button data-action="dia-buy:${i.id}" ${can(i.price) ? "" : "disabled"}>${e.vip > Date.now() ? "Renovar" : "Ser VIP"}</button>${need(i.price)}`)
    .join("")}</div>
<details class="shop-terms"><summary>📜 Regras, pagamento e reembolso</summary><ul class="founder-terms">${shopTerms.map((t) => `<li>${t}</li>`).join("")}</ul></details>${logged && w.ledger.length ? `<details><summary>Histórico</summary><ul class="ledger">${w.ledger.map((l) => `<li>${new Date(l.at).toLocaleString("pt-BR")} · ${l.type}${l.item ? " " + l.item : ""} · ${l.diamonds > 0 ? "+" : ""}${l.diamonds} diamantes</li>`).join("")}</ul></details>` : ""}</section>`;
}
import { analyzeArea } from "./analyser.js?v=2.0.0-13251ee6";
import { fishThumb } from "./art.js?v=2.0.0-13251ee6";
import { bagView } from "./bagview.js?v=2.0.0-13251ee6";

// Próximos desbloqueios pelo nível do explorador (só informa; não altera nada).
function unlocksInfo(state) {
  const lv = 1 + Math.floor(Math.sqrt(state.xp / 35));
  const next = areas.map((a, i) => [a, i]).filter(([a]) => a[1] > lv).slice(0, 3);
  return `<div class="unlock-next"><b>🔓 Próximos desbloqueios (nível do explorador ${lv})</b><ul>${next.map(([a]) => `<li>Nv ${a[1]}: mapa <b>${a[0]}</b> (novas espécies e a Essência desse mapa)</li>`).join("") || "<li>Todos os mapas abertos!</li>"}</ul><small class="muted">👑 VIP não muda a chance de captura: ele puxa os peixes sozinho e dá +20% XP/ouro.</small></div>`;
}
// Tabela de escala do equipamento: o que cada nível dá e custa, do 1 ao ${GEAR_MAX}.
function gearTable(state) {
  const fmt = (n) => num(Math.round(n));
  const L = [1, 2, 3, 5, 10, 11, 15, 20, 30, 50, 100, 200, 300, 500, 750, 1000];
  const ess = Object.entries(state.essences || {}).filter(([, v]) => v > 0);
  return `<details class="gear-scale"><summary>📈 Ver como cada nível escala (1 a ${GEAR_MAX})</summary>
  <div class="gear-how"><span class="gear-ess" aria-hidden="true"></span><p class="chips"><span>⬆ 1 → 🎯 +0,0275%</span><span>🎯 5 itens no máximo · +137,5%</span><span>🔮 1 essência a cada ${ESSENCE_EVERY} níveis</span><span>🗺 cai no mapa dela</span></p></div>
  <div class="wk-tablewrap"><table class="wk-table"><thead><tr><th>Nível</th><th>Captura (este item)</th><th>Custo da Vara p/ subir</th><th>Item de marco</th></tr></thead><tbody>${L.map((n) => { const c = gearCost(recipes[0], n); return `<tr><td>${n}</td><td>+${gearCatchPct(n).toFixed(2).replace(".", ",")}%</td><td>${n >= GEAR_MAX ? "máximo" : fmt(c.coins) + " ouro + " + fmt(c.mat) + " madeira"}</td><td>${c.essence !== null && n < GEAR_MAX ? c.essQty + "× Essência de " + areas[c.essence][0] : "—"}</td></tr>`; }).join("")}</tbody></table></div>
  ${unlocksInfo(state)}<p class="muted">🔮 ${ess.length ? ess.map(([k, v]) => `${areas[k][0]} ×${v}`).join(" · ") : "nenhuma ainda"}.</p></details>`;
}
// Mercado em abas: uma loja por vez, para não virar uma página sem fim.
export const shopUi = { tab: "vender" };
export const SHOP_TABS = [["vender", "coin", "Vender"], ["suprimentos", "bait", "Itens"], ["perolas", "pearl", "Pérolas"], ["diamantes", "gem", "Diamantes"], ["fundador", "crown", "Fundador"]];
const marketTabs = () => `<nav class="aq-tabs shop-tabs" role="tablist" aria-label="Lojas">${SHOP_TABS.map(([id, ic, n]) => `<button role="tab" aria-selected="${shopUi.tab === id}" data-action="shop-tab:${id}" class="${shopUi.tab === id ? "active" : ""}">${gi(ic, 26)}<span>${n}</span></button>`).join("")}</nav>`;
// Tarefas e Troféus também em abas. O conteúdo vem inteiro e o CSS mostra só a parte escolhida (data-on).
export const SEC_TABS = {
  activities: [["tarefas", "target", "Encomendas"], ["chefes", "sword", "Chefes"], ["copa", "trophy", "Copa"], ["varas", "hook", "Varas"]],
  achievements: [["campanha", "wave", "Campanha"], ["defesa", "guild", "Defesa"], ["cruzar", "egg", "Viveiro"], ["oficio", "backpack", "Trabalho"], ["medalhas", "medal", "Medalhas"]],
};
export const secUi = { activities: "tarefas", achievements: "campanha" };
const sections = (tab, html) => `<nav class="aq-tabs shop-tabs sec-tabs" role="tablist" aria-label="Seções">${SEC_TABS[tab].map(([id, ic, n]) => `<button role="tab" aria-selected="${secUi[tab] === id}" data-action="sec-tab:${tab}:${id}" class="${secUi[tab] === id ? "active" : ""}">${gi(ic, 26)}<span>${n}</span></button>`).join("")}</nav><div class="secs" data-on="${secUi[tab]}">${html}</div>`;
const PORT_PIC = { market: "loja/banca.webp", workshop: "oficina/bancada.webp", guild: "guilda/sede-2.webp", research: "janela/ciencia.webp", shipyard: "interiors/shipyard.webp", home: "obra/casa.webp" };
export function screenContent(ctx) {
  const { state, tab, analysisArea, catalogRegion, bagFilter, button, escape, fmt } = ctx;
  const feature = featureView(tab, state);
  if (tab === "activities") return sections(tab, bossesView(state) + feature);
  if (feature !== null) return feature;
  switch (tab) {
    case "town":
      return (
        guidanceView(state) +
        `<div class="port-grid">${buildings.map(([id, name, desc]) => `<button class="port-door" data-action="${id}" title="${desc}" style="background-image:url('assets/art/${PORT_PIC[id]}')">${id === "guild" ? gi("guild", 26) : icon(id)}<b>${name}</b></button>`).join("")}</div>`
      );
    case "fish": {
      const odds = Object.fromEntries(areaOdds(state).map((o) => [o.id, o])), pc = (x) => (x >= 0.1 ? Math.round(x * 100) : x >= 0.01 ? (x * 100).toFixed(1) : (x * 100).toFixed(2)) + "%";
      const sp = fish.filter((f) => f.area === state.area), got = sp.filter((f) => state.records[f.id]).length, RC = ["#a7b0b3", "#a7b0b3", "#3fbf6a", "#3a8ee8", "#b06cff", "#ffb020"];
      return `<div class="panel fish-panel"><div class="shop-hero painted spot-hero" style="background-image:url('${plateFor(state.area)}')"><h2>${areas[state.area][0]}</h2><span class="${state.auto ? "live" : ""}">${state.auto ? "● AO VIVO" : "⏸"}</span></div><div class="fp-head"><span class="tip" title="${areas[state.area][3]} · 👁 = chance de aparecer · 🎯 = chance de capturar quando aparece. Raridade (◆) muda a captura, não o encontro: todas as espécies do ponto aparecem com a mesma frequência, salvo técnica, alvo e isca do plano.">ⓘ</span><div class="pbar green fp-bar" title="Espécies descobertas aqui"><i style="width:${(got / Math.max(1, sp.length)) * 100}%"></i><span>📖 ${got}/${sp.length}</span></div></div><div class="sp-grid">${sp
        .map((f) => { const r = state.records[f.id]; return `<div class="sp-card ${r ? "" : "unk"}" style="--rc:${RC[f.rarity] || "#a7b0b3"}" title="${r ? f.name : "Espécie desconhecida"}"><button class="sp-open" data-action="species:${f.id}">${fishThumb(f.id, "small")}<b>${r ? f.name : "???"}</b></button><span class="sp-rar">${"◆".repeat(f.rarity)}</span>${r ? `<small>🎣 ${r.count} · ⚖ ${r.weight}</small>` : ""}<span class="sp-odds" title="Aparece em ${pc(odds[f.id]?.encounter || 0)} das tentativas. Se aparecer, captura em ${pc(odds[f.id]?.capture || 0)} (equipamento atual, sem isca).${odds[f.id]?.pull && state.wallet ? " Raro+: precisa puxar na faixa verde (VIP puxa sozinho)." : ""}"><i>👁 ${pc(odds[f.id]?.encounter || 0)}</i><i class="cap-${(odds[f.id]?.capture || 0) < 0.01 ? "low" : (odds[f.id]?.capture || 0) < 0.05 ? "mid" : "ok"}">🎯 ${pc(odds[f.id]?.capture || 0)}</i></span></div>`; })
        .join("")}</div></div>`;
    }
    case "achievements":
      return sections(tab, achievementsView(state));
    case "map": {
      const target = analysisArea ?? state.area;
      return worldMapView(state, target, level(state), analyzeArea(state, target, Math.max(Date.now(), state.last)));
    }
    case "bag":
      return bagView(state, capacity(state));
    case "catalog":
    case "research": {
      const reg = catalogRegion ?? regionOf(state.area),
        list = fish.filter((f) => regionOf(f.area) === reg),
        got = list.filter((f) => state.records[f.id]).length;
      return `<div class="panel"><div class="shop-hero painted album" style="background-image:url('${regionCover(reg * 5)}')"><h2>${regions[reg].name}</h2><span>📖 ${got}/${list.length}</span></div><h2 class="album-tags">${state.activities.golden?.length ? `<span class="tag gold-tag">✦ ${state.activities.golden.length} dourados</span>` : ""}${state.variants?.albino?.length ? ` <span class="tag gold-tag">🤍 ${state.variants.albino.length} albinos</span>` : ""}${state.variants?.encantado?.length ? ` <span class="tag gold-tag">🔮 ${state.variants.encantado.length} encantados</span>` : ""}</h2><span class="tip" title="Espécies reais (chaves GBIF). Pesos, raridade e ponto são aproximações de jogo. ${fish.filter((f) => f.nameLang === "en").length} nomes estão em inglês por falta de nome em português.">ⓘ</span><div class="pbar green" style="margin-top:6px"><i style="width:${(Object.keys(state.records).length / fish.length) * 100}%"></i><span>📖 ${Object.keys(state.records).length}/${fish.length}</span></div><div class="region-tabs">${regions
        .map((r, ri) => {
          const all = fish.filter((f) => regionOf(f.area) === ri),
            n = all.filter((f) => state.records[f.id]).length;
          return `<button data-action="catalog-region:${ri}" class="rg-card ${ri === reg ? "on" : ""} ${n === all.length ? "full" : ""}" style="background-image:url('${regionCover(ri * 5)}')"><b>${r.name}</b><small>${n === all.length ? "🏅 " : ""}${n}/${all.length}</small><i style="width:${(100 * n) / all.length}%"></i></button>`;
        })
        .join("")}</div></div><h3 class="region-title">${(() => { const m = list.reduce((a, f) => { const k = medalOf(f.id, state.records[f.id]); if (k) a[k.id]++; return a; }, { bronze: 0, prata: 0, ouro: 0 }); return `<span class="medals" title="Selos do álbum: bronze = registrada, prata = nota 60+, ouro = nota 90+">🥉 ${m.bronze} · 🥈 ${m.prata} · 🥇 ${m.ouro}</span>`; })()}</h3><div class="catalog-grid">${list
        .map((f) => {
          const r = state.records[f.id], md = medalOf(f.id, r);
          return `<div class="cat-cell ${r ? "" : "unknown"} ${md ? "medal-" + md.id : ""}"${md ? ` data-medal="${md.icon}"` : ""} title="${r ? f.name + " · " + f.scientific : "Ainda não registrada · " + areas[f.area][0]}"><button class="sp-open" data-action="species:${f.id}">${fishThumb(f.id)}<b>${r ? f.name : "???"}</b></button><small>${r ? `<i>${f.scientific}</i><br>${r.count}× · recorde ${r.weight} kg` : areas[f.area][0] + " · " + "◆".repeat(f.rarity)}</small>${r ? `<a class="source" href="${f.source}" target="_blank" rel="noreferrer" title="Registro científico" aria-label="Registro científico">🔬</a>` : ""}${(() => { const rt = speciesRoute(state, f.id); return rt.ok ? `<button class="link prep" data-action="prep-species:${f.id}" aria-label="Preparar plano para ${r ? f.name : "espécie desconhecida de " + areas[f.area][0]}">🎣 <span>Pescar</span></button>` : `<small class="lock-hint" title="${rt.reasons.join(" · ")}">${rt.reasons[0].startsWith("Pause") ? "⏸" : "🔒 " + rt.reasons[0]}</small>`; })()}</div>`;
        })
        .join("")}</div>`;
    }
    case "workshop":
      return (
        `<div class="mat-bar" title="Seus materiais"><span title="Ouro">🪙 <b>${state.coins.toLocaleString("pt-BR")}</b></span><span title="Madeira">🪵 <b>${state.materials.madeira}</b></span><span title="Metal">⛓ <b>${state.materials.metal}</b></span><span title="Fibra">🧵 <b>${state.materials.fibra}</b></span><span title="Peças">⚙ <b>${state.supplies?.parts || 0}</b></span><span title="Pontos de pesquisa">📖 <b>${state.research.points}</b></span></div><section class="panel gear-panel"><div class="ev-hero bench" style="background-image:url('assets/art/oficina/bancada.webp')"><h2>Oficina</h2><span title="Bônus de captura dos 5 itens">🎯 +${recipes.reduce((x, r) => x + gearCatchPct(state.gear[r.id]), 0).toFixed(2).replace(".", ",")}%</span></div><div class="tile-grid">${recipes
          .map((r) => {
            const n = state.gear[r.id], g = gearCost(r, n),
              cost = { coins: g.coins, [r.mat]: g.mat },
              ess = g.essence, haveE = ess === null ? 0 : state.essences?.[ess] || 0,
              ok = n < GEAR_MAX && state.coins >= cost.coins && state.materials[r.mat] >= cost[r.mat] && (ess === null || haveE >= g.essQty),
              next = Math.ceil((n + 1) / ESSENCE_EVERY) * ESSENCE_EVERY;
            return `<div class="tile gear-tile t${gearTier(n)}">${gearArt(r.id, n)}<span class="lv">Nv ${n}</span><h4>${r.name}</h4><span class="gear-tiers" title="Próxima forma: nível ${GEAR_TIERS[gearTier(n) + 1]?.min || GEAR_MAX}">${GEAR_TIERS.map((t, i) => `<i class="${i <= gearTier(n) ? "on" : ""}" title="${t.name} · ${t.min}">★</i>`).join("")}</span><small title="Chance de captura">🎯 <b>+${gearCatchPct(n).toFixed(2).replace(".", ",")}%</b> → <b class="good">+${gearCatchPct(n + 1).toFixed(2).replace(".", ",")}%</b></small><div class="gear-bar"><i style="width:${((n % ESSENCE_EVERY) / ESSENCE_EVERY) * 100}%"></i></div><small class="muted">${ess !== null ? `<span class="ess ${haveE >= g.essQty ? "ok" : ""}" title="Essência de ${areas[ess][0]}"><i></i><b>${haveE}/${g.essQty}</b> <span>${areas[ess][0]}</span></span>` : `🔮 Nv ${next}`}</small>${n >= GEAR_MAX ? '<span class="tag">Máximo</span>' : costChips(cost, state) + button("Melhorar", "craft:" + r.id, !ok)}</div>`;
          })
          .join("")}</div>${gearTable(state)}</section>` + workshopExtras(state)
      );
    case "rmt":
      return rmtView(state, ctx.online);
    case "market":
      return marketTabs() + ({
        vender: () => sellCounter(state) +
        `<button class="rmt-go" data-tab="rmt">♦ Mercado RMT · comprar e vender peixes por diamantes →</button>` +
        serverMarketView(state, ctx.online),
        perolas: () => `<section class="panel gem-shop"><div class="shop-hero painted" style="background-image:url('assets/art/loja/perolas.webp')"><h2>Loja de pérolas</h2><span title="você tem">${pix("fragment", "pearl")} ${fmt(state.wallet?.gems || 0)}</span></div><p class="chips" title="De onde vêm as pérolas"><span class="chip">⭐ <span>nível</span> +2</span><span class="chip">🐟 <span>nota S</span> +1</span><span class="chip">🏆 <span>copa</span> +5/10/20</span><span class="chip">🎯 <span>marcos</span> +3</span></p><div class="tile-grid">${gemShop.map((g) => `<div class="tile">${pix(g.icon, "big")}<h4>${g.label}</h4><span class="chip">${pix("fragment", "pearl")}${g.gems}</span>${button("Trocar", "gem-buy:" + g.id, (state.wallet?.gems || 0) < g.gems)}</div>`).join("")}</div></section>`,
        diamantes: () => diamondShop(),
        fundador: () => `<section class="panel founder-shop"><h2 title="Gostou do PlanetFish? Apoie o desenvolvimento até o lançamento oficial. Quem apoiar recebe benefícios de Fundador no lançamento.">${pix("star", "big")} Pacotes de Fundador <span class="tag">APOIO</span></h2><div class="tile-grid">${founderTiers.map((t) => { const u = supportUrl(t.id); return `<div class="tile founder"><span class="pack-art" style="background-image:url('assets/art/loja/fundador-${t.id}.webp')"></span><h4>${t.name}</h4><span class="lv">${t.price}</span><ul>${t.perks.map((p) => `<li>${p}</li>`).join("")}</ul>${u ? `<a class="btn" href="${u}" target="_blank" rel="noopener noreferrer">Apoiar (Pix ou cartão)</a>` : `<button disabled>Em breve</button>`}</div>`; }).join("")}</div><ul class="founder-terms">${supportTerms.map((t) => `<li>${t}</li>`).join("")}</ul></section>`,
        suprimentos: () => `<section class="panel shop-panel"><div class="shop-hero painted" style="background-image:url('assets/art/loja/suprimentos.webp')"><h2>Loja da Rosa</h2><span title="Ouro">${gi("coin", 18)} ${fmt(state.coins)}</span></div><div class="tile-grid"><div class="tile">${pix("racao", "big")}<h4>Ceva ×10</h4><p title="+8 pontos de chance.">🎯 +8</p><span class="lv" title="Estoque">🎒 ${state.baitStock}</span>${costChips({ coins: 20 }, state)}${button("Comprar", "buy:bait", state.coins < 20)}${button(state.useBait ? "Desativar" : "Usar ceva", "bait-toggle")}</div><div class="tile">${pix("racao", "big")}<h4>Ração ×10</h4><p title="+10 pontos e peixes maiores.">🎯 +10 · 🐋</p><span class="lv" title="Estoque">🎒 ${state.supplies.racao}</span>${costChips({ coins: 60 }, state)}${button("Comprar", "buy-bait:racao", state.coins < 60)}</div>${["madeira", "metal", "fibra"].map((m) => `<div class="tile">${pix(m, "big")}<h4><span>${m[0].toUpperCase() + m.slice(1)}</span> ×5</h4><span class="lv" title="Você tem">🎒 ${state.materials[m]}</span>${costChips({ coins: 30 }, state)}${button("Comprar", "buy:" + m, state.coins < 30)}</div>`).join("")}</div></section>`,
      }[shopUi.tab] || (() => sellCounter(state)))();
    case "guild":
      const DAY = { weight: ["⚖️", "tesouro"], count: ["🎣", "patrulha"], species: ["🐠", "resgate"] };
      const PATH = [["explorer", "🧭", "Explorador", "+15% XP de captura"], ["guardian", "🛡️", "Guardião", "soltura: 15 XP e 10 ouro"], ["artisan", "🔧", "Artesão", "+1 componente a cada 5 capturas"]];
      const PIC = {"explorer":"chegada/porto-0","guardian":"evento/piracema","artisan":"oficina/pecas","first":"cena/pescar","release":"evento/cheia","catalog":"janela/diario","craft":"oficina/forja","journey":"janela/portal","master":"lendas/santuario"};
      const pic = (id) => PIC[id] ? ` style="background-image:linear-gradient(#07181b33, #07181bf0 62%), url('assets/art/${PIC[id]}.webp')"` : "";
      const MIS = { first: "🎣", release: "🌊", catalog: "📖", craft: "🔨", journey: "🗺️", master: "👑" };
      const bar = (v, g) => `<span class="q-bar"><i style="width:${Math.min(100, (v / g) * 100).toFixed(0)}%"></i></span>`;
      return `<button class="g-door" data-action="soc-sub:guilda" style="background-image:url('assets/art/guilda/sede-3.webp')"><b>Sua guilda</b><span>${gi("guild", 24)} ▶</span></button>
        <div class="panel guild-panel"><h2 title="Três categorias gratuitas, uma recompensa por categoria por dia UTC. Capturas ausentes contam no dia em que ocorreram.">☀️ <span>Desafios do dia</span></h2><div class="day-grid">${categories.map((c) => { const v = c.value(state), got = state.tournament.claims.includes(c.id); return `<div class="day-card${got ? " got" : ""}" style="background-image:url('assets/art/missoes/${DAY[c.id]?.[1] || "patrulha"}.webp')"><b>${DAY[c.id]?.[0] || "🎯"} <span>${c.name}</span></b>${bar(v, c.goal)}<small>${v.toFixed(c.id === "weight" ? 1 : 0)} / ${c.goal} <span>${c.unit}</span></small>${button(got ? "✓" : `${gi("coin", 16)} +${c.reward}`, "tournament:" + c.id, v < c.goal || got)}</div>`; }).join("")}</div></div>
        <div class="panel"><h2 title="Escolha livremente uma especialização. A troca é gratuita; somente o caminho ativo concede seu bônus.">🌿 <span>Seu caminho</span></h2><div class="path-grid">${PATH.map(([id, ic, name, fx]) => `<button class="path pic${state.specialization === id ? " on" : ""}"${pic(id)} data-action="specialize:${id}" aria-pressed="${state.specialization === id}"><i>${ic}</i><b>${name}</b><small>${fx}</small></button>`).join("")}</div></div>
        <div class="path-grid mis">${missions.map((m) => { const v = Math.min(m.goal, m.value(state)), got = state.claims.includes(m.id); return `<div class="path pic${got ? " on" : ""}"${pic(m.id)}><i>${MIS[m.id] || "🎯"}</i><b>${m.name}</b><small>${m.text}</small>${bar(v, m.goal)}${button(got ? "✓" : `${gi("coin", 16)} +${m.reward}`, "mission:" + m.id, v < m.goal || got)}</div>`; }).join("")}</div>`;
    case "home":
      const decor = state.activities.decor,
        shown = furniture.filter((f) => decor.owned.includes(f.id) && !decor.hidden.includes(f.id)),
        fidx = (id) => furniture.findIndex((f) => f.id === id);
      return `<section class="panel house-panel"><div class="shop-hero painted" style="background-image:url('assets/art/obra/casa.webp')"><h2>Sua casa</h2><span title="Casa">🏠 ${"★".repeat(state.home)}${"☆".repeat(5 - state.home)}</span><span title="Cais">🪵 ${"★".repeat(state.dock)}${"☆".repeat(3 - state.dock)}</span></div>${pickerHtml(state, "roof", ROOF, "Cor da casa")}<div class="house-room" style="--roof:${ROOF[styleOf(state).roof][1]};background-image:url('assets/art/casa/casa-${Math.min(3, Math.ceil((state.home || 0) / 2))}.webp')">${shown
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
        .join("")}${state.activities.pet ? `<span class="pet-img in-room" style="background-position:${pets.findIndex((x) => x.id === state.activities.pet.id) * 50}% 0"></span>` : ""}<span class="house-tag">${pix("trophy")} ${state.activities.trophies.length}/${trophySlots(state)} troféus · ${decor.owned.length}/${furniture.length} móveis</span></div></section><section class="panel trophy-hall" style="background-image:linear-gradient(#0b1c1fcc, #0b1c1f66), url('assets/art/janela/museu.webp')"><h2 title="Clique numa placa da sala para retirar. ★ = seu recorde da espécie.">${pix("trophy")} Parede de troféus</h2><div class="th-row">${state.activities.trophies.map((t, i) => `<figure class="th-frame${isRecordTrophy(state, t) ? " rec" : ""}">${fishThumb(t.id)}<figcaption><b>${fish[t.id].name}</b><small>⚖ ${t.weight} kg${isRecordTrophy(state, t) ? " ★" : ""}</small></figcaption><button data-action="trophy-remove:${i}" title="Retirar da parede" aria-label="Retirar da parede">✕</button></figure>`).join("")}${state.activities.trophies.length < trophySlots(state) ? `<button class="th-frame add" data-tab="bag" title="Pendure peixes pela Mochila (ícone de troféu)">＋<small>🎒 <span>Pendurar peixe</span></small></button>` : ""}</div></section><section class="panel pet-panel"><h2>${pix("heart")} Mascote</h2>${(() => {
          const p = state.activities.pet,
            b = petBonus(state);
          if (p) {
            const i = pets.findIndex((x) => x.id === p.id),
              def = pets[i];
            return `<div class="pet-row"><span class="pet-img big" style="background-position:${i * 50}% 0"></span><div><b>${def.name}</b><p class="chips" title="${def.text}"><span class="chip">⭐ ${p.level}/${PET_MAX}</span>${b.xp > 1 ? `<span class="chip">XP ×${b.xp.toFixed(2)}</span>` : ""}${b.gold > 1 ? `<span class="chip">🪙 ×${b.gold.toFixed(2)}</span>` : ""}${b.chance ? `<span class="chip">🎯 +${(b.chance * 100).toFixed(1)}</span>` : ""}</p>${p.level >= PET_MAX ? '<span class="tag">Nível máximo</span>' : `<span class="chip">${pix("fragment", "pearl")}${petLevelCost(p.level)}</span> ` + button("🍤 <span>Alimentar</span>", "pet-level", (state.wallet?.gems || 0) < petLevelCost(p.level))}</div></div>`;
          }
          return `<div class="tile-grid pets" title="Adote um companheiro com pérolas. Ele dá bônus passivo e evolui até o nível ${PET_MAX}.">${pets.map((d, i) => `<div class="tile"><span class="pet-img" style="background-position:${i * 50}% 0"></span><h4>${d.name}</h4><p>${d.text}</p><span class="chip">${pix("fragment", "pearl")}${d.cost}</span>${button("Adotar", "pet-adopt:" + d.id, (state.wallet?.gems || 0) < d.cost)}</div>`).join("")}</div>`;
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
          ? `<section class="panel boat-style" style="--boat-hue:${BOAT[styleOf(state).boat][1]}deg"><div class="shop-hero painted yard" style="background-image:url('assets/art/obra/barco.webp')"><span class="boat-img" style="${boatStyle(state.boat)}"></span><h2>${FLAGS[styleOf(state).flag]} <span>${boats.find((b) => b.level === state.boat)?.name || "Seu barco"}</span></h2><span>${"★".repeat(state.boat)}${"☆".repeat(Math.max(0, boats.length - state.boat))}</span></div>${pickerHtml(state, "boat", BOAT, "Cor do barco")}${pickerHtml(state, "flag", FLAGS, "Bandeira")}</section>`
          : `<section class="panel boat-panel"><h2>${icon("shipyard")} Estaleiro</h2><div class="tile-grid"><div class="tile">${pix("canoe", "huge")}<h4>Canoa ribeirinha</h4><p>Abre a floresta inundada, canais e expedições.</p>${costChips({ coins: 400, madeira: 12, fibra: 6 }, state)}${button("Construir", "boat", state.coins < 400 || state.materials.madeira < 12 || state.materials.fibra < 6)}</div></div></section>`) +
        `<div style="--boat-hue:${BOAT[styleOf(state).boat][1]}deg" class="boat-tint">${boatView(state, boats)}</div>`
      );
    default:
      return "";
  }
}
