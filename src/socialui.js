import { num } from "./num.js?v=2.0.0-14b7aeb7";
import { gi, itemPic, loginGate } from "./gameicons.js?v=2.0.0-14b7aeb7";
import { isGuest } from "./cloud.js?v=2.0.0-14b7aeb7";
import { sceneBanner } from "./scenes.js?v=2.0.0-14b7aeb7";
// Janela "Comunidade": passe diário, Vote & Ganhe, ranking, perfil/vitrine, amigos, chat, guilda,
// torneios e mercado de itens. Só desenha; dados vêm de soc.data (preenchido por app.js).
import { fish, areas } from "./data.js?v=2.0.0-14b7aeb7";
import * as C from "./companions.js?v=2.0.0-14b7aeb7";
import * as A from "./aquarium.js?v=2.0.0-14b7aeb7";
import { PASS_REWARDS, passStatus, describeReward } from "./features.js?v=2.0.0-14b7aeb7";
import { cosmetic } from "./cosmetics.js?v=2.0.0-14b7aeb7";
import { ITEM_IC } from "./aquaui.js?v=2.0.0-14b7aeb7";
import { fishThumb } from "./art.js?v=2.0.0-14b7aeb7";
import { plateFor } from "./panels.js?v=2.0.0-14b7aeb7";
import { WB_HOURS, wbWindow } from "./worldboss.js?v=2.0.0-14b7aeb7";
import { HALL, hallArt, hallHero, memberCards, warPodium, territoryMap, flag } from "./guildview.js?v=2.0.0-14b7aeb7";
import { stickerBar, stickerOf, stickerOr } from "./stickers.js?v=2.0.0-14b7aeb7";

export const IDLEHUB_URL = "https://idlehub.io/votar/planetfish-io"; // + ?jogador=NICK
export const soc = { sub: "passe", data: {}, rank: "level", chat: "mundo", dmWith: "", itemSel: "", itemF: "todos", profile: "" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => num(Math.round(n || 0));
const when = (t) => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const left = (ms) => (ms <= 0 ? "agora" : Math.floor(ms / 3600000) + "h " + Math.floor((ms % 3600000) / 60000) + "m");
const SOC_IC = { passe: "pass", votar: "vote", chefe: "sword", ranking: "ranking", perfil: "profile", amigos: "friends", chat: "chat", guilda: "guild", torneios: "medal", itens: "box" };
export const SUBS = [
  ["passe", "Passe"], ["votar", "Vote & Ganhe"], ["ranking", "Ranking"], ["perfil", "Ficha"], ["chefe", "Chefe"], ["amigos", "Amigos"],
  ["chat", "Chat"], ["guilda", "Guilda"], ["torneios", "Torneios"], ["itens", "Mercado de itens"],
];
// Quais dados cada sub-aba precisa buscar no servidor.
// Abas que o servidor só libera para quem criou conta (o convidado vê o convite, sem pedir nada à toa).
export const ACCOUNT_ONLY = ["wboss", "profile", "friends", "dm", "chat", "guild", "tourney", "items"];
// Guarda a resposta do servidor: 200 fica na tela; qualquer erro limpa.
export const keepReply = (data, k, r) => { if (r) data[k] = r.status === 200 ? r.json : null; };
export const NEEDS = { votar: ["vote"], chefe: ["wboss"], ranking: ["ranking"], perfil: ["profile"], amigos: ["friends"], chat: ["chat"], guilda: ["guild"], torneios: ["tourney"], itens: ["items"] };

// Prêmio em ícones; o texto completo fica no título.
const short = (n) => (n >= 1e6 ? n / 1e6 + "M" : n >= 1000 ? (n / 1000).toLocaleString("pt-BR") + "k" : n);
export function rewardIcons(r, px = 26) {
  const it = [];
  if (r.coins) it.push(["coin", r.coins]);
  if (r.gems) it.push(["pearl", r.gems]);
  if (r.mat) it.push(["wood", r.mat]);
  if (r.scales) it.push(["scale", r.scales]);
  for (const [k, n] of Object.entries(r.items || {})) it.push([ITEM_IC[k] || "box", n, k]);
  return `<span class="rw" title="${esc(describeReward(r))}" aria-label="${esc(describeReward(r))}">${it.map(([ic, n, k]) => `<i>${k ? itemPic(k, px, ic) : gi(ic, Math.round(px * 0.85))}${short(n)}</i>`).join("")}</span>`;
}
function passTab(s, vip) {
  const st = passStatus(s, Date.now());
  const tomorrow = Date.parse(st.today + "T00:00:00Z") + 86400000 - Date.now();
  return `<section class="pass"><div class="shop-hero pass-hero" style="background-image:url('assets/art/loja/passe.webp')"><div class="pass-day"><small>DIA</small><b>${st.next}</b><small>de 30</small></div><span title="Sequência: zera se você pular um dia">🔥 ${st.streak}</span><span title="Resgates no total">🎁 ${st.count}</span>${st.claimedToday ? `<span title="Próximo dia">⏳ ${left(tomorrow)}</span>` : `<button class="big" data-action="pass">🎁 Resgatar dia ${st.next}</button>`}</div>
    <div class="pass-key"><span>🎁 Grátis</span><span class="prem">👑 VIP ${vip ? "✓" : "🔒"}</span><span>🔥 Pulou um dia, zera</span></div>
    <div class="pass-days">${PASS_REWARDS.map((r) => {
      const done = r.day < st.next || (st.claimedToday && r.day === st.next), today = r.day === st.next;
      return `<div class="pd${done ? " done" : ""}${today ? " today" : ""}${r.big ? " big" : ""}"><b class="pd-n">${done ? "✓" : r.day}</b>${rewardIcons(r.free, Object.keys({ ...r.free, ...r.free.items }).length > 3 ? 30 : 46)}<div class="pd-vip">👑 ${rewardIcons(r.premium)}</div></div>`;
    }).join("")}</div></section>`;
}
function voteTab(d, me) {
  return `<section><div class="vote-steps"><span>${gi("vote", 44)}<b>1 voto por dia</b></span><i>›</i><span class="${d?.toNext === 1 ? "on" : ""}">${gi("vote", 34)}${gi("vote", 34)}<b>2 votos</b></span><i>›</i><span>${gi("gem", 44)}<b>1 diamante</b></span></div>
    ${d ? (d.next > Date.now() ? `<p class="chips"><span class="chip" title="Próximo voto">⏳ ${left(d.next - Date.now())}</span></p>` : "") : "<p class='muted'>Entre na conta para ver seus votos.</p>"}
    ${IDLEHUB_URL ? `<p><a class="btn big" href="${esc(IDLEHUB_URL + (me ? "?jogador=" + encodeURIComponent(me) : ""))}" target="_blank" rel="noopener noreferrer">VOTAR NO IDLEHUB.IO</a></p>` : `<p><button class="big" disabled>Votação abre em breve</button></p>`}
    <p class="chips vote-notes"><span class="chip">✅ <span>confirme no IdleHub</span></span><span class="chip">💎 <span>cai sozinho</span></span><span class="chip">🔒 <span>sem saque</span></span></p></section>`;
}
const RANKS = [["level", "Nível", "nível"], ["species", "Espécies", "espécies"], ["power", "Poder do time", "poder"], ["elo", "Arena", "Elo"], ["kills", "Abates", "abates"], ["biggest", "Maior peixe", "kg"], ["defense", "Defesa do rio", "ondas"], ["coins", "Ouro", "ouro"]];
const RANK_IC = { level: "📈", species: "📖", power: "⚔", elo: "🏟️", kills: "🎯", biggest: "🐋", defense: "🛡️", coins: "🪙" };
// Rodela com a inicial do jogador; a cor vem do nome (sempre a mesma para a mesma pessoa).
const rkFace = (n) => `<i class="rk-face" style="--h:${[...String(n)].reduce((t, c) => (t * 31 + c.charCodeAt(0)) % 360, 7)}" data-raw>${esc(String(n)[0] || "?").toUpperCase()}</i>`;
function rankTab(d) {
  if (!d) return "<p>Carregando ranking…</p>";
  const unit = RANKS.find((r) => r[0] === d.kind)?.[2] || "";
  const val = (r) => (d.kind === "biggest" ? (r.biggest || 0).toFixed(2) : fmt(r[d.kind]));
  const pod = d.top.slice(0, 3);
  const hl = [["level", "Maior nível"], ["power", "Mais forte"], ["species", "Mais espécies"], ["elo", "Maior Elo"], ["biggest", "Maior peixe"], ["kills", "Mais abates"]];
  return `<section class="rank"><nav class="aq-tabs">${RANKS.map(([k, n]) => `<button data-action="soc-rank:${k}" class="${d.kind === k ? "active" : ""}">${RANK_IC[k]} <span>${n}</span></button>`).join("")}</nav>
    <div class="podium steps" title="Prêmio do mês ${esc(d.month)}: títulos para o top 3">${[1, 0, 2].map((i) => pod[i] ? `<button class="pod p${i + 1}" data-action="soc-profile:${esc(pod[i].username)}">${rkFace(pod[i].username)}<span>${["🥇", "🥈", "🥉"][i]}</span><b>${esc(pod[i].username)}</b><small>${val(pod[i])} ${unit}</small></button>` : "").join("")}</div>
    ${d.me ? `<div class="rk-row me"><b>${d.me.pos}º</b><span class="rk-you">⭐ <span>Você</span></span><em>${val(d.me)} ${unit}</em></div>` : ""}
    <div class="rk-list">${d.top.slice(3).map((r, i) => `<button class="rk-row" data-action="soc-profile:${esc(r.username)}" style="--w:${Math.max(4, Math.min(100, ((r[d.kind] || 0) / Math.max(1e-9, pod[0]?.[d.kind] || 0)) * 100)).toFixed(0)}%"><b>${i + 4}º</b>${rkFace(r.username)}<span data-raw>${esc(r.username)}${r.guild ? ` <small>[${esc(r.guild)}]</small>` : ""}</span>${r.online ? '<i class="dot-on" title="online">●</i>' : ""}<em>${val(r)} ${unit}</em></button>`).join("")}</div>
    <div class="rk-hl">${hl.map(([k, n]) => d.highlights[k] ? `<button data-action="soc-profile:${esc(d.highlights[k].username)}" title="${n}"><i>${RANK_IC[k]}</i><small>${n}</small><b data-raw>${esc(d.highlights[k].username)}</b><em>${k === "biggest" ? d.highlights[k].value.toFixed(2) + " kg" : fmt(d.highlights[k].value)}</em></button>` : "").join("")}</div></section>`;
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
function guildTab(d, me) {
  if (!d) return "<p>Carregando guildas…</p>";
  const g = d.mine, terrHtml = territoryMap(d.territory, plateFor), warHtml = warPodium(d.wars?.[0]);
  if (!g)
    return `<section><div class="hall-steps wide" title="A sede cresce com as guerras">${HALL.map((x, i) => `<i class="on" style="background-image:url('${hallArt(i)}')"><b>${x[0]}</b></i>`).join("")}</div>
      <p class="g-new"><input id="soc-g-name" placeholder="Nome da guilda" aria-label="Nome da guilda" maxlength="24"> <input id="soc-g-tag" placeholder="TAG" aria-label="TAG" maxlength="4" size="5"> <button class="primary" data-action="soc-guild:create" title="Custo para criar: 100.000 de ouro"><span>Criar</span> · ${gi("coin", 16)} 100.000</button></p>
      <div class="g-list">${d.list.map((x) => `<div class="gl">${flag(x.tag)}<b data-raw>${esc(x.name)}</b><small>${gi("friends", 14)} ${x.members}/50 · ${gi("medal", 14)} ${fmt(x.gp)}</small>${x.open ? `<button data-action="soc-guild-join:${esc(x.id)}">Entrar</button>` : '<small title="fechada">🔒</small>'}</div>`).join("") || '<p class="sc-none">🏕️ <small>Nenhuma guilda ainda</small></p>'}</div>${warHtml}${terrHtml}</section>`;
  return `<section>${hallHero(g)}
    <div class="g-bank"><span class="chip" title="Banco">${gi("bank", 18)} ${fmt(g.bank)}</span>${g.boost ? `<span class="chip" title="Boost dos companheiros">${gi("xp", 16)} +10% · ${new Date(g.boost).toLocaleDateString("pt-BR")}</span>` : ""}<input id="soc-g-amount" type="number" min="1000" value="10000" aria-label="Ouro para doar"> <button class="primary" data-action="soc-guild:donate">${gi("coin", 16)} <span>Doar</span></button>${g.owner === me ? ` <button data-action="soc-guild:boost" title="+10% XP dos companheiros por 7 dias; usa 2.000.000 do banco">${gi("xp", 16)} +10% · 7d · ${gi("bank", 16)} 2.000.000</button>` : ""} <button class="linkish" data-action="soc-guild:leave">Sair da guilda</button></div>
    ${memberCards(g, me)}${warHtml}${terrHtml}</section>`;
}
function tourneyTab(d) {
  if (!d) return "<p>Carregando torneios…</p>";
  return `<section><p class="chips" title="O pote das inscrições vai para o top 4. Na virada do período as chaves são simuladas com o time inscrito; os campeões ganham títulos."><span class="chip">🥇 50%</span><span class="chip">🥈 25%</span><span class="chip">🥉 15%</span><span class="chip">4º 10%</span></p><div class="aq-grid n${d.list.length}">${d.list.map((t) => `<div class="aq-card tourney"><i class="tn-pic" style="background-image:url('assets/art/${{ amador: "lendas/taca", mundial: "lendas/mundial" }[t.id] || "social/torneio"}.webp')"></i><b>${esc(t.name)}</b><span class="rw"><i title="Inscrição">${gi("coin", 18)}${fmt(t.fee)}</i><i title="Nível máximo dos peixes">${gi("fish", 18)}≤ ${t.maxLevel}</i><i title="Nível mínimo do pescador">${gi("profile", 18)}${t.minPlayerLevel}+</i><i title="Inscritos">${gi("friends", 18)}${t.entries}</i></span>${t.noSpecial ? `<small title="sem Especiais">✨ 🚫</small>` : ""}${t.joined ? "<em>inscrito ✓</em>" : `<button data-action="soc-tourney:${t.id}">Inscrever time</button>`}${t.last ? `<small>Último (${esc(t.last.key)}): ${t.last.results.slice(0, 3).map((r) => r.pos + "º " + esc(r.username)).join(", ") || "sem inscritos"}</small>` : ""}</div>`).join("")}</div>${d.titles?.length ? `<p>Seus títulos: ${d.titles.map(esc).join(" · ")}</p>` : ""}</section>`;
}
const IT_IC = { "anzol-ferro": "hook", "anzol-aco": "hook", "anzol-titanio": "hook", "anzol-abissal": "hook", "isca-porte": "bait", "isca-genetica": "bait", "isca-pura": "bait", "isca-crescimento": "bait", "isca-reluzente": "bait", pocao: "potion", "pocao-forte": "potion", reanimar: "revive", ficha: "ticket", ovo: "egg", perola: "pearl", fragmento: "fragment", fragaq: "chest", xshare: "team" };
const IT_CAT = (k) => (k.startsWith("anzol") ? "anzol" : k.startsWith("isca") ? "isca" : k.startsWith("poc") || k === "reanimar" ? "pocao" : "outros");
const CATS = [["todos", "box", "Todos"], ["anzol", "hook", "Anzóis"], ["isca", "bait", "Iscas"], ["pocao", "potion", "Poções"], ["outros", "fragment", "Outros"], ["meus", "profile", "Meus anúncios"]];
function itemsTab(s, d) {
  if (!d) return `<p class="empty-ic">${gi("box", 40)}<small>…</small></p>`;
  const a = s.aqua || A.freshAqua(), f = soc.itemF || "todos";
  const sum = (k) => d.summary.find((x) => x.item === k);
  const list = f === "meus" ? [...new Set(d.mine.map((m) => m.item))] : d.items.filter((k) => f === "todos" || IT_CAT(k) === f);
  const card = (k) => { const sm = sum(k); return `<button class="im-card${soc.itemSel === k ? " sel" : ""}${sm ? "" : " none"}" data-action="soc-item:${k}" title="${esc(A.ITEM_NAMES[k] || k)}"><span class="im-glow">${itemPic(k, 60, IT_IC[k])}</span><b>${esc(A.ITEM_NAMES[k] || k)}</b><span class="im-own" title="Você tem">${gi("backpack", 12)} ${fmt(a.items[k] || 0)}</span>${sm ? `<span class="im-price">${gi("coin", 14)} ${fmt(sm.min)}</span><small class="im-qty">${fmt(sm.qty)} un.</small>` : `<small class="im-qty">—</small>`}</button>`; };
  const k = soc.itemSel, side = k ? `<aside class="im-detail"><div class="im-dh">${itemPic(k, 52, IT_IC[k])}<div><b>${esc(A.ITEM_NAMES[k])}</b><small>${gi("backpack", 12)} ${a.items[k] || 0}</small></div><button class="linkish" data-action="soc-item:" title="Fechar">✕</button></div>
      ${sum(k) ? `<div class="im-best">${gi("coin", 16)} <b>${fmt(sum(k).min)}</b><small>/un · ${fmt(sum(k).qty)} un.</small></div>` : ""}
      <div class="im-offers">${d.offers.map((o) => `<div class="im-off"><span class="im-seller">${gi("profile", 14)} ${esc(o.seller)}</span><span>${fmt(o.qty)}×</span><b>${gi("coin", 12)} ${fmt(o.price)}</b>${o.mine ? `<button class="mini" data-action="soc-item-cancel:${o.id}">✕</button>` : `<input type="number" min="1" max="${o.qty}" value="1" id="q-${o.id}" class="qty"><button class="primary mini" data-action="soc-item-buy:${o.id}">Comprar</button>`}</div>`).join("") || `<p class="empty-ic">${gi("box", 28)}<small>0 ofertas</small></p>`}</div>
      <div class="im-sell"><b>${gi("coin", 14)} Anunciar</b><label>${gi("box", 14)}<input id="soc-sell-qty" type="number" min="1" value="1" class="qty"></label><label>${gi("coin", 14)}<input id="soc-sell-price" type="number" min="1" value="100" class="qty"></label><button class="primary" data-action="soc-item-sell">+ Anunciar</button></div></aside>` : "";
  return `<section class="items-mkt im"><div class="im-top"><span class="chip">${gi("coin", 14)} ${fmt(s.coins)}</span><span class="chip" title="Taxa sobre a venda">5%</span><span class="chip" title="Anúncios duram 7 dias">⏳ 7d</span><span class="chip" title="Seus anúncios">${gi("profile", 14)} ${d.mine.length}</span></div>
    <div class="im-body"><div class="im-cats" role="group">${CATS.map(([id, ic, n]) => `<button class="${f === id ? "sel" : ""}" data-action="soc-item-f:${id}">${gi(ic, 18)}<span>${n}</span></button>`).join("")}</div>
    <div class="im-grid">${list.map(card).join("") || `<p class="empty-ic">${gi("box", 40)}<small>vazio</small></p>`}</div>${side}</div>
    ${d.mine.length && f !== "meus" ? "" : d.mine.length ? `<div class="im-mine">${d.mine.map((m) => `<span class="chip">${itemPic(m.item, 22, IT_IC[m.item])} ${fmt(m.qty)}× ${gi("coin", 12)}${fmt(m.price)} <button class="mini" data-action="soc-item-cancel:${m.id}">✕</button></span>`).join("")}</div>` : ""}</section>`;
}

// Horários do chefe no relógio de quem joga (a janela é fixa em Manaus, UTC-4).
const wbHours = () => WB_HOURS.map((h) => new Date(Date.UTC(2026, 0, 1, h + 4)).getHours() + "h").join(" · ");
export const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
function wbossTab(d, s) {
  if (!d) return "<p>Carregando…</p>";
  const now = Date.now(), medal = ["🥇", "🥈", "🥉"], team = (s.aqua?.team || []).map((u) => s.aqua.list.find((c) => c.uid === u)).filter(Boolean);
  const rows = (list) => `<div class="wb-top">${list.map((r, i) => `<div class="${r.me ? "me" : ""}"><i>${medal[i] || i + 1 + "º"}</i><b data-raw>${esc(r.username)}</b><span>⚔️ ${fmt(r.dmg)}</span></div>`).join("")}</div>`;
  const until = now + (d.cd || 0), next = d.start > now ? d.start : wbWindow(d.end).start; // derrotado antes da hora: conta até a próxima aparição
  return `<section class="rio wb"><div class="ui-banner wboss${d.live ? " live" : ""}" role="img" aria-label="Piraíba Ancestral saltando do rio"><video src="assets/art/ui-wboss.mp4" poster="assets/art/ui-wboss.webp" autoplay muted loop playsinline preload="none" aria-hidden="true"></video>
      <h3 class="wb-name">🐉 Piraíba Ancestral</h3>${d.live ? `<div class="wb-hp" title="Vida do chefe"><i style="width:${(d.hp / d.max) * 100}%"></i><span>❤️ ${fmt(d.hp)}</span></div>` : ""}</div>
    ${d.live ? `<div class="wb-act"><span title="O chefe vai embora em">⏳ <b data-until="${d.end}">${clock(d.end - now)}</b></span><button class="primary big" data-action="soc-wboss:hit" ${d.cd ? "disabled" : ""}>${d.cd ? `💨 <b data-until="${until}">${clock(d.cd)}</b>` : "⚔️ Atacar"}</button><span title="Seu dano">💥 <b>${fmt(d.mine)}</b></span></div>`
      : `<div class="wb-next"><small>🌊 Chega em</small><b data-until="${next}">${clock(next - now)}</b><span class="wb-team">${team.map((c) => fishThumb(c.id)).join("")}</span></div>`}
    ${d.live && d.top.length ? rows(d.top) : ""}
    <p class="chips"><span title="Horários no seu relógio, 30 minutos cada">🕒 ${wbHours()}</span><span title="Ouro do 1º lugar, se ela cair">🥇 300 mil</span><span title="Ouro do 2º lugar, se ela cair">🥈 200 mil</span><span title="Ouro do 3º lugar, se ela cair">🥉 100 mil</span><span title="Ouro para quem participou">🎁 20 mil</span></p>
    ${d.last?.top?.length ? `<h4>${d.last.killed ? "🏆 Última vitória" : "💨 Escapou da última vez"}</h4>${rows(d.last.top)}` : ""}</section>`;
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
    ? loginGate("Comunidade", [["friends", "amigos"], ["guild", "guilda"], ["ranking", "ranking"]], "janela/rede")
    : isGuest() && (NEEDS[soc.sub] || []).some((k) => ACCOUNT_ONLY.includes(k)) ? loginGate(SUBS.find(([id]) => id === soc.sub)[1], [["friends", "amigos"], ["guild", "guilda"], ["tower", "torneios"]], "janela/rede", "Criar conta")
    : soc.sub === "votar" ? voteTab(d.vote, me)
    : soc.sub === "chefe" ? wbossTab(d.wboss, s)
    : soc.sub === "ranking" ? rankTab(d.ranking)
    : soc.sub === "perfil" ? profileTab(s, d.profile, me)
    : soc.sub === "amigos" ? friendsTab(d.friends)
    : soc.sub === "chat" ? chatTab(d.chat, !!d.guild?.mine, me)
    : soc.sub === "guilda" ? guildTab(d.guild, me)
    : soc.sub === "torneios" ? tourneyTab(d.tourney)
    : soc.sub === "itens" ? itemsTab(s, d.items)
    : passTab(s, vip);
  return `<div class="aq-root"><nav class="aq-tabs soc-tabs" role="tablist">${SUBS.map(([id, n]) => `<button role="tab" aria-selected="${soc.sub === id}" data-action="soc-sub:${id}" class="${soc.sub === id ? "active" : ""}"><span class="ic">${gi(SOC_IC[id], 30)}</span><span>${n}</span></button>`).join("")}</nav>${soc.sub === "passe" || (soc.sub === "guilda" && d.guild?.mine) ? "" : sceneBanner(soc.sub, heroExtra(d))}${body}</div>`;
}
export { cosmetic };
