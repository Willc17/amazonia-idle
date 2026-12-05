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
<p class="muted">Cada venda de qualquer jogador baixa o preço da espécie nas próximas 24h (piso de 50%). Espécies em alta pagam +50%. Renova em ${hours}h.</p>
<h3>Em alta hoje</h3><div class="hot-list">${view.hot.map((id) => `<span class="chip hot">${fishThumb(id, "small")} ${state.records[id] ? fish[id].name : "Desconhecida " + "◆".repeat(fish[id].rarity)} <b>${pct(view.prices[id] ?? 1.5)}</b></span>`).join("")}</div>
<h3>Ofertas do dia</h3><div class="tile-grid">${view.offers.map((o) => { const left = o.limit - (view.bought[o.id] || 0); return `<div class="tile"><h4>${o.label}</h4><span class="lv">${left}/${o.limit} hoje</span><span class="chip">◉ ${fmt(o.price)}</span><button data-action="market-buy:${o.id}" ${left <= 0 || state.coins < o.price ? "disabled" : ""}>${left <= 0 ? "Esgotado" : "Comprar"}</button></div>`; }).join("")}</div>
<h3>Vender no mercado</h3>${sellable.length ? `<div class="market-sell">${sellable.map((c) => { const m = view.prices[c.id] ?? 1, price = Math.max(1, Math.round(c.value * m)); return `<div class="cap">${fishThumb(c.id, "small")}<span>${fish[c.id].name}<small>${c.weight} kg · ${pct(m)}</small></span>${gradeBadge(c.id, c.weight)}<button data-action="market-sell:${encodeURIComponent(c.uid)}">+${fmt(price)} ◉</button></div>`; }).join("")}</div>` : `<p class="muted">Nenhum peixe livre na mochila (protegidos não aparecem).</p>`}</section>`;
}

// Mercado entre jogadores (diamantes). Sem saque: diamantes não viram dinheiro.
let trade = null;
export const setTradeView = (t) => (trade = t && Array.isArray(t.listings) ? t : null);
export function playerMarketView(state, online) {
  if (!online) return "";
  if (!trade) return `<section class="panel player-market"><h2>Mercado de jogadores</h2><p class="muted">Carregando anúncios…</p></section>`;
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR"), nm = (id) => (state.records[id] ? fish[id].name : "Espécie " + "◆".repeat(fish[id].rarity));
  const free = state.bag.filter((c) => !c.protected).slice(0, 30);
  return `<section class="panel player-market"><h2>Mercado de jogadores <span class="tag">♦ DIAMANTES</span></h2>
<p class="muted">Anuncie peixes por diamantes e compre de outros jogadores. O peixe anunciado fica guardado pelo servidor até vender ou você cancelar (7 dias). Taxa de ${Math.round(trade.fee * 100)}% sobre a venda. Diamantes não podem ser sacados nem trocados por dinheiro. Você tem <b>♦ ${fmt(trade.diamonds)}</b>.</p>
<h3>À venda</h3>${trade.listings.filter((l) => !l.mine).length ? `<div class="market-sell">${trade.listings.filter((l) => !l.mine).map((l) => `<div class="cap">${fishThumb(l.fish, "small")}<span>${nm(l.fish)}<small>${l.weight} kg · nota ${l.grade} · por ${l.seller}</small></span><button data-action="trade-buy:${l.id}~${l.price}" ${trade.diamonds < l.price ? "disabled" : ""}>♦ ${fmt(l.price)}</button></div>`).join("")}</div>` : '<p class="muted">Nenhum anúncio de outros jogadores agora.</p>'}
<h3>Seus anúncios</h3>${trade.mine.length ? `<div class="market-sell">${trade.mine.map((l) => `<div class="cap">${fishThumb(l.fish, "small")}<span>${nm(l.fish)}<small>♦ ${fmt(l.price)}${l.expired ? " · expirado" : ""}</small></span><button data-action="trade-cancel:${l.id}">Cancelar</button></div>`).join("")}</div>` : '<p class="muted">Você não tem anúncios.</p>'}
<h3>Anunciar</h3>${free.length ? `<div class="market-sell">${free.map((c) => `<div class="cap">${fishThumb(c.id, "small")}<span>${fish[c.id].name}<small>${c.weight} kg</small></span>${gradeBadge(c.id, c.weight)}<input type="number" min="1" max="100000" step="1" id="tp-${encodeURIComponent(c.uid)}" aria-label="Preço em diamantes" placeholder="♦"><button data-action="trade-list:${encodeURIComponent(c.uid)}">Anunciar</button></div>`).join("")}</div>` : '<p class="muted">Nenhum peixe livre na mochila (protegidos não podem ser anunciados).</p>'}</section>`;
}

// Saque: só diamantes ganhos vendendo no mercado; revisão manual; desligado até o dono abrir.
let wd = null;
export const setWithdrawView = (w) => (wd = w && typeof w.earned === "number" ? w : null);
export function withdrawView(online) {
  if (!online || !wd) return "";
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
  const reqs = wd.requests.length ? `<ul class="wd-list">${wd.requests.map((r) => `<li>${fmt(r.diamonds)} ♦ → ${r.usdt} USDT · <b>${r.status}</b>${r.txid ? ` · <a href="https://solscan.io/tx/${encodeURIComponent(r.txid)}" target="_blank" rel="noopener noreferrer">transação</a>` : ""}</li>`).join("")}</ul>` : "";
  if (!wd.enabled) return `<section class="panel withdraw"><h3>Saque de diamantes</h3><p class="muted">Ainda não disponível. Diamantes ganhos vendendo no mercado de jogadores: <b>♦ ${fmt(wd.earned)}</b>. Diamantes comprados não podem ser sacados.</p>${reqs}</section>`;
  const blocked = wd.locked ? "Conta bloqueada para saques." : wd.kyc !== "verificado" ? "Verificação de identidade pendente: fale com o suporte para liberar saques." : "";
  return `<section class="panel withdraw"><h3>Saque de diamantes (USDT · Solana)</h3><p class="muted">Só diamantes ganhos vendendo no mercado de jogadores podem ser sacados (♦ ${fmt(wd.earned)} disponíveis). Cotação: 1 ♦ = ${wd.rate} USDT. Mínimo ${wd.min} ♦. Cada pedido passa por análise manual. Envio para endereço errado não tem volta.</p>${blocked ? `<p class="notice">${blocked}</p>` : `<p><label>Diamantes <input id="wd-amount" type="number" min="${wd.min}" max="${wd.earned}" step="1"></label> <label>Endereço Solana (USDT) <input id="wd-address" maxlength="44" autocomplete="off" spellcheck="false"></label> <button data-action="dia-withdraw" ${wd.earned < wd.min ? "disabled" : ""}>Pedir saque</button></p>`}${reqs}</section>`;
}
