import * as C from "./companions.js?v=2.0.0-97976ccc";
import { areas } from "./data.js?v=2.0.0-97976ccc";
import { bagNota, MARKET_NOTA } from "./aquarium.js?v=2.0.0-97976ccc";
// Tela do mercado do servidor (modo online). Só exibe; preços e limites vêm do servidor.
import { fish } from "./data.js?v=2.0.0-97976ccc";
import { fishThumb } from "./art.js?v=2.0.0-97976ccc";
import { loginGate } from "./gameicons.js?v=2.0.0-97976ccc";
import { isGuest } from "./cloud.js?v=2.0.0-97976ccc";
import { gradeBadge } from "./quality.js?v=2.0.0-97976ccc";

let view = null;
export const setServerMarket = (m) => (view = m && Array.isArray(m.offers) ? m : null);
const pct = (m) => (m === 1 ? "preço normal" : (m > 1 ? "+" : "−") + Math.round(Math.abs(m - 1) * 100) + "%");

export function serverMarketView(state, online) {
  if (!online) return `<section class="panel server-market"><h2>Mercado do servidor <span class="tag">ONLINE</span></h2><p class="muted">Preços que mudam com as vendas de todos os jogadores e ofertas do dia. Disponível no modo online (Salvar e opções → Jogar online).</p></section>`;
  if (!view) return `<section class="panel server-market"><h2>Mercado do servidor</h2><p class="muted">Carregando preços…</p></section>`;
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
  const hours = Math.max(0, Math.ceil((view.nextDay - Date.now()) / 3600000));
  const sellable = state.bag.filter((c) => !c.protected).slice(0, 40);
  return `<section class="panel server-market"><h2>Mercado do servidor <span class="tag">ONLINE</span></h2>
<p class="muted" title="Cada venda de qualquer jogador baixa o preço da espécie por 24h (piso 50%). Em alta: +50%."><span class="chip">⏳ ${hours}h</span> <span class="chip">🔥 +50%</span> <span class="chip">↓ 50%</span></p>
<h3>Em alta hoje</h3><div class="hot-list">${view.hot.map((id) => `<span class="chip hot">${fishThumb(id, "small")} ${state.records[id] ? fish[id].name : "Desconhecida " + "◆".repeat(fish[id].rarity)} <b>${pct(view.prices[id] ?? 1.5)}</b></span>`).join("")}</div>
<h3>Ofertas do dia</h3><div class="tile-grid">${view.offers.map((o) => { const left = o.limit - (view.bought[o.id] || 0); return `<div class="tile"><h4>${o.label}</h4><span class="lv">${left}/${o.limit} hoje</span><span class="chip">◉ ${fmt(o.price)}</span><button data-action="market-buy:${o.id}" ${left <= 0 || state.coins < o.price ? "disabled" : ""}>${left <= 0 ? "Esgotado" : "Comprar"}</button></div>`; }).join("")}</div>
<h3>Vender no mercado</h3>${sellable.length ? `<div class="market-sell">${sellable.map((c) => { const m = view.prices[c.id] ?? 1, price = Math.max(1, Math.round(c.value * m)); return `<div class="cap">${fishThumb(c.id, "small")}<span>${fish[c.id].name}<small>${c.weight} kg · ${pct(m)}</small></span>${gradeBadge(c.id, c.weight)}<button data-action="market-sell:${encodeURIComponent(c.uid)}">+${fmt(price)} ◉</button></div>`; }).join("")}</div>` : `<p class="muted">Nenhum peixe livre na mochila (protegidos não aparecem).</p>`}</section>`;
}

// Mercado entre jogadores (diamantes). Sem saque: diamantes não viram dinheiro.
let trade = null;
const tankTile = (l) => `<span class="tank-mini" style="--tc:${["#a7b0b3","#3fbf6a","#3a8ee8","#b06cff","#ffb020"][l.tank.r]}">🐠<b>${Math.round(l.tank.share * 100)}%</b></span>`;
const tankName = (l) => `Aquário ${l.tank.name} #${String(l.tank.n).padStart(6, "0")}`;
export const setTradeView = (t) => (trade = t && Array.isArray(t.listings) ? t : null);
let mf = null;
export const setMarketFocus = (v) => (mf = v);
export function playerMarketView(state, online) {
  if (!online) return "";
  if (!trade) return `<section class="panel player-market"><h2>Mercado de jogadores</h2><p class="muted">Carregando anúncios…</p></section>`;
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR"), nm = (id) => (state.records[id] ? fish[id].name : "Espécie " + "◆".repeat(fish[id].rarity));
  const fid = mf?.id || state.bag.find((c) => c.uid === mf?.uid)?.id;
  const free = state.bag.filter((c) => !c.protected).sort((x, y) => (y.uid === mf?.uid) - (x.uid === mf?.uid) || (y.id === fid) - (x.id === fid)).slice(0, 30);
  const sale = trade.listings.filter((l) => !l.mine).sort((x, y) => (y.fish === fid) - (x.fish === fid));
  return `<section class="panel player-market"><h2 id="mkt-rmt">♦ Mercado de jogadores</h2>${fid ? `<p class="mk-focus">🔍 ${state.records[fid] ? fish[fid].name : ""} <button data-action="mkt-like:">✕</button></p>` : ""}
<p class="muted" title="O anúncio fica guardado pelo servidor até vender ou cancelar (7 dias). Diamantes não são sacáveis."><span class="chip">♦ ${fmt(trade.diamonds)}</span> <span class="chip">${Math.round(trade.fee * 100)}%</span> <span class="chip">⏳ 7d</span></p>
<h3>À venda</h3>${sale.length ? `<div class="market-sell">${sale.map((l) => `<div class="cap ${l.fish === fid ? "mk-hl" : ""}">${l.kind === "tank" ? tankTile(l) : fishThumb(l.fish, "small")}<span>${l.kind === "tank" ? tankName(l) : nm(l.fish)}<small>${l.kind === "tank" ? `${Math.round(l.tank.share * 100)}% do XP · ${l.tank.slots} posto(s)` : `${l.weight} kg · nota ${l.grade}`} · por ${l.seller}</small></span><button data-action="trade-buy:${l.id}~${l.price}" ${trade.diamonds < l.price ? "disabled" : ""}>♦ ${fmt(l.price)}</button></div>`).join("")}</div>` : '<p class="muted">Nenhum anúncio de outros jogadores agora.</p>'}
<h3>Seus anúncios</h3>${trade.mine.length ? `<div class="market-sell">${trade.mine.map((l) => `<div class="cap">${l.kind === "tank" ? tankTile(l) : fishThumb(l.fish, "small")}<span>${l.kind === "tank" ? tankName(l) : nm(l.fish)}<small>♦ ${fmt(l.price)}${l.expired ? " · expirado" : ""}</small></span><button data-action="trade-cancel:${l.id}">Cancelar</button></div>`).join("")}</div>` : '<p class="muted">Você não tem anúncios.</p>'}
<h3>Anunciar</h3>${free.length ? `<div class="market-sell">${free.map((c) => `<div class="cap ${c.uid === mf?.uid ? "mk-hl" : ""}">${fishThumb(c.id, "small")}<span>${fish[c.id].name}<small>${c.weight} kg</small></span>${gradeBadge(c.id, c.weight)}<input type="number" min="1" max="100000" step="1" id="tp-${encodeURIComponent(c.uid)}" aria-label="Preço em diamantes" placeholder="💠"><button data-action="trade-list:${encodeURIComponent(c.uid)}">Anunciar</button></div>`).join("")}</div>` : '<p class="muted">Nenhum peixe livre na mochila (protegidos não podem ser anunciados).</p>'}</section>`;
}

// Saque: só diamantes ganhos vendendo no mercado; revisão manual; desligado até o dono abrir.
let wd = null;
export const setWithdrawView = (w) => (wd = w && typeof w.earned === "number" ? w : null);
export function withdrawView(online) {
  if (!online || !wd) return "";
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR"), brl = (c) => "R$ " + fmt(c / 100);
  const fee = wd.fee || 0, inv = wd.invested || 0, minInv = wd.minInvest || 0;
  const reqs = wd.requests.length ? `<details class="wd-box" open><summary>Meus saques</summary><ul class="wd-list">${wd.requests.map((r) => `<li>${fmt(r.diamonds)} ♦ → ${r.usdt} USDT · <b>${r.status}</b>${r.txid ? ` · <a href="https://solscan.io/tx/${encodeURIComponent(r.txid)}" target="_blank" rel="noopener noreferrer">ver transação</a>` : ""}</li>`).join("")}</ul></details>` : "";
  const steps = [
    [wd.adult !== false, "Ter 18 anos ou mais (data de nascimento no perfil)"],
    [inv >= minInv, `Ter investido ${brl(minInv)} na loja (você: ${brl(inv)})`],
    [wd.kyc === "verificado", wd.kyc === "verificado" ? "Identidade verificada" : wd.kyc === "em análise" ? "Identidade em análise pelo suporte ⏳" : 'Identidade verificada <span class="kyc-ask"><input id="kyc-name" maxlength="80" placeholder="Nome completo" aria-label="Nome completo"><button data-action="dia-kyc">🪪 Pedir verificação</button></span>'],
    [wd.earned >= wd.min, `Ter ${fmt(wd.min)} ♦ ganhos vendendo a outros jogadores (você: ${fmt(wd.earned)} ♦)`],
    [!wd.locked, "Conta sem bloqueio"],
  ];
  const ready = wd.enabled && steps.every(([ok]) => ok);
  const head = `<div class="wd-head"><h3>Saque: diamantes para USDT</h3><span class="wd-bal">♦ ${fmt(wd.earned)} <small>sacáveis</small></span></div>`;
  const checklist = `<ol class="wd-steps">${steps.map(([ok, t]) => `<li class="${ok ? "ok" : ""}">${ok ? "✓" : "○"} ${t}</li>`).join("")}</ol>`;
  const warn = `<div class="wd-warn"><b>Antes de mexer com dinheiro de verdade:</b> só diamantes <b>ganhos vendendo no mercado</b> podem ser sacados; diamantes comprados não. O pagamento sai em <b>USDT na rede Solana</b>, depois de análise manual (até 2 dias úteis). Endereço errado = dinheiro perdido: transferência em blockchain não pode ser desfeita. Não arbitramos acordos feitos fora do mercado do jogo.</div>`;
  if (!wd.enabled) return `<section class="panel withdraw">${head}<p class="notice">Saques ainda não estão abertos. Requisitos quando abrirem:</p>${checklist}${warn}${reqs}</section>`;
  const calc = ready ? `<div class="wd-calc" data-rate="${wd.rate}" data-fee="${fee}"><label>Você saca <input id="wd-amount" type="number" min="${wd.min}" max="${wd.earned}" step="1" value="${wd.min}"> ♦</label><span class="wd-arrow">↓</span><div class="wd-out">Você recebe <b id="wd-out">${(Math.floor(wd.min * wd.rate * (1 - fee) * 100) / 100).toFixed(2)}</b> USDT <small>(1 ♦ = ${wd.rate} USDT · taxa ${Math.round(fee * 100)}%)</small></div>
    <label>Endereço da sua carteira Solana (USDT) <input id="wd-address" maxlength="44" autocomplete="off" spellcheck="false" placeholder="ex.: 7EcD…FLtV"></label>
    <button class="primary big" data-action="dia-withdraw">Pedir saque</button></div>` : `<p class="notice">Complete os requisitos acima para liberar o saque.</p>`;
  return `<section class="panel withdraw">${head}${checklist}${calc}${warn}${reqs}</section>`;
}

// Aba RMT: vitrine própria do mercado de jogadores (diamantes), com filtros à esquerda e cards.
export const rmtUi = { card: "", soon: "", view: "sale", kind: "all", sort: "price", q: "", shiny: false, mega: false, nota3: false, pick: false };
export function rmtSet(k, v) {
  if (k === "view" || k === "kind" || k === "sort") rmtUi[k] = v;
  else if (k === "flag") rmtUi[v] = !rmtUi[v];
  else if (k === "pick") rmtUi.pick = v === "1";
  else if (k === "card") rmtUi.card = v || "";
  else if (k === "soon") rmtUi.soon = v || "";
  else if (k === "reset") Object.assign(rmtUi, { kind: "all", sort: "price", q: "", shiny: false, mega: false, nota3: false });
  if (k !== "pick") rmtUi.pick = false;
  if (k !== "card") rmtUi.card = "";
  if (k !== "soon") rmtUi.soon = "";
}
const elChip = (id) => { const e = C.ELEMENTS[C.fishElement(id)]; return e ? `<span class="rmt-el" style="--elc:${e.color}">${e.name}</span>` : ""; };
const RAR = ["", "Comum", "Incomum", "Rara", "Épica", "Lendária", "Mítica"];
let curState = null;
function cardModal() {
  if (!rmtUi.card || !trade) return "";
  const l = [...trade.listings, ...trade.mine].find((x) => x.id === rmtUi.card);
  if (!l || l.kind === "tank") return "";
  const f = fish[l.fish], c = l.companion, known = curState?.records?.[l.fish];
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
  const ph = c ? ["Alevino", "Juvenil", "Adulto", "Ancestral", "Mega"].indexOf(c.phase) : 0;
  const tier = c ? C.notaTier(c.nota) : null;
  const ST = ["Vida", "Mordida", "Escama", "Instinto", "Fôlego", "Nado"];
  const stats = c?.stats ? (Array.isArray(c.stats) ? c.stats : Object.values(c.stats)) : [];
  const desc = `${known ? "<i>" + f.scientific + "</i> · " : ""}${RAR[f.rarity] || ""} · nativo de ${areas[f.area]?.[0] || "?"} · até ${f.max} kg.`;
  return `<div class="rmt-modal" role="dialog"><div class="rmt-mbox rmt-ficha ${c?.special ? "sh" : ""}"><div class="rmt-mh"><b>📄 ${known ? f.name : "Espécie " + "◆".repeat(f.rarity)}</b><button data-action="rmt-card:" aria-label="Fechar">✕</button></div>
<div class="rf-top"><div class="rf-art">${fishThumb(l.fish, "evo evo-" + Math.max(0, ph) + (c?.special ? " shiny" : ""))}${c?.special ? '<span class="rmt-shy">✦</span>' : ""}</div>
<div class="rf-info">${elChip(l.fish)}<p class="rf-desc">${desc}</p>${c ? `<div class="rf-nota" style="color:${tier.color}">N <b>${c.nota.toFixed(2)}</b> <small>${tier.name}</small></div>` : ""}
<div class="rmt-ch">${c ? `<i>🌱 ${c.phase}</i><i>⭐ Nv ${c.lv}</i><i>💎 ${C.PURITY[c.purity]?.name || "P" + c.purity}</i><i>⚔ ${fmt(c.power)}</i>${c.special ? "<i>✦ Brilhante</i>" : ""}` : `<i>⚖ ${l.weight} kg</i>${l.grade ? `<i>${l.grade}</i>` : ""}<i>🎒 da mochila</i>`}</div></div></div>
${stats.length ? `<div class="rf-stats">${stats.slice(0, 6).map((v, i) => `<div><small>${ST[i]}</small><span><i style="width:${Math.min(100, (v / Math.max(...stats)) * 100)}%"></i></span><b>${fmt(v)}</b></div>`).join("")}</div>` : ""}
<div class="rf-foot"><span>💠 <b>${fmt(l.price)}</b> <small>${l.seller ? "de " + l.seller : ""}</small></span>${l.mine ? `<button class="rmt-del" data-action="trade-cancel:${l.id}">✕ Remover</button>` : `<button class="rmt-buy" data-action="trade-buy:${l.id}~${l.price}" ${trade.diamonds < l.price ? "disabled" : ""}>Comprar</button>`}</div></div></div>`;
}
function soonModal() {
  if (!rmtUi.soon) return "";
  const dep = rmtUi.soon === "dep", open = dep ? !!wd?.deposit : !!wd?.enabled;
  const flow = `<div class="rs-flow">${dep ? '<span>🪙 USDT<small>rede Solana</small></span><b>→</b><span>💠 RMT<small>saldo do mercado</small></span>' : '<span>💠 RMT<small>ganho vendendo</small></span><b>→</b><span>🪙 USDT<small>rede Solana</small></span>'}</div>`;
  const head = `<div class="rmt-mh"><b>${dep ? "⬇ Depósito" : "⬆ Saque"}${open ? "" : ' <span class="rmt-badge">EM BREVE</span>'}</b><button data-action="rmt-soon:" aria-label="Fechar">✕</button></div>`;
  let body;
  if (dep && open) {
    const rate = wd.rate || 1, min = wd.depositMin || 5;
    body = `<ul class="rs-list"><li>💠 1 USDT = <b>${Math.floor(1 / rate).toLocaleString("pt-BR")}</b> RMT</li><li>🔞 Só maiores de 18</li><li>⚡ Entra sozinho quando a rede confirmar</li></ul>
<label class="rs-in">🪙 <input id="dep-usdt" type="number" min="${min}" max="${wd.depositMax || 500}" step="1" value="${min}" inputmode="numeric" aria-label="Valor em USDT"> USDT</label>
<button class="rmt-buy primary" data-action="dia-rmtdep">⬇ Depositar</button><p class="muted">Pix/cartão compram só diamantes da loja, que não valem no RMT.</p>`;
  } else if (!dep && open) {
    body = withdrawView(true).replace('<section class="panel withdraw">', '<div class="withdraw in-modal">').replace(/<\/section>$/, "</div>");
  } else {
    body = `<ul class="rs-list">${dep ? "<li>💠 RMT só entra por depósito em USDT.</li><li>🛒 Pix/cartão compram só os diamantes da loja.</li>" : "<li>✔ Saque só de RMT ganho vendendo.</li><li>🪪 Identidade verificada · 18+.</li><li>⏳ Análise manual.</li>"}</ul><button class="rmt-buy" disabled>🔒 Em breve</button>`;
  }
  return `<div class="rmt-modal" role="dialog"><div class="rmt-mbox rmt-soon">${head}${flow}${body}</div></div>`;
}
export function rmtView(state, online) {
  curState = state;
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR"), nm = (id) => (state.records[id] ? fish[id].name : "Espécie " + "◆".repeat(fish[id].rarity));
  if (!online) return loginGate("♦ Mercado RMT", [["fish", "venda"], ["gem", "compre"], ["friends", "jogadores"]], "lendas/mercado");
  if (isGuest()) return loginGate("♦ Mercado RMT", [["fish", "venda"], ["gem", "compre"], ["friends", "jogadores"]], "lendas/mercado", "Criar conta");
  if (!trade) return `<section class="panel rmt"><h2>♦ Mercado RMT</h2><p class="muted">⏳</p></section>`;
  const U = rmtUi, fid = mf?.id || state.bag.find((c) => c.uid === mf?.uid)?.id;
  const kindOf = (l) => (l.kind === "tank" ? "tank" : l.companion ? "companion" : "fish");
  const q = U.q.trim().toLowerCase();
  let list = (U.view === "mine" ? trade.mine : trade.listings.filter((l) => !l.mine)).filter((l) =>
    (U.kind === "all" || kindOf(l) === U.kind) &&
    (!q || (l.kind === "tank" ? tankName(l) : nm(l.fish)).toLowerCase().includes(q)) &&
    (!U.shiny || l.companion?.special) && (!U.mega || l.companion?.phase === "Mega") &&
    (!U.nota3 || (l.companion?.nota ?? l.grade ?? 0) >= 3));
  const nota = (l) => l.companion?.nota ?? 0;
  list = list.sort((a, b) => (fid ? (b.fish === fid) - (a.fish === fid) : 0) || (U.sort === "price-d" ? b.price - a.price : U.sort === "nota" ? nota(b) - nota(a) : U.sort === "new" ? (b.created || 0) - (a.created || 0) : a.price - b.price));
  const side = (k, v, ic, label, n) => `<button class="rmt-f ${U[k] === v ? "on" : ""}" data-action="rmt-${k}:${v}">${ic} ${label}${n !== undefined ? `<i>${n}</i>` : ""}</button>`;
  const flag = (f, ic, label) => `<button class="rmt-f ${U[f] ? "on" : ""}" data-action="rmt-flag:${f}">${ic} ${label}</button>`;
  const others = trade.listings.filter((l) => !l.mine);
  const card = (l) => {
    const c = l.companion, isT = l.kind === "tank";
    const art = isT ? tankTile(l) : fishThumb(l.fish, c ? "evo evo-" + (["Alevino", "Juvenil", "Adulto", "Ancestral", "Mega"].indexOf(c.phase) | 0) + (c.special ? " shiny" : "") : "");
    const days = l.created ? Math.max(0, Math.floor((Date.now() - l.created) / 864e5)) : 0;
    const chips = isT ? `<i>⚡ ${Math.round(l.tank.share * 100)}%</i><i>👥 ${l.tank.slots}</i>` : c ? `<i class="n">N ${c.nota.toFixed(2)}</i><i>P${c.purity}</i><i>⚔ ${fmt(c.power)}</i>` : `<i>⚖ ${l.weight} kg</i>${l.grade ? `<i class="n">${l.grade}</i>` : ""}`;
    const act = l.mine ? `<button class="rmt-del" data-action="trade-cancel:${l.id}">✕ Remover</button>` : `<button class="rmt-buy" data-action="trade-buy:${l.id}~${l.price}" ${trade.diamonds < l.price ? "disabled" : ""}>Comprar</button>`;
    return `<div class="rmt-card ${l.fish === fid ? "mk-hl" : ""} ${c?.special ? "sh" : ""}"><div class="rmt-art">${art}<span class="rmt-age" title="Há quantos dias foi anunciado">${days ? `🕒 ${days}d` : "🆕"}${l.expired ? " ✕" : ""}</span>${c?.special ? '<span class="rmt-shy">✦</span>' : ""}</div>
<b class="rmt-nm">${isT ? tankName(l) : nm(l.fish)}</b>${isT ? "" : elChip(l.fish)}${c ? `<small class="rmt-ph">${c.phase} · Nv ${c.lv}</small>` : ""}<div class="rmt-ch">${chips}</div>
${isT ? "" : `<button class="rmt-see" data-action="rmt-card:${l.id}">📄 Ver ficha</button>`}<div class="rmt-pr">💠 <b>${fmt(l.price)}</b><small>${l.seller ? "de " + l.seller : ""}</small></div>${act}</div>`;
  };
  const free = state.bag.filter((c) => !c.protected).map((c) => ({ c, n: bagNota(c) })).filter((x) => x.n >= MARKET_NOTA).sort((x, y) => (y.c.uid === mf?.uid) - (x.c.uid === mf?.uid) || y.n - x.n).slice(0, 40);
  const pick = U.pick || mf?.uid ? `<div class="rmt-modal" role="dialog"><div class="rmt-mbox"><div class="rmt-mh"><b>＋ Novo anúncio</b><button data-action="rmt-pick:0" aria-label="Fechar">✕</button></div>
<p class="muted">📈 só nota ${MARKET_NOTA}+ · 🐟 Mochila → preço em 💠 → Anunciar · taxa ${Math.round(trade.fee * 100)}% · ⏳ 7d</p>
<div class="rmt-sel">${free.length ? free.map(({ c, n }) => `<div class="rmt-row ${c.uid === mf?.uid ? "mk-hl" : ""}">${fishThumb(c.id, "small")}<span><b>${fish[c.id].name}</b><small>⚖ ${c.weight} kg</small></span><i class="rmt-n">N ${n.toFixed(2)}</i><input type="number" min="1" max="100000" step="1" id="tp-${encodeURIComponent(c.uid)}" aria-label="Preço em diamantes" placeholder="♦"><button class="rmt-buy" data-action="trade-list:${encodeURIComponent(c.uid)}">Anunciar</button></div>`).join("") : `<p class="muted">🎒 Nenhum peixe com nota ${MARKET_NOTA}+ na mochila.</p>`}</div>
<p class="muted">🐠 Peixes da Equipe: abra a ficha na Equipe → ♦ Anunciar.</p></div></div>` : "";
  return `<section class="panel rmt">
<div class="rmt-top"><h2>♦ Mercado RMT</h2><input id="rmt-q" data-rmt="q" value="${U.q.replace(/"/g, "&quot;")}" placeholder="🔍 buscar peixe…" aria-label="Buscar"><button class="rmt-new" data-action="rmt-pick:1">＋ Anunciar</button><button class="rmt-tab ${U.view === "sale" ? "on" : ""}" data-action="rmt-view:sale">🛒 À venda <i>${others.length}</i></button><button class="rmt-tab ${U.view === "mine" ? "on" : ""}" data-action="rmt-view:mine">📋 Meus <i>${trade.mine.length}</i></button><span class="rmt-bal" title="Saldo RMT (separado dos diamantes da loja)">💠 <b>${fmt(trade.diamonds)}</b> <small>RMT</small></span><button class="rmt-tab rmt-dep" data-action="rmt-soon:dep">⬇ Depósito</button><button class="rmt-tab rmt-wd" data-action="rmt-soon:wd">⬆ Saque</button><button class="rmt-tab" data-action="trade-refresh" title="Atualizar">⟳</button></div>
<div class="rmt-body"><aside class="rmt-side">
<small>TIPO</small>${side("kind", "all", "🌐", "Todos")}${side("kind", "fish", "🐟", "Peixes")}${side("kind", "companion", "⭐", "Equipe")}${side("kind", "tank", "🏺", "Aquários")}
<small>RARIDADE</small>${flag("shiny", "✦", "Só brilhante")}${flag("mega", "👑", "Só Mega")}${flag("nota3", "📈", "Nota 3+")}
<small>ORDEM</small>${side("sort", "price", "⬆", "Menor preço")}${side("sort", "price-d", "⬇", "Maior preço")}${side("sort", "nota", "★", "Maior nota")}${side("sort", "new", "🆕", "Mais novos")}
<button class="rmt-f" data-action="rmt-reset:1">⟲ Limpar</button></aside>
${cardModal()}${soonModal()}<div class="rmt-grid">${list.length ? list.map(card).join("") : `<p class="muted rmt-empty">${U.view === "mine" ? "📋 Nenhum anúncio seu." : "🛒 Nada à venda com esses filtros."}</p>`}</div></div>${pick}</section>`;
}
