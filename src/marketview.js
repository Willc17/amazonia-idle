// Tela do mercado do servidor (modo online). Só exibe; preços e limites vêm do servidor.
import { fish } from "./data.js";
import { fishThumb } from "./art.js";
import { gradeBadge } from "./quality.js";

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
<h3>Anunciar</h3>${free.length ? `<div class="market-sell">${free.map((c) => `<div class="cap ${c.uid === mf?.uid ? "mk-hl" : ""}">${fishThumb(c.id, "small")}<span>${fish[c.id].name}<small>${c.weight} kg</small></span>${gradeBadge(c.id, c.weight)}<input type="number" min="1" max="100000" step="1" id="tp-${encodeURIComponent(c.uid)}" aria-label="Preço em diamantes" placeholder="♦"><button data-action="trade-list:${encodeURIComponent(c.uid)}">Anunciar</button></div>`).join("")}</div>` : '<p class="muted">Nenhum peixe livre na mochila (protegidos não podem ser anunciados).</p>'}</section>`;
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
    [wd.kyc === "verificado", "Identidade verificada pelo suporte"],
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
