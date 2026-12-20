import { gi } from "./gameicons.js";
import { sceneBanner } from "./scenes.js";
// Janela "Comunidade": passe diário, Vote & Ganhe, ranking, perfil/vitrine, amigos, chat, guilda,
// torneios e mercado de itens. Só desenha; dados vêm de soc.data (preenchido por app.js).
import { fish, areas } from "./data.js";
import * as C from "./companions.js";
import * as A from "./aquarium.js";
import { PASS_REWARDS, passStatus, describeReward } from "./features.js";
import { cosmetic } from "./cosmetics.js";
import { ITEM_IC } from "./aquaui.js";
import { fishThumb } from "./art.js";
import { stickerBar, stickerOf, stickerOr } from "./stickers.js";

export const IDLEHUB_URL = "https://idlehub.io/votar/planetfish-io"; // + ?jogador=NICK
export const soc = { sub: "passe", data: {}, rank: "level", chat: "mundo", dmWith: "", itemSel: "", itemF: "todos", profile: "" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => Math.round(n || 0).toLocaleString("pt-BR");
const when = (t) => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const left = (ms) => (ms <= 0 ? "agora" : Math.floor(ms / 3600000) + "h " + Math.floor((ms % 3600000) / 60000) + "m");
const SOC_IC = { passe: "pass", votar: "vote", chefe: "sword", ranking: "ranking", perfil: "profile", amigos: "friends", chat: "chat", guilda: "guild", torneios: "medal", itens: "box" };
export const SUBS = [
  ["passe", "Passe"], ["votar", "Vote & Ganhe"], ["ranking", "Ranking"], ["perfil", "Ficha"], ["chefe", "Chefe"], ["amigos", "Amigos"],
  ["chat", "Chat"], ["guilda", "Guilda"], ["torneios", "Torneios"], ["itens", "Mercado de itens"],
];
// Quais dados cada sub-aba precisa buscar no servidor.
export const NEEDS = { votar: ["vote"], chefe: ["wboss"], ranking: ["ranking"], perfil: ["profile"], amigos: ["friends"], chat: ["chat"], guilda: ["guild"], torneios: ["tourney"], itens: ["items"] };

// Prêmio em ícones; o texto completo fica no título.
const short = (n) => (n >= 1e6 ? n / 1e6 + "M" : n >= 1000 ? (n / 1000).toLocaleString("pt-BR") + "k" : n);
export function rewardIcons(r) {
  const it = [];
  if (r.coins) it.push(["coin", r.coins]);
  if (r.gems) it.push(["pearl", r.gems]);
  if (r.mat) it.push(["wood", r.mat]);
  if (r.scales) it.push(["scale", r.scales]);
  for (const [k, n] of Object.entries(r.items || {})) it.push([ITEM_IC[k] || "box", n]);
  return `<span class="rw" title="${esc(describeReward(r))}" aria-label="${esc(describeReward(r))}">${it.map(([ic, n]) => `<i>${gi(ic, 22)}${short(n)}</i>`).join("")}</span>`;
}
function passTab(s, vip) {
  const st = passStatus(s, Date.now());
  const tomorrow = Date.parse(st.today + "T00:00:00Z") + 86400000 - Date.now();
  return `<section class="pass"><div class="shop-hero pass-hero" style="background-image:url('assets/art/loja/passe.webp')"><div class="pass-day"><small>DIA</small><b>${st.next}</b><small>de 30</small></div><span title="Sequência: zera se você pular um dia">🔥 ${st.streak}</span><span title="Resgates no total">🎁 ${st.count}</span>${st.claimedToday ? `<span title="Próximo dia">⏳ ${left(tomorrow)}</span>` : `<button class="big" data-action="pass">🎁 Resgatar dia ${st.next}</button>`}</div>
    <div class="pass-key"><span>🎁 Grátis</span><span class="prem">👑 VIP ${vip ? "✓" : "🔒"}</span><span>🔥 Pulou um dia, zera</span></div>
    <div class="pass-days">${PASS_REWARDS.map((r) => {
      const done = r.day < st.next || (st.claimedToday && r.day === st.next), today = r.day === st.next;
      return `<div class="pd${done ? " done" : ""}${today ? " today" : ""}${r.big ? " big" : ""}"><b class="pd-n">${done ? "✓" : r.day}</b>${rewardIcons(r.free)}<div class="pd-vip">👑 ${rewardIcons(r.premium)}</div></div>`;
    }).join("")}</div></section>`;
}
function voteTab(d, me) {
  return `<section><div class="vote-steps"><span>${gi("vote", 44)}<b>1 voto por dia</b></span><i>›</i><span class="${d?.toNext === 1 ? "on" : ""}">${gi("vote", 34)}${gi("vote", 34)}<b>2 votos</b></span><i>›</i><span>${gi("gem", 44)}<b>1 diamante</b></span></div>
    ${d ? (d.next > Date.now() ? `<p class="chips"><span class="chip" title="Próximo voto">⏳ ${left(d.next - Date.now())}</span></p>` : "") : "<p class='muted'>Entre na conta para ver seus votos.</p>"}
    ${IDLEHUB_URL ? `<p><a class="btn big" href="${esc(IDLEHUB_URL + (me ? "?jogador=" + encodeURIComponent(me) : ""))}" target="_blank" rel="noopener noreferrer">VOTAR NO IDLEHUB.IO</a></p>` : `<p><button class="big" disabled>Votação abre em breve</button></p>`}
    <small class="muted">Confirme o voto no IdleHub: o diamante cai sozinho. Diamantes de voto não podem ser sacados.</small></section>`;
}
const RANKS = [["level", "Nível", "nível"], ["species", "Espécies", "espécies"], ["power", "Poder do time", "poder"], ["elo", "Arena", "Elo"], ["kills", "Abates", "abates"], ["biggest", "Maior peixe", "kg"], ["defense", "Defesa do rio", "ondas"], ["coins", "Ouro", "ouro"]];
function rankTab(d) {
  if (!d) return "<p>Carregando ranking…</p>";
  const unit = RANKS.find((r) => r[0] === d.kind)?.[2] || "";
  const val = (r) => (d.kind === "biggest" ? (r.biggest || 0).toFixed(2) : fmt(r[d.kind]));
  const pod = d.top.slice(0, 3);
  const hl = [["level", "Maior nível"], ["power", "Mais forte"], ["species", "Mais espécies"], ["elo", "Maior Elo"], ["biggest", "Maior peixe"], ["kills", "Mais abates"]];
  return `<section class="rank"><nav class="aq-tabs">${RANKS.map(([k, n]) => `<button data-action="soc-rank:${k}" class="${d.kind === k ? "active" : ""}">${n}</button>`).join("")}</nav>
    <div class="podium steps" title="Prêmio do mês ${esc(d.month)}: títulos para o top 3">${[1, 0, 2].map((i) => pod[i] ? `<button class="pod p${i + 1}" data-action="soc-profile:${esc(pod[i].username)}"><span>${["🥇", "🥈", "🥉"][i]}</span><b>${esc(pod[i].username)}</b><small>${val(pod[i])} ${unit}</small></button>` : "").join("")}</div>
    ${d.me ? `<p class="rank-me">Sua posição: <b>${d.me.pos}º</b> · ${val(d.me)} ${unit}</p>` : ""}
    <div class="rank-wrap"><table class="aq-stats">${d.top.map((r, i) => `<tr><td>${i + 1}</td><td><a href="#" data-action="soc-profile:${esc(r.username)}">${esc(r.username)}</a>${r.online ? " <span class='dot-on'>●</span>" : ""}${r.guild ? ` <small>[${esc(r.guild)}]</small>` : ""}</td><td>${val(r)} ${unit}</td></tr>`).join("")}</table>
    <aside class="highlights"><b>DESTAQUES</b>${hl.map(([k, n]) => d.highlights[k] ? `<div><small>${n}</small> ${esc(d.highlights[k].username)} · ${k === "biggest" ? d.highlights[k].value.toFixed(2) + " kg" : fmt(d.highlights[k].value)}</div>` : "").join("")}</aside></div></section>`;
}
// Cartão do peixe na vitrine: arte, elemento, nível e poder; o texto completo fica no título.
const showCard = (c) => { const E = C.ELEMENTS[c.element]; return `<div class="sc-fish rr${fish[c.id]?.rarity || 1}${c.special ? " special" : ""}" style="--elc:${E.color}" title="${esc(c.name)} · ${esc(c.phase)} · ${C.PURITY[c.purity].name} · nota ${c.nota.toFixed(1)} · poder ${fmt(c.power)}"><span class="sc-lv">Nv ${c.lv}</span><span class="sc-el">${E.icon}</span>${fishThumb(c.id, "sc-pic")}<b>${esc(c.name)}${c.special ? " ✦" : ""}</b><small>★ ${c.nota.toFixed(1)} · ⚔ ${fmt(c.power)}</small></div>`; };
const face = (name, on) => `<span class="fr-face${on ? " on" : ""}" style="--h:${[...String(name)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)}" aria-hidden="true">${esc(String(name).slice(0, 1).toUpperCase())}</span>`;
function profileTab(s, d, me) {
  const mine = !soc.profile || soc.profile === me;
  const list = s.aqua?.list || [], show = s.profile?.show || [];
  const stats = d ? [["fish", "Espécies", d.species], ["hook", "Capturas", d.caught], ["sword", "Abates", d.kills], ["team", "Poder do time", d.power], ["trophy", "Arena (Elo)", d.elo ?? "—"]] : [];
  const head = d ? `<div class="id-card"><div class="id-pic"><canvas class="avatar-canvas" ${mine ? "data-look-avatar" : `data-look-of="${esc(JSON.stringify(d.look || {}))}"`} data-frame="${esc(d.look?.frame || "")}" width="110" height="130"></canvas><span class="id-lv" title="Pescador nível ${d.level}">${d.level}</span></div>
      <div class="id-info"><h3 data-raw>${esc(d.username)} ${d.online ? "<span class='dot-on'>●</span>" : ""}</h3>${d.guild ? `<span class="id-tag">${gi("guild", 18)} ${esc(d.guild)}</span>` : ""}${(d.titles || []).map((t) => `<span class="id-tag gold">${gi("medal", 18)} ${esc(t)}</span>`).join("")}${d.bio ? `<p class="bio" data-raw>“${esc(d.bio)}”</p>` : ""}</div></div>
    <div class="id-stats">${stats.map(([ic, n, v]) => `<div title="${n}">${gi(ic, 26)}<b>${typeof v === "number" ? fmt(v) : esc(v)}</b><small>${n}</small></div>`).join("")}</div>
    <h4 class="sc-h">${gi("fish", 20)} <span>Vitrine</span></h4><div class="sc-row">${d.show.map(showCard).join("") || `<div class="sc-none">${gi("fish", 34)}<small>${mine ? "Sua vitrine está vazia" : "Vitrine vazia."}</small></div>`}</div>
    ${d.wall?.length ? `<h4 class="sc-h">${gi("trophy", 20)} <span>Parede de troféus</span></h4><div class="wall-row">${d.wall.map((w) => `<div class="wall-fish" title="${esc(fish[w.id]?.name || "Peixe")}">${fishThumb(w.id, "sc-pic")}<small>${esc(w.weight)} kg</small></div>`).join("")}</div>` : ""}` : "<p>Carregando ficha…</p>";
  const edit = mine ? `<details class="sc-edit"><summary>Editar vitrine e bio</summary><p><textarea id="soc-bio" aria-label="Sua bio (até 140 letras)" placeholder="Conte algo sobre você…" maxlength="140" rows="2">${esc(s.profile?.bio || "")}</textarea></p><div class="sc-pick">${list.map((c) => `<label title="${esc(fish[c.id].name)}"><input type="checkbox" class="soc-show" value="${esc(c.uid)}" ${show.includes(c.uid) ? "checked" : ""}>${fishThumb(c.id, "sc-pic")}<small>${esc(fish[c.id].name)} · Nv ${c.lv}</small></label>`).join("") || "<small>Adote peixes no Aquário para exibir.</small>"}</div><button class="primary" data-action="soc-showcase">Salvar (até 6)</button></details>` : `<p class="id-act"><button class="primary" data-action="soc-friend-add:${esc(d?.username)}">Adicionar amigo</button> <button data-action="soc-profile:">Voltar à minha ficha</button></p>`;
  return `<section>${head}${edit}</section>`;
}
const bubble = (mine, meta, text, tail = "") => `<div class="msg${mine ? " me" : ""}${stickerOf(text) ? " has-stk" : ""}"><small>${meta}</small><span class="msg-t" data-raw>${stickerOr(text, esc(text))}</span>${tail}</div>`;
function friendsTab(d) {
  if (!d) return "<p>Carregando amigos…</p>";
  const dm = soc.data.dm;
  return `<section class="friends"><div class="fr-left"><p class="fr-add"><input id="soc-friend" aria-label="nome do pescador" placeholder="nome do pescador"> <button class="primary" data-action="soc-friend-add" title="Adicionar" aria-label="Adicionar">＋</button></p>
    ${d.incoming.length ? `<b>Pedidos</b>${d.incoming.map((f) => `<div class="fr">${face(f.username)} <b data-raw>${esc(f.username)}</b> <button data-action="soc-friend-add:${esc(f.username)}" title="Aceitar" aria-label="Aceitar">✓</button> <button data-action="soc-friend-rem:${esc(f.username)}" title="Recusar" aria-label="Recusar">✕</button></div>`).join("")}` : ""}
    ${d.friends.map((f) => `<button class="fr${soc.dmWith === f.username ? " sel" : ""}" data-action="soc-dm:${esc(f.username)}">${face(f.username, f.online)} <b data-raw>${esc(f.username)}</b> <small>Nv ${f.level}</small>${f.unread ? `<i class="fr-new">${f.unread}</i>` : ""}</button>`).join("") || `<div class="sc-none">${gi("friends", 40)}<small>Nenhum amigo ainda</small></div>`}
    ${d.outgoing.length ? `<small>Enviados: ${d.outgoing.map((f) => esc(f.username)).join(", ")}</small>` : ""}<small>${d.friends.length}/${d.max}</small></div>
    <div class="fr-right">${soc.dmWith ? `<h4>${face(soc.dmWith)} ${esc(soc.dmWith)} <button class="mini" data-action="soc-profile:${esc(soc.dmWith)}">ficha</button> <button class="mini" data-action="soc-friend-rem:${esc(soc.dmWith)}">remover</button></h4><div class="chat-box">${(dm?.messages || []).map((m) => bubble(m.from !== soc.dmWith, when(m.at), m.text)).join("")}</div>${stickerBar('data-action="soc-dm-stk:')}<p class="say-row"><input id="soc-dm-text" maxlength="200" aria-label="mensagem" placeholder="mensagem"> <button class="primary" data-action="soc-dm-send">Enviar</button></p>` : `<div class="sc-none">${gi("chat", 44)}<small>Escolha um amigo para conversar</small></div>`}</div></section>`;
}
function chatTab(d, hasGuild, me) {
  const chs = [["mundo", "Mundo", "wave"], ["comercio", "Comércio", "coin"], ["duvidas", "Dúvidas", "book"], ...(hasGuild ? [["guild", "Guilda", "guild"]] : [])];
  return `<section><nav class="aq-tabs chat-chs">${chs.map(([k, n, ic]) => `<button data-action="soc-chat:${k}" class="${soc.chat === k ? "active" : ""}">${gi(ic, 20)} <span>${n}</span></button>`).join("")}</nav>
    <div class="chat-box" id="soc-chat-box">${(d?.messages || []).map((m) => bubble(m.user === me, `${m.tag ? `[${esc(m.tag)}] ` : ""}<b data-raw>${esc(m.user)}</b> Nv ${esc(m.lv)} · ${when(m.at)}`, m.text, m.user === me ? "" : `<button class="mini linkish" data-action="soc-report:${esc(m.user)}" title="Denunciar" aria-label="Denunciar">⚑</button>`)).join("") || `<div class="sc-none">${gi("chat", 44)}<small>Sem mensagens ainda. Diga oi!</small></div>`}</div>
    ${stickerBar('data-action="soc-chat-stk:')}<p class="say-row"><input id="soc-chat-text" maxlength="200" aria-label="mensagem" placeholder="Seja gentil. Sem links, sem venda por dinheiro real."> <button class="primary" data-action="soc-chat-send">Enviar</button></p>
    <p class="muted"><small>Palavrões são filtrados. Denúncias vão para a moderação. Nunca passe sua senha.</small></p></section>`;
}
function guildTab(d) {
  if (!d) return "<p>Carregando guildas…</p>";
  const g = d.mine;
  const war = d.wars?.[0];
  const tr = d.territory || { owners: {}, live: {} }, own = Object.entries(tr.owners || {}), live = Object.entries(tr.live || {});
  const terrHtml = `<h4>🗺️ Guerra de território</h4><p class="chips" title="No sábado (horário de Manaus) cada peixe pescado vale 1 ponto para a guilda naquele mapa. Quem fizer mais domina o mapa por uma semana."><span class="chip">${tr.warDay ? "🔥 Guerra aberta!" : "🗓️ Sábado"}</span><span class="chip">🐟 1 = 1 ponto</span><span class="chip">🚩 +10% ${gi("coin", 16)}</span></p>
    ${live.length ? `<table class="aq-stats">${live.slice(0, 12).map(([ar, rows]) => `<tr><td>${esc(areas[ar]?.[0] || "Mapa")}</td><td>${rows.map((r) => `${r.mine ? "<b>" : ""}[${esc(r.tag)}] ${fmt(r.pts)}${r.mine ? "</b>" : ""}`).join(" · ")}</td></tr>`).join("")}</table>` : ""}
    ${own.length ? `<p><b>Donos desta semana:</b></p><table class="aq-stats">${own.map(([ar, o]) => `<tr${o.mine ? ' class="terr-mine"' : ""}><td>🚩 ${esc(areas[ar]?.[0] || "Mapa")}</td><td>[${esc(o.tag)}] ${esc(o.name)}</td><td>${fmt(o.pts)} pts</td></tr>`).join("")}</table>` : '<p class="muted">Nenhum mapa tem dono ainda. O primeiro sábado decide.</p>'}`;
  const warHtml = war ? `<h4>Última guerra (${esc(war.day)})</h4><table class="aq-stats">${war.rows.slice(0, 10).map((r, i) => `<tr><td>${i + 1}º</td><td>[${esc(r.tag)}] ${esc(r.name)}</td><td>${fmt(r.score)} pts</td><td>+${r.gp} GP</td></tr>`).join("")}</table>` : "<p class='muted'>A guerra de guildas é diária (virada do dia UTC): conta o poder das 15 melhores defesas de arena de cada guilda inscrita.</p>";
  if (!g)
    return `<section><p class="chips"><span class="chip" title="Custo para criar">${gi("guild", 16)} Criar: ${gi("coin", 16)} 100.000</span></p><p><input id="soc-g-name" placeholder="Nome da guilda" maxlength="24"> <input id="soc-g-tag" placeholder="TAG" maxlength="4" size="5"> <button data-action="soc-guild:create">Criar</button></p>
      <table class="aq-stats">${d.list.map((x) => `<tr><td>[${esc(x.tag)}] ${esc(x.name)}</td><td>${x.members}/50</td><td>${x.gp} GP</td><td>${x.open ? `<button data-action="soc-guild-join:${esc(x.id)}">Entrar</button>` : "fechada"}</td></tr>`).join("") || "<tr><td>Nenhuma guilda ainda.</td></tr>"}</table>${warHtml}${terrHtml}</section>`;
  return `<section><div class="guild-head"><h3>[${esc(g.tag)}] ${esc(g.name)}</h3><p class="chips"><span class="chip" title="Líder">${gi("crown", 16)} ${esc(g.owner)}</span>${g.boost ? `<span class="chip" title="Boost dos companheiros">${gi("xp", 16)} +10% até ${new Date(g.boost).toLocaleDateString("pt-BR")}</span>` : ""}</p></div>
    <p><input id="soc-g-amount" type="number" min="1000" value="10000"> <button data-action="soc-guild:donate">Doar ao banco</button> <button data-action="soc-guild:boost" title="+10% XP dos companheiros por 7 dias; usa 2.000.000 do banco">${gi("xp", 16)} Boost 7 dias · ${gi("bank", 16)} 2.000.000</button> <button data-action="soc-guild:leave">Sair</button></p>
    <table class="aq-stats">${g.members.sort((a, b) => b.online - a.online || b.power - a.power).map((m) => `<tr><td><span class="${m.online ? "dot-on" : "dot-off"}">●</span> <a href="#" data-action="soc-profile:${esc(m.username)}">${esc(m.username)}</a></td><td>${esc(m.role)}</td><td>Nv ${m.level}</td><td>poder ${fmt(m.power)}</td><td><button class="mini" data-action="soc-guild-kick:${esc(m.username)}">remover</button></td></tr>`).join("")}</table>${warHtml}${terrHtml}</section>`;
}
function tourneyTab(d) {
  if (!d) return "<p>Carregando torneios…</p>";
  return `<section><p class="chips" title="O pote das inscrições vai para o top 4. Na virada do período as chaves são simuladas com o time inscrito; os campeões ganham títulos."><span class="chip">🥇 50%</span><span class="chip">🥈 25%</span><span class="chip">🥉 15%</span><span class="chip">4º 10%</span></p><div class="aq-grid">${d.list.map((t) => `<div class="aq-card tourney"><b>${esc(t.name)}</b><span class="rw"><i title="Inscrição">${gi("coin", 18)}${fmt(t.fee)}</i><i title="Nível máximo dos peixes">${gi("fish", 18)}≤ ${t.maxLevel}</i><i title="Nível mínimo do pescador">${gi("profile", 18)}${t.minPlayerLevel}+</i><i title="Inscritos">${gi("friends", 18)}${t.entries}</i></span>${t.noSpecial ? "<small>sem Especiais</small>" : ""}<small>${esc(t.key)}</small>${t.joined ? "<em>inscrito ✓</em>" : `<button data-action="soc-tourney:${t.id}">Inscrever time</button>`}${t.last ? `<small>Último (${esc(t.last.key)}): ${t.last.results.slice(0, 3).map((r) => r.pos + "º " + esc(r.username)).join(", ") || "sem inscritos"}</small>` : ""}</div>`).join("")}</div>${d.titles?.length ? `<p>Seus títulos: ${d.titles.map(esc).join(" · ")}</p>` : ""}</section>`;
}
const IT_IC = { "anzol-ferro": "hook", "anzol-aco": "hook", "anzol-titanio": "hook", "anzol-abissal": "hook", "isca-porte": "bait", "isca-genetica": "bait", "isca-pura": "bait", "isca-crescimento": "bait", "isca-reluzente": "bait", pocao: "potion", "pocao-forte": "potion", reanimar: "revive", ficha: "ticket", ovo: "egg", perola: "pearl", fragmento: "fragment", fragaq: "chest", xshare: "team" };
const IT_CAT = (k) => (k.startsWith("anzol") ? "anzol" : k.startsWith("isca") ? "isca" : k.startsWith("poc") || k === "reanimar" ? "pocao" : "outros");
const CATS = [["todos", "box", "Todos"], ["anzol", "hook", "Anzóis"], ["isca", "bait", "Iscas"], ["pocao", "potion", "Poções"], ["outros", "fragment", "Outros"], ["meus", "profile", "Meus anúncios"]];
function itemsTab(s, d) {
  if (!d) return `<p class="empty-ic">${gi("box", 40)}<small>…</small></p>`;
  const a = s.aqua || A.freshAqua(), f = soc.itemF || "todos";
  const sum = (k) => d.summary.find((x) => x.item === k);
  const list = f === "meus" ? [...new Set(d.mine.map((m) => m.item))] : d.items.filter((k) => f === "todos" || IT_CAT(k) === f);
  const card = (k) => { const sm = sum(k); return `<button class="im-card${soc.itemSel === k ? " sel" : ""}${sm ? "" : " none"}" data-action="soc-item:${k}" title="${esc(A.ITEM_NAMES[k] || k)}"><span class="im-glow">${gi(IT_IC[k] || "box", 44)}</span><b>${esc(A.ITEM_NAMES[k] || k)}</b><span class="im-own" title="Você tem">${gi("backpack", 12)} ${fmt(a.items[k] || 0)}</span>${sm ? `<span class="im-price">${gi("coin", 14)} ${fmt(sm.min)}</span><small class="im-qty">${fmt(sm.qty)} un.</small>` : `<small class="im-qty">—</small>`}</button>`; };
  const k = soc.itemSel, side = k ? `<aside class="im-detail"><div class="im-dh">${gi(IT_IC[k] || "box", 40)}<div><b>${esc(A.ITEM_NAMES[k])}</b><small>${gi("backpack", 12)} ${a.items[k] || 0}</small></div><button class="linkish" data-action="soc-item:" title="Fechar">✕</button></div>
      ${sum(k) ? `<div class="im-best">${gi("coin", 16)} <b>${fmt(sum(k).min)}</b><small>/un · ${fmt(sum(k).qty)} un.</small></div>` : ""}
      <div class="im-offers">${d.offers.map((o) => `<div class="im-off"><span class="im-seller">${gi("profile", 14)} ${esc(o.seller)}</span><span>${fmt(o.qty)}×</span><b>${gi("coin", 12)} ${fmt(o.price)}</b>${o.mine ? `<button class="mini" data-action="soc-item-cancel:${o.id}">✕</button>` : `<input type="number" min="1" max="${o.qty}" value="1" id="q-${o.id}" class="qty"><button class="primary mini" data-action="soc-item-buy:${o.id}">Comprar</button>`}</div>`).join("") || `<p class="empty-ic">${gi("box", 28)}<small>0 ofertas</small></p>`}</div>
      <div class="im-sell"><b>${gi("coin", 14)} Anunciar</b><label>${gi("box", 14)}<input id="soc-sell-qty" type="number" min="1" value="1" class="qty"></label><label>${gi("coin", 14)}<input id="soc-sell-price" type="number" min="1" value="100" class="qty"></label><button class="primary" data-action="soc-item-sell">+ Anunciar</button></div></aside>` : "";
  return `<section class="items-mkt im"><div class="im-top"><span class="chip">${gi("coin", 14)} ${fmt(s.coins)}</span><span class="chip" title="Taxa sobre a venda">5%</span><span class="chip" title="Anúncios duram 7 dias">⏳ 7d</span><span class="chip" title="Seus anúncios">${gi("profile", 14)} ${d.mine.length}</span></div>
    <div class="im-body"><nav class="im-cats">${CATS.map(([id, ic, n]) => `<button class="${f === id ? "sel" : ""}" data-action="soc-item-f:${id}">${gi(ic, 18)}<span>${n}</span></button>`).join("")}</nav>
    <div class="im-grid">${list.map(card).join("") || `<p class="empty-ic">${gi("box", 40)}<small>vazio</small></p>`}</div>${side}</div>
    ${d.mine.length && f !== "meus" ? "" : d.mine.length ? `<div class="im-mine">${d.mine.map((m) => `<span class="chip">${gi(IT_IC[m.item] || "box", 14)} ${fmt(m.qty)}× ${gi("coin", 12)}${fmt(m.price)} <button class="mini" data-action="soc-item-cancel:${m.id}">✕</button></span>`).join("")}</div>` : ""}</section>`;
}

function wbossTab(d) {
  if (!d) return "<p>Carregando…</p>";
  const when = (x) => new Date(x).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const last = d.last ? `<h4>Última aparição</h4><p class="muted">${d.last.killed ? "Derrotada! Baú para:" : "Escapou. Prêmio de participação para todos."}</p><table class="aq-stats">${d.last.top.map((r, i) => `<tr><td>${["🥇", "🥈", "🥉"][i]}</td><td>${esc(r.username)}</td><td>${fmt(r.dmg)}</td></tr>`).join("")}</table>` : "";
  return `<section class="rio"><span class="tag">🐉 CHEFE DO SERVIDOR</span><h3>Piraíba Ancestral</h3><div class="ui-banner wboss${d.live ? " live" : ""}" role="img" aria-label="Piraíba Ancestral saltando do rio"><video src="assets/art/ui-wboss.mp4" poster="assets/art/ui-wboss.webp" autoplay muted loop playsinline preload="none" aria-hidden="true"></video></div>
    <p class="chips"><span title="Horários de Manaus, 30 minutos cada">🕒 12h · 18h · 21h</span><span title="1 ataque por minuto">⚔️ 1/min</span><span title="Ouro do 1º lugar, se ela cair">🥇 300 mil</span><span title="Ouro do 2º lugar, se ela cair">🥈 200 mil</span><span title="Ouro do 3º lugar, se ela cair">🥉 100 mil</span><span title="Ouro para quem participou">🎁 20 mil</span></p>
    ${d.live ? `<div class="q-bar wide"><i style="width:${(d.hp / d.max) * 100}%"></i></div><p>Vida: ${fmt(d.hp)} / ${fmt(d.max)} · some às ${when(d.end)} · seu dano: ${fmt(d.mine)}</p><button class="primary" data-action="soc-wboss:hit" ${d.cd ? "disabled" : ""}>${d.cd ? "Recuperando…" : "⚔️ Atacar"}</button>` : `<p>🕒 Próxima aparição: <b>${when(d.start)}</b></p>`}
    ${d.top.length ? `<h4>Dano agora</h4><table class="aq-stats">${d.top.map((r, i) => `<tr${r.me ? ' class="terr-mine"' : ""}><td>${i + 1}º</td><td>${esc(r.username)}</td><td>${fmt(r.dmg)}</td></tr>`).join("")}</table>` : ""}${last}</section>`;
}
// Números em destaque sobre a ilustração de cada aba.
function heroExtra(d) {
  if (soc.sub === "votar") return d.vote ? `<span title="Votos">${gi("vote", 18)} ${d.vote.votes}</span><span title="Diamantes ganhos">${gi("gem", 18)} ${d.vote.diamonds}</span>` : "";
  if (soc.sub === "guilda" && d.guild?.mine) return `<span>${gi("friends", 18)} ${d.guild.mine.members.length}/50</span><span title="Pontos da guilda">${gi("medal", 18)} ${fmt(d.guild.mine.gp)}</span><span title="Banco">${gi("bank", 18)} ${fmt(d.guild.mine.bank)}</span>`;
  if (soc.sub === "ranking" && d.ranking?.me) return `<span title="Sua posição">${gi("ranking", 18)} ${d.ranking.me.pos}º</span>`;
  return "";
}
export function socialScreen(s, { online, vip, me }) {
  const d = soc.data;
  const needsOnline = soc.sub !== "passe";
  const body = needsOnline && !online
    ? "<p>Entre na sua conta para usar esta parte (ela vive no servidor).</p>"
    : soc.sub === "votar" ? voteTab(d.vote, me)
    : soc.sub === "chefe" ? wbossTab(d.wboss)
    : soc.sub === "ranking" ? rankTab(d.ranking)
    : soc.sub === "perfil" ? profileTab(s, d.profile, me)
    : soc.sub === "amigos" ? friendsTab(d.friends)
    : soc.sub === "chat" ? chatTab(d.chat, !!d.guild?.mine, me)
    : soc.sub === "guilda" ? guildTab(d.guild)
    : soc.sub === "torneios" ? tourneyTab(d.tourney)
    : soc.sub === "itens" ? itemsTab(s, d.items)
    : passTab(s, vip);
  return `<div class="aq-root"><nav class="aq-tabs soc-tabs" role="tablist">${SUBS.map(([id, n]) => `<button role="tab" aria-selected="${soc.sub === id}" data-action="soc-sub:${id}" class="${soc.sub === id ? "active" : ""}"><span class="ic">${gi(SOC_IC[id], 30)}</span><span>${n}</span></button>`).join("")}</nav>${soc.sub === "passe" ? "" : sceneBanner(soc.sub, heroExtra(d))}${body}</div>`;
}
export { cosmetic };
