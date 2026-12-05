// Tela dos peixes companheiros (aquário, time, caça, viveiros, loja, evolução/refino, arena). Só desenha: nada muda o estado aqui.
import { fish, areas } from "./data.js";
import * as C from "./companions.js";
import * as A from "./aquarium.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
const enc = encodeURIComponent;
const el = (i) => `<span class="aq-el" style="color:${C.ELEMENTS[i].color}">${C.ELEMENTS[i].icon} ${C.ELEMENTS[i].name}</span>`;
const pct = (v) => Math.max(0, Math.min(100, v * 100)).toFixed(0);
export const aqUi = { sub: "time", focus: null, arena: null, fight: null, battle: null, calc: { id: 0, genes: [16, 16, 16, 16, 16, 16], q: 0.5, purity: 0, special: false, lv: 50 }, train: { lv: 50, area: 0 } };

function card(c, a, extra = "") {
  const sh = A.sheet(c), on = a.team[0] === c.uid, inTeam = a.team.includes(c.uid), nur = a.nursery.find((n) => n.uid === c.uid);
  return `<button class="aq-card${aqUi.focus === c.uid ? " sel" : ""}${sh.idt.special ? " special" : ""}" data-action="aq-focus:${enc(c.uid)}">
    <b>${esc(sh.name)}${sh.idt.special ? " ✦" : ""}</b><small>Nv ${sh.lv} · ${sh.phase} · ${el(sh.idt.element)}</small>
    <small>Poder ${fmt(sh.power)} · nota ${sh.idt.grade.toFixed(1)} · ${C.PURITY[sh.idt.purity].name}</small>
    <span class="bar"><i style="width:${pct(c.hp)}%"></i></span>${on ? "<em>ativo</em>" : inTeam ? "<em>time</em>" : nur ? "<em>viveiro</em>" : ""}${extra}</button>`;
}

function detail(s, a, c, accountDays) {
  const sh = A.sheet(c), idt = sh.idt, elx = idt.element, next = (c.ph || 0) + 1;
  const mk = A.marketEligible(c, accountDays);
  const ev = next < C.PHASES.length ? A.EVOLVE_COST[next] : null;
  const rows = C.STATS.map((n, i) => `<tr><td>${n}</td><td>${sh.stats[i]}</td><td>gene ${idt.genes[i]}/31</td><td>+${c.rf[i]}</td><td><button data-action="aq-refine:${enc(c.uid)}|${i}" ${c.rf[i] >= 10 ? "disabled" : ""}>Refinar (${fmt(A.refineCost(c.rf[i] + 1))} escamas)</button></td></tr>`).join("");
  return `<section class="aq-detail"><h3>${esc(sh.name)} ${idt.special ? "✦ Especial" : ""}</h3>
    <p>${el(elx)} · ${sh.phase} · Nível ${c.lv}/${C.LEVEL_MAX} · XP ${fmt(c.xp)}/${fmt(sh.next)} · Vida ${pct(c.hp)}%</p>
    <p>Pureza <b>${C.PURITY[idt.purity].name}</b> · Qualidade ${(idt.quality * 100).toFixed(0)}% · Nota <b>${idt.grade.toFixed(1)}</b> · Poder <b>${fmt(sh.power)}</b> · ${c.w} kg · origem ${esc(c.src)}${c.by ? " (de " + esc(c.by) + ")" : ""}</p>
    <table class="aq-stats">${rows}</table>
    <div class="aq-actions">
      ${ev ? `<button data-action="aq-evolve:${enc(c.uid)}">Evoluir para ${C.PHASES[next].name} (nv ${C.PHASES[next].level}, ${ev.scales} escamas${ev.perola ? `, ${ev.perola} pérolas` : ""}${ev.fragmento ? `, ${ev.fragmento} fragmento` : ""})</button>` : "<small>Fase final.</small>"}
      ${A.locked(c) ? `<button data-action="aq-unlock:${enc(c.uid)}">Destravar venda (${fmt(Math.ceil((c.spent || 0) * 0.1))} escamas)</button>` : ""}
      <button data-action="aq-sell:${enc(c.uid)}">Vender por ${fmt(A.sellPrice(c))} ouro</button>
      <button data-action="aq-release:${enc(c.uid)}">Soltar</button>
      ${C.ELEMENTS.map((_, i) => `<button data-action="aq-nadd:${enc(c.uid)}|${i}">Viveiro ${C.ELEMENTS[i].icon}</button>`).join("")}
      ${a.nursery.some((n) => n.uid === c.uid) ? `<button data-action="aq-nrem:${enc(c.uid)}">Tirar do viveiro</button>` : ""}
    </div>
    <p class="aq-market">${mk.ok ? "✔ Pode ir ao mercado de diamantes." : "Mercado de diamantes: precisa de " + esc(mk.why.join(", ")) + "."}
      ${mk.ok && !a.team.includes(c.uid) ? `<label>Preço 💎 <input id="aq-price" type="number" min="1" max="100000" value="100"></label><button data-action="aq-list:${enc(c.uid)}">Anunciar</button>` : ""}</p>
  </section>`;
}

function teamTab(s, a, accountDays) {
  const act = A.activeOf(s);
  const zones = C.huntZones.filter((z) => s.unlocked.includes(z.id));
  const y = act && a.zone >= 0 ? A.huntRate(act, a.zone) : null;
  const teamSlots = Array.from({ length: A.TEAM_SIZE }, (_, i) => {
    const c = a.list.find((x) => x.uid === a.team[i]);
    return c ? card(c, a, `<span class="aq-slot">${i === 0 ? "Ativo" : "Reserva " + i}</span>`) : `<div class="aq-card empty">Vaga ${i + 1}</div>`;
  }).join("");
  const focus = a.list.find((c) => c.uid === aqUi.focus);
  return `<section><div class="section-title">TIME (o 1º é o ativo)</div><div class="aq-grid">${teamSlots}</div>
    ${focus ? `<p><button data-action="aq-team-add:${enc(focus.uid)}">${a.team.includes(focus.uid) ? "Tornar ativo" : "Pôr no time"}</button> ${a.team.includes(focus.uid) ? `<button data-action="aq-team-rem:${enc(focus.uid)}">Tirar do time</button>` : ""}</p>` : "<p><small>Toque num peixe do aquário para vê-lo e pô-lo no time.</small></p>"}</section>
  <section><div class="section-title">CAÇA NO OCEANO (só com o jogo aberto)</div>
    ${act ? `<p>Ativo: <b>${esc(fish[act.id].name)}</b> nv ${act.lv} · vida ${pct(act.hp)}% ${act.hp <= 0 ? "· <b>desmaiado</b>" : ""}</p>` : "<p>Escolha um peixe ativo.</p>"}
    <label>Zona <select id="aq-zone">${zones.map((z) => { const r = act ? A.huntRate(act, z.id) : null; return `<option value="${z.id}" ${a.zone === z.id ? "selected" : ""}>${esc(z.name)} · nv rec. ${z.rec} · ${C.ELEMENTS[z.element].icon}${z.boss ? " · chefe" : ""}${r ? (r.kills ? " · ~" + fmt(r.kills) + "/h" : " · perigoso") : ""}</option>`; }).join("")}</select></label>
    ${a.hunting ? `<button data-action="aq-stop">Parar caça</button>` : `<button data-action="aq-hunt">Caçar</button>`}
    ${y ? `<p><small>${a.hunting ? "Caçando" : "Estimativa"} em ${esc(C.huntZones[a.zone].name)}: ~${fmt(y.kills)} abates/h · ${fmt(y.kills * C.huntZones[a.zone].xpKill)} XP/h</small></p>` : ""}
    <p><button data-action="aq-heal:pocao">Poção (${a.items.pocao})</button> <button data-action="aq-heal:pocao-forte">Poção forte (${a.items["pocao-forte"]})</button> <button data-action="aq-heal:reanimar">Reanimar (${a.items.reanimar})</button> <button data-action="aq-incubate">Ovo na chocadeira (${a.items.ovo})</button>${a.egg ? ` <button data-action="aq-hatch" ${a.egg.prog >= a.egg.need ? "" : "disabled"}>Chocar (${Math.floor((100 * a.egg.prog) / a.egg.need)}%)</button>` : ""}</p>
    <div class="section-title">CAPTURA AUTOMÁTICA</div>
    <p><label><input type="checkbox" id="aq-cap-on" ${a.capture.on ? "checked" : ""}> Tentar capturar</label>
    <label>Raridade mín. <select id="aq-cap-min">${[1, 2, 3, 4, 5].map((r) => `<option value="${r}" ${a.capture.min === r ? "selected" : ""}>${C.RARITY[r].name}</option>`).join("")}</select></label>
    <label>Anzol <select id="aq-cap-hook">${C.HOOKS.map((h, i) => `<option value="${i}" ${a.capture.hook === i ? "selected" : ""}>${h.name} ×${h.mult} (${a.items["anzol-" + h.id]})</option>`).join("")}</select></label>
    <label>Isca <select id="aq-cap-bait"><option value="">Natural</option>${["isca-porte", "isca-genetica", "isca-pura", "isca-crescimento", "isca-reluzente"].map((b) => `<option value="${b}" ${a.capture.bait === b ? "selected" : ""}>${A.ITEM_NAMES[b]} (${a.items[b]})</option>`).join("")}</select></label>
    <button data-action="aq-capture">Salvar</button></p>
    <p><small>Cada tentativa gasta 1 anzol; a isca só é gasta se o peixe vier. Vara ${s.gear.rod}: até ${C.RARITY[C.rodMaxRarity(s.gear.rod)].name}. Chance real = base × anzol × vara × ${A.CAPTURE_SCALE} (muito difícil).</small></p>
  </section>
  <section><div class="section-title">AQUÁRIO ${a.list.length}/${a.cap}</div><div class="aq-grid">${a.list.map((c) => card(c, a)).join("") || "<small>Vazio. Adote peixes da mochila abaixo.</small>"}</div>
    ${a.cap < A.AQUA_MAX ? `<button data-action="aq-expand">Ampliar +10 (${fmt(A.expandCost(a.cap))} ouro)</button>` : ""}</section>
  ${focus ? detail(s, a, focus, accountDays) : ""}
  <section><div class="section-title">ADOTAR DA MOCHILA</div><div class="aq-grid">${s.bag.filter((c) => !c.protected).slice(0, 40).map((c) => { const i = A.identity({ uid: c.uid, id: c.id, w: c.weight, b: "" }); return `<button class="aq-card" data-action="aq-adopt:${enc(c.uid)}"><b>${esc(fish[c.id].name)}</b><small>${c.weight} kg · nota ${i.grade.toFixed(1)} · ${C.PURITY[i.purity].name}${i.special ? " ✦" : ""}</small><small>Adotar</small></button>`; }).join("") || "<small>Mochila sem peixes livres (desprotegidos).</small>"}</div></section>
  <section><div class="section-title">REGISTRO</div>${a.log.slice(0, 10).map((l) => `<div><small>${new Date(l.at).toLocaleTimeString("pt-BR")}</small> ${esc(l.text)}</div>`).join("")}</section>`;
}

function nurseryTab(s, a) {
  return `<section><div class="section-title">VIVEIROS (XP passivo só com o jogo aberto; +25% no próprio elemento)</div><div class="aq-grid">${C.ELEMENTS.map((e, i) => {
    const lv = a.nurseryLv[i], here = a.nursery.filter((n) => n.el === i), cost = A.nurseryUpCost(lv);
    return `<div class="aq-card"><b>${el(i)}</b><small>Nível ${lv} · ${here.length}/${lv} vagas</small>${here.map((n) => { const c = a.list.find((x) => x.uid === n.uid); return c ? `<small>${esc(fish[c.id].name)} nv ${c.lv} <button data-action="aq-nrem:${enc(c.uid)}">tirar</button></small>` : ""; }).join("")}
      ${lv < A.NURSERY_MAX ? `<button data-action="aq-nup:${i}">Melhorar (${fmt(cost.gold)} ouro, ${cost.madeira} de cada material)</button>` : "<small>Máximo</small>"}</div>`;
  }).join("")}</div><p><small>Para colocar um peixe, abra a ficha dele em Time e escolha o viveiro.</small></p></section>`;
}

function shopTab(s, a) {
  return `<section><div class="section-title">LOJA DO AQUÁRIO (ouro) · você tem ${fmt(s.coins)}</div><div class="aq-grid">${Object.entries(A.ITEM_PRICES).map(([k, p]) => `<div class="aq-card"><b>${A.ITEM_NAMES[k]}</b><small>${fmt(p)} ouro · tem ${a.items[k]}</small><span><button data-action="aq-buy:${k}|1">+1</button><button data-action="aq-buy:${k}|10">+10</button><button data-action="aq-buy:${k}|100">+100</button></span></div>`).join("")}</div></section>
  <section><div class="section-title">MATERIAIS RAROS (só caçando)</div><p>${C.ELEMENTS.map((e, i) => `${e.icon} ${a.scales[i]}`).join(" · ")} escamas · Pérolas ${a.items.perola} · Fragmentos ${a.items.fragmento} · Ovos ${a.items.ovo}</p></section>`;
}

function arenaTab(s, a) {
  const ar = aqUi.arena;
  if (!ar) return `<section><p>Carregando arena…</p><button data-action="aq-arena-load">Atualizar</button></section>`;
  if (ar.error) return `<section><p>${esc(ar.error)}</p><button data-action="aq-arena-load">Tentar de novo</button></section>`;
  const me = ar.me, f = aqUi.fight;
  return `<section><div class="section-title">ARENA · TEMPORADA ${esc(ar.season)}</div>
    <p>Elo <b>${me.elo}</b> · ${esc(me.tier.name)} ${esc(me.tier.div)} · ${me.wins}/${me.fights} vitórias · lutas hoje restantes ${me.left}</p>
    ${me.titles?.length ? `<p>Títulos: ${me.titles.map(esc).join(", ")}</p>` : ""}
    ${me.reward ? `<p>Recompensa da temporada ${esc(me.reward.season)}: ${me.reward.scales} escamas, ${me.reward.perola} pérolas, ${fmt(me.reward.gold)} ouro <button data-action="aq-arena-claim">Receber</button></p>` : ""}
    <p><button data-action="aq-arena-def">Registrar time atual como defesa</button> <button data-action="aq-arena-fight" ${me.defense ? "" : "disabled"}>Desafiar (${me.left})</button> <button data-action="aq-arena-load">Atualizar</button></p>
    <p><small>Defesa: ${me.defense ? me.defense.map((d) => esc(fish[d.id].name) + " nv " + d.lv).join(", ") : "nenhuma"}. Prêmios: títulos, escamas, pérolas e ouro — nunca diamantes.</small></p>
    ${f ? `<div class="aq-fight"><b>${f.won ? "Vitória" : "Derrota"} contra ${esc(f.foe)}</b>${f.log.slice(0, 30).map((l) => `<div><small>${l.side === "A" ? "Você" : "Rival"}: ${esc(fish[l.atk].name)} → ${esc(fish[l.def].name)} −${l.dmg}${l.ko ? " · nocaute" : ""}</small></div>`).join("")}</div>` : ""}
  </section>
  <section><div class="section-title">RANKING</div><table class="aq-stats">${ar.top.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name || "?")}</td><td>${p.elo}</td><td>${esc(p.tier.name)} ${esc(p.tier.div)}</td><td>poder ${fmt(p.power)}</td></tr>`).join("") || "<tr><td>Ninguém registrou defesa ainda.</td></tr>"}</table></section>`;
}


function battleLog(b) {
  if (!b) return "";
  return `<div class="aq-fight"><b>${b.won ? "Vitória" : "Derrota"}</b> contra ${b.foe.map((f) => esc(fish[f.id].name) + " nv " + f.lv).join(", ")}${b.log.slice(0, 40).map((l) => `<div><small>${l.side === "A" ? "Você" : "Rival"}: ${esc(fish[l.atk].name)} → ${esc(fish[l.def].name)} −${l.dmg}${l.ko ? " · nocaute" : ""}</small></div>`).join("")}</div>`;
}
function bossTab(s, a) {
  const team = A.snapshot(s);
  return `<section><div class="section-title">CHEFES · entrada 1 Ficha de Chefe (você tem ${a.items.ficha})</div><p class="muted">Cada chefe luta sempre no nível dele. Ele bate mais forte para cada vaga do seu time abaixo do nível dele — leve 5 peixes fortes. Fichas caem na caça (1 em 2.500 abates) ou no mercado de itens.</p>
  <div class="aq-grid">${A.BOSSES.map((b) => { const under = 5 - team.filter((f) => f.lv >= b.lv).length; return `<div class="aq-card boss"><b>${esc(b.name)}</b><small>Nível ${b.lv} · ${b.size} peixes · ${C.PHASES[b.ph].name} · ${el(C.areaElement(b.area))}</small><small>${b.rewards.map((r) => (r.item === "escamas" ? r.qty + " escamas" : A.ITEM_NAMES[r.item]) + " " + (100 / r.odds).toFixed(r.odds > 50 ? 2 : 0) + "%").join(" · ")}</small><small>${under ? "Penalidade: +" + under * 25 + "% de dano do chefe" : "Sem penalidade"}</small><button data-action="aq-boss:${b.id}" ${a.items.ficha > 0 && team.length ? "" : "disabled"}>Lutar</button></div>`; }).join("")}</div>${battleLog(aqUi.battle)}<p>Chefes vencidos: ${a.stats.bosses || 0}</p></section>`;
}
function towerTab(s, a) {
  const tw = a.tower || { day: "", best: 0, weekBest: 0, floor: 0 }, today = new Date().toISOString().slice(0, 10);
  return `<section><div class="section-title">TORRE ETERNA · 100 andares, uma subida por dia</div><p class="muted">Poções não valem lá dentro: a vida do time não volta entre andares. A cada 10 andares há um chefe com prêmios (pérolas, ouro e chance de Fragmento/Ovo). Custa 1 Ficha a cada 10 andares escolhidos.</p>
  <p>Hoje: ${tw.day === today ? `subiu até o andar <b>${tw.floor}</b>` : "<b>entrada disponível</b>"} · recorde ${tw.best} · semana ${tw.weekBest} · fichas ${a.items.ficha}</p>
  <div class="aq-tabs">${[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((f) => `<button data-action="aq-tower:${f}" ${tw.day === today || a.items.ficha < f / 10 ? "disabled" : ""}>Até ${f} (×${f / 10})</button>`).join("")}</div>
  <table class="aq-stats">${[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((f) => `<tr><td>Andar ${f}</td><td>inimigos nv ${A.towerLevel(f)}</td><td>${Math.ceil(f / 20)} pérola(s) · ${(5000 * (f / 10) ** 2).toLocaleString("pt-BR")} ouro</td></tr>`).join("")}</table></section>`;
}
function trainTab(s, a) {
  const tr = aqUi.train;
  return `<section><div class="section-title">TREINO · sem custo, sem XP, não perde vida</div><p>Teste seu time contra 5 peixes de <label>nível <input id="aq-train-lv" type="number" min="1" max="500" value="${tr.lv}" class="qty"></label> do <label>ponto <select id="aq-train-area">${C.huntZones.map((z) => `<option value="${z.id}" ${tr.area === z.id ? "selected" : ""}>${esc(z.name)}</option>`).join("")}</select></label> <button data-action="aq-train">Lutar</button></p>${battleLog(aqUi.battle)}</section>`;
}
function calcTab(s) {
  const k = aqUi.calc, f = fish[k.id];
  const idt = { genes: k.genes, purity: k.purity, quality: k.q, special: k.special };
  const nota = C.grade(idt), sp = f ? fish.filter((x) => x.id !== undefined) : [];
  const c = { uid: "calc", id: k.id, w: f.max * k.q, b: "", lv: k.lv, xp: 0, ph: 0, rf: [0, 0, 0, 0, 0, 0], hp: 1 };
  // Status com a identidade escolhida (não sorteada): usa a fórmula do jogo.
  const base = A.baseStats(k.id), phases = C.PHASES.map((p, pi) => base.map((b, i) => Math.floor(((b * 2 + k.genes[i]) * k.lv / 100 + (i === 0 ? k.lv + 10 : 5)) * p.mult * (1 + C.PURITY[k.purity].bonus) * (1 + 0.08 * k.q) * (k.special ? 1.15 : 1))).reduce((x, y) => x + y, 0));
  const R = C.MARKET_RULE, mk = nota >= R.grade || k.purity >= R.purity || k.special;
  const label = nota >= 9 ? "Perfeito" : nota >= 7 ? "Excelente" : nota >= 5 ? "Bom" : nota >= 3 ? "Razoável" : "Fraco";
  return `<section class="calc"><div class="section-title">CALCULADORA DE PEIXE</div><p class="muted">A nota (0–10) mede o quão bom o exemplar <b>nasceu</b>: genes, pureza, qualidade e Especial. Treinar não muda a nota. Compare só dentro da mesma espécie.</p>
  <div class="calc-grid"><div><label>Espécie <select id="calc-id">${fish.map((x) => `<option value="${x.id}" ${x.id === k.id ? "selected" : ""}>#${x.id + 1} ${esc(x.name)}</option>`).join("")}</select></label>
  <p>${C.STATS.map((n, i) => `<label>${n} <input class="qty calc-gene" data-i="${i}" type="number" min="1" max="31" value="${k.genes[i]}"></label>`).join(" ")}</p>
  <p><label>Qualidade <input id="calc-q" type="range" min="0" max="1" step="0.01" value="${k.q}"> ${(k.q * 100).toFixed(0)}%</label> <label>Pureza <select id="calc-p">${C.PURITY.map((p, i) => `<option value="${i}" ${k.purity === i ? "selected" : ""}>${p.name}</option>`).join("")}</select></label> <label><input id="calc-s" type="checkbox" ${k.special ? "checked" : ""}> Especial</label> <label>Nível <input id="calc-lv" class="qty" type="number" min="1" max="500" value="${k.lv}"></label></p>
  <button data-action="aq-calc">Calcular</button></div>
  <div class="calc-out"><b class="calc-nota">${nota.toFixed(2)}</b><small>/ 10 · ${label}</small><p>${mk ? "✔ Atende a regra de qualidade do mercado de diamantes (ainda precisa de nível 50+)." : `✕ Abaixo da regra do mercado (nota ${R.grade}+, pureza ${C.PURITY[R.purity].name}+ ou Especial).`}</p>
  <table class="aq-stats">${C.PHASES.map((p, i) => `<tr><td>${p.name}</td><td>poder ${phases[i].toLocaleString("pt-BR")}</td><td>nv ${Math.max(k.lv, p.level)}+</td></tr>`).join("")}</table><small>${el(C.fishElement(k.id))} · base ${base.join("/")}</small></div></div></section>`;
}
export function aquaScreen(s, { online, accountDays = 0 }) {
  if (!online && aqUi.sub === "calc") return calcTab(s);
  if (!online) return `<button data-action="aq-sub:calc">Abrir calculadora</button><section><h3>Peixes companheiros</h3><p>Aquário, caça no oceano, viveiros, evolução e arena funcionam só no modo online: o servidor guarda e calcula tudo, e o progresso só avança com o jogo aberto e logado.</p><p>Entre na sua conta (⚙ Configurações) para jogar.</p><p><a href="guia.html" target="_blank" rel="noopener">Ver o guia completo</a></p></section>`;
  const a = s.aqua || A.freshAqua();
  const subs = [["time", "Time e caça"], ["viveiros", "Viveiros"], ["loja", "Loja"], ["chefes", "Chefes"], ["torre", "Torre"], ["treino", "Treino"], ["arena", "Arena"], ["calc", "Calculadora"]];
  return `<nav class="aq-tabs">${subs.map(([id, n]) => `<button data-action="aq-sub:${id}" class="${aqUi.sub === id ? "active" : ""}">${n}</button>`).join("")} <a href="guia.html" target="_blank" rel="noopener">Guia</a></nav>
    ${aqUi.sub === "chefes" ? bossTab(s, a) : aqUi.sub === "torre" ? towerTab(s, a) : aqUi.sub === "treino" ? trainTab(s, a) : aqUi.sub === "calc" ? calcTab(s) : aqUi.sub === "viveiros" ? nurseryTab(s, a) : aqUi.sub === "loja" ? shopTab(s, a) : aqUi.sub === "arena" ? arenaTab(s, a) : teamTab(s, a, accountDays)}`;
}
