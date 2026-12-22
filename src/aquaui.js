// Tela dos peixes companheiros (aquário, time, caça, viveiros, loja, evolução/refino, arena). Só desenha: nada muda o estado aqui.
import { num } from "./num.js?v=2.0.0-03a89e73";
import { fish, areas } from "./data.js?v=2.0.0-03a89e73";
import * as C from "./companions.js?v=2.0.0-03a89e73";
import * as A from "./aquarium.js?v=2.0.0-03a89e73";
import { fishThumb } from "./art.js?v=2.0.0-03a89e73";
import { gi, itemPic, scalePic, loginGate } from "./gameicons.js?v=2.0.0-03a89e73";
import { sceneBanner } from "./scenes.js?v=2.0.0-03a89e73";
import { arenaFor } from "./battleview.js?v=2.0.0-03a89e73";
import { plateFor } from "./panels.js?v=2.0.0-03a89e73";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => num(Math.round(n));
const enc = encodeURIComponent;
const el = (i) => `<span class="aq-el" style="color:${C.ELEMENTS[i].color}">${C.ELEMENTS[i].icon} ${C.ELEMENTS[i].name}</span>`;
const pct = (v) => Math.max(0, Math.min(100, v * 100)).toFixed(0);
export const aqUi = { sub: "time", focus: null, arena: null, fight: null, battle: null, cmp: [], simLv: {}, calc: { id: 0, genes: [16, 16, 16, 16, 16, 16], q: 0.5, purity: 0, special: false, lv: 50 }, train: { lv: 50, area: 0 } };

const tierOf = (g) => "nt " + C.notaTier(g).id + (g >= 7 ? " t-a" : g >= 5 ? " t-b" : " t-c");
const notaLadder = (g) => `<div class="nota-ladder">${C.NOTA_TIERS.map((t) => `<i class="${t.id}${g >= t.min ? " on" : ""}" title="${t.name}"></i>`).join("")}<b style="left:${g * 10}%"></b></div>`;
// Visual de evolução: cada fase muda porte, aura e brilho; brilhante troca as cores.
export const evoCls = (c, idt) => `evo evo-${c.ph || 0}${c.sh || idt?.special ? " shiny" : ""}`;
// Companheiros: arte de evolução própria por espécie e fase (brilhante quando especial).
// Arte realista da espécie; a fase aparece por efeitos (tamanho, brilho, aura) e o brilhante troca o tom.
const fishArt = (c, idt, size = 96) => `<span class="evo-art" style="--sz:${size}px">${fishThumb(c.id, evoCls(c, idt))}</span>`;
const hpClass = (h) => (h <= 0 ? "ko" : h < 0.3 ? "low" : h < 0.6 ? "mid" : "");
function card(c, a, extra = "") {
  const sh = A.sheet(c), on = a.team[0] === c.uid, inTeam = a.team.includes(c.uid), nur = (a.tanks || []).find((t) => t.slots.includes(c.uid));
  const E = C.ELEMENTS[sh.idt.element];
  return `<button class="aq-card ${tierOf(sh.idt.grade)}${aqUi.focus === c.uid ? " sel" : ""}${sh.idt.special ? " special" : ""}${c.hp <= 0 ? " fainted" : ""}" style="--elc:${E.color}" data-action="aq-focus:${enc(c.uid)}" title="${esc(sh.name)} · nota ${sh.idt.grade.toFixed(1)}">
    <span class="aq-lv">Nv ${sh.lv}</span><span class="aq-elx" title="${E.name}">${gi("scale", 16, E.color)}</span>
    <span class="aq-sprite">${fishArt(c, sh.idt)}${c.ini ? '<i class="ini-tag" title="Peixe inicial">★</i>' : ""}</span>
    <b>${esc(sh.name)}${sh.idt.special ? " <i class=\"aq-spark\">✦</i>" : ""}</b>
    <small>${sh.phase} · ${gi("sword", 13)} ${fmt(sh.power)}</small>
    <span class="aq-grade" style="--nc:${C.notaTier(sh.idt.grade).color}">${"★".repeat(Math.max(1, Math.round(sh.idt.grade / 2)))}<em>${sh.idt.grade.toFixed(1)} ${C.notaTier(sh.idt.grade).name}</em></span>
    <span class="aq-hp ${hpClass(c.hp)}"><i style="width:${pct(c.hp)}%"></i></span>${on ? '<span class="aq-tag on">LÍDER</span>' : inTeam ? '<span class="aq-tag">EQUIPE</span>' : nur ? '<span class="aq-tag nur">AQUÁRIO</span>' : c.xs ? '<span class="aq-tag nur">EXP. SHARE</span>' : ""}${extra}</button>`;
}

// Radar dos 6 atributos: área cheia = status atual (relativo ao maior), tracejado = genes (1–31).
function radar(vals, genes) {
  const R = 70, cx = 90, cy = 85, mx = Math.max(1, ...vals);
  const pt = (i, r) => { const t = -Math.PI / 2 + (i * Math.PI) / 3; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; };
  const poly = (f) => vals.map((_, i) => pt(i, f(i)).map((n) => n.toFixed(1)).join(",")).join(" ");
  const grid = [0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${poly(() => R * k)}" class="rg"/>`).join("");
  const axes = vals.map((_, i) => { const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 12); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rg"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${C.STATS[i]}</text>`; }).join("");
  return `<svg class="aq-radar" viewBox="0 0 180 175" role="img" aria-label="Radar de atributos">${grid}${axes}<polygon points="${poly((i) => (R * vals[i]) / mx)}" class="rv"/><polygon points="${poly((i) => (R * genes[i]) / 31)}" class="rgn"/></svg>`;
}

function compareBox(a) {
  const [ua, ub] = aqUi.cmp || [];
  const fa = a.list.find((x) => x.uid === ua), fb = a.list.find((x) => x.uid === ub);
  if (!fa && !fb) return "";
  if (!fa || !fb) return `<p class="aq-cmp-hint">Comparação: <b>${esc(A.sheet(fa || fb).name)}</b> marcado como ${fa ? "A" : "B"}. Abra outro peixe e toque em “Comparar com ${fa ? "B" : "A"}”.</p>`;
  const sa = A.sheet(fa), sb = A.sheet(fb);
  const row = (n, x, y, f = (v) => fmt(v)) => `<tr><td>${n}</td><td class="${x > y ? "win" : ""}">${f(x)}</td><td class="${y > x ? "win" : ""}">${f(y)}</td></tr>`;
  return `<div class="aq-cmp"><table><tr><th></th><th>A · ${esc(sa.name)}</th><th>B · ${esc(sb.name)}</th></tr>${row("Nota", sa.idt.grade, sb.idt.grade, (v) => v.toFixed(2))}${row("Poder", sa.power, sb.power)}${row("Nível", fa.lv, fb.lv)}${C.STATS.map((n, i) => row(n, sa.stats[i], sb.stats[i])).join("")}${row("Genes", sa.idt.genes.reduce((x, y) => x + y, 0), sb.idt.genes.reduce((x, y) => x + y, 0))}</table><button class="linkish" data-action="aq-cmpclear">Limpar comparação</button></div>`;
}

// Requisitos de um botão: cada chip mostra "tem/precisa" e fica vermelho se faltar.
const reqChips = (list) => `<span class="req">${list.map(([ic, have, need, color]) => `<i class="${have >= need ? "ok" : "no"}">${ic.startsWith("<") ? ic : gi(ic, 13, color)}${fmt(have)}/${fmt(need)}</i>`).join("")}</span>`;
const reqOk = (list) => list.every(([, have, need]) => have >= need);
function evolveReq(a, c) {
  const next = (c.ph || 0) + 1, ev = A.EVOLVE_COST[next];
  if (!ev) return null;
  const elx = C.fishElement(c.id), E = C.ELEMENTS[elx];
  const list = [["<b>⭐</b>", c.lv, C.PHASES[next].level], ["scale", a.scales[elx] || 0, ev.scales, E.color]];
  if (ev.perola) list.push(["pearl", a.items.perola || 0, ev.perola]);
  if (ev.fragmento) list.push(["fragment", a.items.fragmento || 0, ev.fragmento]);
  if (ev.megacristal) list.push(["gem", a.items.megacristal || 0, ev.megacristal]);
  return { next, list, ok: reqOk(list) };
}

function detail(s, a, c, accountDays) {
  const sh = A.sheet(c), idt = sh.idt, elx = idt.element, next = (c.ph || 0) + 1;
  const mk = A.marketEligible(c, accountDays), er = evolveReq(a, c), scl = a.scales[elx] || 0;
  const ev = next < C.PHASES.length ? A.EVOLVE_COST[next] : null;
  const tier = C.notaTier(idt.grade), up = C.NOTA_TIERS.find((t) => t.min > idt.grade);
  const gsum = idt.genes.reduce((x, y) => x + y, 0), mx = Math.max(1, ...sh.stats);
  const bars = C.STATS.map((n, i) => `<div class="aq-bar">${statName(i)}<i><em style="width:${(sh.stats[i] / mx) * 100}%"></em></i><b>${fmt(sh.stats[i])}</b>${geneDots(idt.genes[i])}<small class="rf">${c.rf[i] ? "+" + c.rf[i] : ""}</small><span class="aq-bar-act"><button data-action="aq-refine:${enc(c.uid)}|${i}" ${c.rf[i] >= 10 || scl < A.refineCost(c.rf[i] + 1) ? "disabled" : ""} title="Refinar ${n}">＋ ${reqChips([["scale", scl, A.refineCost(c.rf[i] + 1), C.ELEMENTS[elx].color]])}</button>${relicOwned(a) ? `<button class="relic-btn" data-action="aq-relic:${enc(c.uid)}|${i}" ${c.rf[i] >= 10 ? "disabled" : ""} title="Usar ${esc(A.ITEM_NAMES[relicOwned(a)])}">★</button>` : ""}</span></div>`).join("");
  return `<section class="aq-detail aq-sheet aq-panel ${tierOf(idt.grade)}" style="--elc:${C.ELEMENTS[elx].color};--nc:${tier.color}">
    <div class="aq-sheet-grid"><div class="aq-sheet-info">
      <h3>${esc(sh.name)} ${idt.special ? '<i class="aq-spark">✦ Especial</i>' : ""}</h3>
      <div class="aq-chips"><span class="chip lv">Nv ${c.lv}</span><span class="chip el">${el(elx)}</span><span class="chip">${sh.phase}</span>${A.locked(c) ? '<span class="chip lock">🔒 travado</span>' : ""}</div>
      ${bornCard(idt)}
      <div class="aq-boxes"><span><small>PODER</small><b>${gi("sword", 16)} ${fmt(sh.power)}</b></span><span><small>VIDA</small><b>${pct(c.hp)}%</b><i class="aq-hp ${hpClass(c.hp)}"><i style="width:${pct(c.hp)}%"></i></i></span><span><small>XP</small><b>${fmt(c.xp)}/${fmt(sh.next)}</b><i class="aq-xp"><i style="width:${pct(c.xp / Math.max(1, sh.next))}%"></i></i></span></div>
      <div class="aq-sheet-btns pc-btns"><button class="pc-calc" data-action="aq-calcfish:${enc(c.uid)}">Σ <span>Calcular peixe</span></button><button data-action="aq-cmpa:${enc(c.uid)}">Comparar com A</button><button data-action="aq-cmpb:${enc(c.uid)}">Comparar com B</button>${er ? `<button class="pc-evo" data-action="aq-evolve:${enc(c.uid)}" ${er.ok ? "" : "disabled"}>${gi("xp", 15)} ${C.PHASES[er.next].name} ${reqChips(er.list)}</button>` : ""}</div>
    </div><div class="aq-sheet-hero"><div class="pc-stage lit" style="${stageArt(c.id)}"><span class="pc-fish">${fishArt(c, idt, 200)}</span></div><b class="aq-nota">${idt.grade.toFixed(3)}<small>/ 10,0</small></b><span class="aq-tiername">${tier.name}</span>${notaLadder(idt.grade)}<small class="muted">${up ? `↑ ${(up.min - idt.grade).toFixed(2)} → <span>${up.name}</span>` : "Topo da escada"}${idt.grade > idt.born + 0.001 ? ` · nasceu ${Math.min(C.DROP_CAP, idt.born).toFixed(2)}` : ""}</small></div></div>
    ${compareBox(a)}
    <div class="aq-sub-h">${gi("xp", 18)} ATRIBUTOS ATUAIS</div>
    <div class="aq-stats-grid">${radar(sh.stats, idt.genes)}<div class="aq-bars">${bars}</div></div>
    <div class="aq-actions">
      ${er ? `<button class="primary" data-action="aq-evolve:${enc(c.uid)}" ${er.ok ? "" : "disabled"}>${gi("xp", 15)} ${C.PHASES[er.next].name} ${reqChips(er.list)}</button>` : "<small>Fase final</small>"}
      ${A.locked(c) ? `<button data-action="aq-unlock:${enc(c.uid)}">Destravar venda (${fmt(Math.ceil((c.spent || 0) * 0.1))} escamas)</button>` : ""}
      ${c.ini ? '<span class="chip" title="O inicial não pode ser vendido nem solto">🔒 É seu para sempre</span>' : `<button data-action="aq-sell:${enc(c.uid)}">Vender por ${fmt(A.sellPrice(c))} ouro</button>
      <button data-action="aq-release:${enc(c.uid)}">Soltar</button>`}
      <button data-action="aq-sub:viveiros">Pôr num aquário</button>
      <button data-action="aq-xshare:${enc(c.uid)}" title="+${Math.round(A.XSHARE * 100)}% do XP de cada abate, esteja onde estiver">${c.xs ? "Tirar Concha do Saber" : `Dar Concha do Saber (${a.items.xshare || 0})`}</button>
    </div>
    <p class="aq-market">${mk.ok ? "♦ ✔ <span>Pode ir ao mercado</span>" : "♦ " + mk.why.map((w) => `<span class="need">🔒 <span>${esc(w)}</span></span>`).join(" ")}
      ${mk.ok && !a.team.includes(c.uid) ? `<label>Preço 💎 <input id="aq-price" type="number" min="1" max="100000" value="100"></label><button data-action="aq-list:${enc(c.uid)}">Anunciar</button>` : ""}</p>
  </section>`;
}

function teamTab(s, a, accountDays) {
  const act = A.activeOf(s);
  const zones = C.huntZones.filter((z) => s.unlocked.includes(z.id));
  const y = act && a.zone >= 0 ? A.huntRate(act, a.zone) : null;
  const teamSlots = Array.from({ length: A.TEAM_SIZE }, (_, i) => {
    const c = a.list.find((x) => x.uid === a.team[i]);
    return c ? card(c, a, `<span class="aq-slot">${i === 0 ? "★ Líder" : "Membro " + (i + 1)}</span>`) : `<button class="aq-card empty" data-action="aq-pick:${i}" title="Escolher peixe"><span class="aq-plus">＋</span><small>Escolher</small></button>`;
  }).join("");
  const focus = a.list.find((c) => c.uid === aqUi.focus);
  const pick = aqUi.zone ?? (a.zone >= 0 ? a.zone : zones[0]?.id ?? 0);
  const zr = act ? A.huntRate(act, pick) : null;
  const zoneCards = zones.map((z) => {
    const r = act ? A.huntRate(act, z.id) : null, E = C.ELEMENTS[z.element];
    const risk = !r ? "" : !r.kills ? "perigo" : act.lv >= z.rec ? "facil" : act.lv + 10 >= z.rec ? "medio" : "dificil";
    return `<button class="aq-zone pic ${pick === z.id ? "sel" : ""} ${risk}" style="--elc:${E.color};--pic:url('${plateFor(z.id)}')" data-action="aq-zone:${z.id}"><span>${gi("scale", 22, E.color)}</span><b>${esc(z.name)}</b><small>nv ${z.rec}${z.boss ? " · 👑" : ""}</small><small>${r ? (r.kills ? "~" + fmt(r.kills) + "/h" : "perigoso") : ""}</small></button>`;
  }).join("");
  const heal = [["pocao", "potion", "Poção"], ["pocao-forte", "potion2", "Poção forte"], ["reanimar", "revive", "Reanimar"]];
  const free = s.bag.filter((x) => !x.protected);
  const feedPanel = focus && a.team.includes(focus.uid) ? (() => {
    const food = A.foodPick(s, 5), xp5 = food.reduce((n, x) => n + A.feedXp(focus, { id: x.id }, x.weight), 0);
    const food20 = A.foodPick(s, A.FEED_MAX), xp20 = food20.reduce((n, x) => n + A.feedXp(focus, { id: x.id }, x.weight), 0);
    return `<div class="tm-feed"><span class="tm-feed-ic">${gi("bait", 34)}</span><div><b>Alimentar ${esc(fish[focus.id].name)}</b><small>Usa os peixes livres mais comuns da mochila. Mesmo elemento rende +50% XP.</small></div>
      <button class="primary" data-action="aq-feed:${enc(focus.uid)}|5" ${food.length ? "" : "disabled"}>${gi("fish", 18)} ×${food.length} <b>+${fmt(xp5)} XP</b></button>
      <button data-action="aq-feed:${enc(focus.uid)}|${A.FEED_MAX}" ${food20.length > food.length ? "" : "disabled"}>${gi("fish", 18)} ×${food20.length} <b>+${fmt(xp20)} XP</b></button></div>`;
  })() : "";
  const swim = a.team.map((u) => a.list.find((x) => x.uid === u)).filter(Boolean);
  return `${sceneBanner("time", `<span class="hero-swim" aria-hidden="true">${swim.map((c, i) => `<span class="aq-body" style="animation-delay:-${(i * 0.7).toFixed(1)}s">${fishArt(c, null, i ? 60 : 84)}</span>`).join("")}</span><span title="Poder da equipe">${gi("sword", 18)} ${fmt(A.teamPower(s))}</span>`)}${flow(s, a)}${picker(s, a)}<section class="aq-panel"><div class="aq-head"><span>${gi("team", 24)} MINHA EQUIPE</span><small>★ luta primeiro</small></div><div class="aq-team">${teamSlots}</div>
    ${focus ? `<div class="aq-focusbar"><button class="primary" data-action="aq-team-add:${enc(focus.uid)}">${a.team.includes(focus.uid) ? "⭐ Tornar líder" : "➕ Pôr na equipe"}</button> ${a.team.includes(focus.uid) ? `<button data-action="aq-team-rem:${enc(focus.uid)}">Tirar da equipe</button>` : ""}</div>${feedPanel}` : '<p class="aq-hint">👆 Toque num peixe para ver a ficha, alimentar e evoluir.</p>'}</section>
  ${focus ? detail(s, a, focus, accountDays) : ""}
  <section class="aq-panel recruit"><div class="aq-head"><span>${gi("backpack", 24)} RECRUTAR DA PESCA</span><small title="peixes livres na mochila">🎒 ${free.length}</small></div><div class="aq-grid">${free.slice().sort((x, y) => fish[y.id].rarity - fish[x.id].rarity || y.weight - x.weight).slice(0, 24).map((c) => { const i = A.identity({ uid: c.uid, id: c.id, w: c.weight, b: "", v: 6, ph: C.wildPhase(c.uid) }); return `<button class="aq-card adopt ${tierOf(i.grade)}${i.special ? " special" : ""}" style="--elc:${C.ELEMENTS[C.fishElement(c.id)].color}" data-action="aq-adopt:${enc(c.uid)}"><span class="aq-sprite">${fishThumb(c.id)}</span><b>${esc(fish[c.id].name)}${i.special ? ' <i class="aq-spark">✦</i>' : ""}</b><small>${"◆".repeat(fish[c.id].rarity)} · ${c.weight} kg</small><span class="aq-grade">${"★".repeat(Math.max(1, Math.round(i.grade / 2)))}<em>${i.grade.toFixed(1)}</em></span><span class="aq-tag on">RECRUTAR</span></button>`; }).join("") || `<button class="rc-empty" data-tab="fish" title="Pesque mais! Peixes livres (não protegidos) aparecem aqui.">${gi("hook", 34)}<span>Pescar</span></button>`}</div></section>
  <section class="aq-panel"><div class="aq-head"><span>${gi("fish", 24)} RESERVA</span><small>${a.list.length}/${a.cap}</small><span class="aq-cap"><i style="width:${(100 * a.list.length) / a.cap}%"></i></span>${a.cap < A.AQUA_MAX ? `<button class="aq-pill" data-action="aq-expand">+10 vagas · ${fmt(A.expandCost(a.cap))} ouro</button>` : ""}</div><div class="aq-grid">${a.list.map((c) => card(c, a)).join("") || '<p class="aq-hint">Recrute peixes da pesca acima.</p>'}</div></section>
  <section class="aq-panel"><div class="aq-head"><span>${gi("backpack", 24)} ADOTAR DA MOCHILA</span><small>peixes livres (não protegidos)</small></div><div class="aq-grid">${s.bag.filter((c) => !c.protected).slice(0, 40).map((c) => { const i = A.identity({ uid: c.uid, id: c.id, w: c.weight, b: "", v: 6, ph: C.wildPhase(c.uid) }); return `<button class="aq-card adopt ${tierOf(i.grade)}${i.special ? " special" : ""}" style="--elc:${C.ELEMENTS[C.fishElement(c.id)].color}" data-action="aq-adopt:${enc(c.uid)}"><span class="aq-sprite">${fishThumb(c.id)}</span><b>${esc(fish[c.id].name)}${i.special ? ' <i class="aq-spark">✦</i>' : ""}</b><small>${c.weight} kg · ${C.PURITY[i.purity].name}</small><span class="aq-grade">${"★".repeat(Math.max(1, Math.round(i.grade / 2)))}<em>${i.grade.toFixed(1)}</em></span><span class="aq-tag on">ADOTAR</span></button>`; }).join("") || '<p class="aq-hint">Mochila sem peixes livres (desprotegidos).</p>'}</div></section>
  <section class="aq-panel"><div class="aq-head"><span>${gi("book", 24)} REGISTRO</span></div><div class="aq-log">${a.log.slice(0, 10).map((l) => `<div><small>${new Date(l.at).toLocaleTimeString("pt-BR")}</small> ${esc(l.text)}</div>`).join("") || '<p class="aq-hint">Nada ainda.</p>'}</div></section>`;
}

const SEEK_IC = { escama: "scale", perola: "pearl", fragmento: "fragment", ovo: "egg", fragaq: "chest", ficha: "ticket" };
function huntTab(s, a) {
  const crew = a.team.map((u) => a.list.find((x) => x.uid === u)).filter(Boolean), alive = A.party(s);
  const zones = C.huntZones.filter((z) => s.unlocked.includes(z.id));
  const pick = aqUi.zone ?? (a.zone >= 0 ? a.zone : zones[0]?.id ?? 0), cur = a.hunting ? a.zone : pick;
  const zr = A.teamHuntRate(s, cur, alive), Z = C.huntZones[cur];
  const lead = crew[0] || null;
  const zoneCards = zones.map((z) => {
    const r = A.teamHuntRate(s, z.id, alive), E = C.ELEMENTS[z.element];
    const top = Math.max(0, ...alive.map((c) => c.lv));
    const risk = !alive.length ? "" : !r.kills ? "perigo" : top >= z.rec ? "facil" : top + 10 >= z.rec ? "medio" : "dificil";
    return `<button class="aq-zone pic ${pick === z.id ? "sel" : ""} ${risk}" style="--elc:${E.color};--pic:url('${plateFor(z.id)}')" data-action="aq-zone:${z.id}"><span>${gi("scale", 22, E.color)}</span><b>${esc(z.name)}</b><small>nv ${z.rec}${z.boss ? " · 👑" : ""}</small><small>${alive.length ? (r.kills ? "~" + fmt(r.kills) + "/h" : "perigoso") : ""}</small></button>`;
  }).join("");
  const firstZone = { perola: 3, fragmento: 4 };
  const dropOdds = (key, odds) => odds ? `1 em ${fmt(Math.round(odds / A.focusMult(s, key, alive)))}` : `só a partir de ${esc(C.huntZones[firstZone[key]]?.name || "zonas mais fundas")}`;
  const zd = (k) => Z?.drops.find((d) => (k === "escama" ? d.item.startsWith("Escama") : k === "perola" ? d.item === "Pérola Abissal" : k === "fragmento" ? d.item === "Fragmento Ancestral" : d.item === "Ovo de cardume"))?.odds;
  const crewHtml = crew.map((c, i) => {
    const f = A.focusOf(a, c.uid);
    return `<div class="ex-mate ${c.hp <= 0 ? "ko" : ""}"><span class="aq-body">${fishArt(c, null, 56)}</span><b>${i === 0 ? "★ " : ""}${esc(fish[c.id].name)}</b><small>nv ${c.lv} · ${el(C.fishElement(c.id))}</small><span class="aq-hp ${hpClass(c.hp)}"><i style="width:${pct(c.hp)}%"></i></span>
      <span class="ex-seek" role="group" aria-label="O que ${esc(fish[c.id].name)} procura">${Object.keys(A.FOCUS).map((k) => `<button class="${f === k ? "on" : ""}" data-action="aq-seek:${enc(c.uid)}|${k}" title="Procurar ${A.FOCUS[k]}" aria-pressed="${f === k}">${gi(SEEK_IC[k], 18)}</button>`).join("")}</span><small class="ex-looking">procura: <b>${f === "escama" && Z ? "Escamas " + C.ELEMENTS[Z.element].name : A.FOCUS[f]}</b></small></div>`;
  }).join("") + Array.from({ length: A.TEAM_SIZE - crew.length }, (_, i) => `<button class="ex-mate empty" data-action="aq-pick:${crew.length + i}">${gi("team", 26)}<small>Vaga livre</small></button>`).join("");
  const heal = [["pocao", "potion", "Poção"], ["pocao-forte", "potion2", "Poção forte"], ["reanimar", "revive", "Reanimar"]];
  return `${a.mission ? '<p class="aq-hint">🧭 A equipe está em missão. A expedição volta quando ela retornar.</p>' : ""}
  <section class="aq-panel">${sceneBanner("caca", `<span title="A equipe toda viaja junta e avança com o jogo aberto">${gi("team", 18)} ${alive.length}/${A.TEAM_SIZE}</span><span title="Abates">${gi("trophy", 18)} ${fmt(a.stats.kills || 0)}</span>`)}
    <div class="ex-go"><small class="ex-step">1. Escolha o destino</small>
    <div class="aq-zones ex-zones">${zoneCards}</div><input type="hidden" id="aq-zone" value="${pick}">
<small class="ex-step">2. Parta com a equipe</small>
    <div class="aq-cta">${a.hunting ? `<button class="danger big" data-action="aq-stop">⏹ Chamar a equipe de volta</button>` : `<button class="primary big" data-action="aq-hunt" ${alive.length && !a.mission ? "" : "disabled"}>▶ Partir com ${alive.length} peixe${alive.length === 1 ? "" : "s"} para ${esc(C.huntZones[pick]?.name || "")}</button>`}
      ${heal.map(([k, ic, n]) => `<button class="aq-pill" data-action="aq-heal:${k}" ${a.items[k] ? "" : "disabled"} title="${n} (no peixe mais ferido)">${gi(ic, 22)} <b>${a.items[k]}</b></button>`).join("")}
      <button class="aq-pill" data-action="aq-incubate" ${a.items.ovo && !a.egg ? "" : "disabled"} title="Pôr ovo na chocadeira">${gi("egg", 22)} <b>${a.items.ovo}</b></button>
      ${a.egg ? `<button class="aq-pill egg ${a.egg.prog >= a.egg.need ? "ready" : ""}" data-action="aq-hatch" ${a.egg.prog >= a.egg.need ? "" : "disabled"}>${gi("egg", 22)} <span class="aq-mini"><i style="width:${Math.floor((100 * a.egg.prog) / a.egg.need)}%"></i></span> ${Math.floor((100 * a.egg.prog) / a.egg.need)}%</button>` : ""}</div>
    </div>
    ${stage(s, a, lead, Z, alive.length)}
    <div class="aq-hunt-stats"><span>${gi("sword", 20)} <b>${zr.kills ? fmt(zr.kills) + "/h" : "perigoso"}</b> abates</span><span>${gi("xp", 20)} <b>${fmt(zr.kills * (Z?.xpKill || 0) * (1 + A.TEAM_HUNT_SHARE * Math.max(0, alive.length - 1)) / Math.max(1, alive.length))}</b> XP/h por peixe</span><span>${gi("coin", 20)} <b>${fmt(zr.kills * (Z?.goldKill || 0))}</b>/h</span><span>${gi("trophy", 20)} ${fmt(a.stats.kills || 0)} abates</span></div>
<small class="ex-step">3. O que cada peixe procura</small>
    <div class="ex-crew">${crewHtml}</div>
    <div class="ex-drops">${["escama", "perola", "fragmento", "ovo"].map((k) => `<span>${gi(SEEK_IC[k], 18)} ${k === "escama" && Z ? "Escama " + C.ELEMENTS[Z.element].name : A.FOCUS[k]}: <b>${dropOdds(k, zd(k))}</b></span>`).join("")}<span>${gi("ticket", 18)} Ficha de Chefe: <b>${dropOdds("ficha", 2500)}</b></span></div>
    <details class="ex-how"><summary>Como funciona?</summary><div class="chips how4"><span class="chip">${gi("team", 22)} <span>Equipe caça junta</span></span><span class="chip">${gi("xp", 22)} <span>Todos ganham XP</span></span><span class="chip">${gi("target", 22)} <span>Mesmo item</span> +${Math.round(A.FOCUS_BONUS * 100)}% 🐟</span><span class="chip">${gi("scale", 22)} → ⬆ <span>evoluir</span></span></div></details>
    <details class="aq-capture" ${a.capture.on ? "open" : ""}><summary>${gi("hook", 22)} Captura automática <span class="aq-tag ${a.capture.on ? "on" : ""}">${a.capture.on ? "LIGADA" : "DESLIGADA"}</span></summary>
    <div class="aq-capgrid"><label class="aq-switch"><input type="checkbox" id="aq-cap-on" ${a.capture.on ? "checked" : ""}><span></span> Tentar capturar</label>
    <label>Raridade mín. <select id="aq-cap-min">${[1, 2, 3, 4, 5].map((r) => `<option value="${r}" ${a.capture.min === r ? "selected" : ""}>${"◆".repeat(r)} ${C.RARITY[r].name}</option>`).join("")}</select></label>
    <label>Anzol <select id="aq-cap-hook">${C.HOOKS.map((h, i) => `<option value="${i}" ${a.capture.hook === i ? "selected" : ""}>${h.name} ×${h.mult} (${a.items["anzol-" + h.id]})</option>`).join("")}</select></label>
    <label>Isca <select id="aq-cap-bait"><option value="">Natural</option>${["isca-porte", "isca-genetica", "isca-pura", "isca-crescimento", "isca-reluzente"].map((b) => `<option value="${b}" ${a.capture.bait === b ? "selected" : ""}>${A.ITEM_NAMES[b]} (${a.items[b]})</option>`).join("")}</select></label>
    <button class="primary" data-action="aq-capture">Salvar</button></div>
    <p class="aq-hint">Cada tentativa gasta 1 anzol; a isca só é gasta se o peixe vier. Vara ${s.gear.rod}: até ${C.RARITY[C.rodMaxRarity(s.gear.rod)].name}. Capturar é <b>muito difícil</b>: chance = base × anzol × vara × força da equipe (nível médio ÷ raridade×20), nunca acima de 1%.</p>
    <div class="cap-odds">${[1, 2, 3, 4, 5].map((r) => { const p = A.huntCaptureChance(s, r, a.capture.hook, s.gear.rod); return `<span class="r${r}"><b>${C.RARITY[r].name}</b>${r > C.rodMaxRarity(s.gear.rod) ? "vara fraca" : p > 0 ? "1 em " + Math.round(1 / p).toLocaleString("pt-BR") : "—"}</span>`; }).join("")}</div></details>
  </section>`;
}

// Palco animado da caça. Só visual: o ritmo vem da taxa real de abates (huntRate), nada muda o estado.
function stage(s, a, act, z, crewN = 1) {
  if (!z) return "";
  const E = C.ELEMENTS[z.element], on = a.hunting && crewN > 0;
  const r = A.teamHuntRate(s, z.id);
  const cyc = r && r.kills ? Math.max(1.6, Math.min(6, 3600 / r.kills)) : 3;
  const pool = fish.filter((f) => f.area === z.id).map((f) => f.id);
  const foes = [0, 1, 2].map((i) => pool.length ? pool[(i * 7 + (z.id * 3)) % pool.length] : i);
  const hit = act ? Math.max(1, Math.round(A.sheet(act).power / 40)) : 0;
  const key = [z.id, act?.uid || "-", on ? 1 : 0].join(":");
  const bubbles = Array.from({ length: 10 }, (_, i) => `<i class="bub" style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.73) % 5).toFixed(2)}s;animation-duration:${(4 + (i % 4)).toFixed(1)}s;--sz:${4 + (i % 4) * 3}px"></i>`).join("");
  return `<div class="aq-stage ${on ? "on" : ""}" data-stage="${key}" style="background-image:linear-gradient(#06182000 40%,#061820b0),url('${arenaFor(pool[0] ?? 0)}');--elc:${E.color};--cyc:${cyc.toFixed(2)}s">
    <div class="aq-rays"></div>${bubbles}<div class="aq-floor"></div>
    <div class="aq-zonetag">${E.icon} ${esc(z.name)} <small>nv ${z.rec}${z.boss ? " · 👑 chefe" : ""}</small></div>
    ${act ? `<div class="aq-hero"><span class="aq-name">${esc(fish[act.id].name)} <small>nv ${act.lv}</small></span><span class="aq-hp ${hpClass(act.hp)}"><i style="width:${pct(act.hp)}%"></i></span><div class="aq-body">${fishArt(act, null, 72)}</div></div>` : ""}
    <div class="ex-follow">${a.team.slice(1).map((u) => a.list.find((x) => x.uid === u)).filter((c) => c && c.hp > 0).map((c, i) => `<span class="aq-body" style="animation-delay:${(i * 0.4).toFixed(1)}s">${fishArt(c, null, 56)}</span>`).join("")}</div>
    ${on ? foes.map((id, i) => `<div class="aq-foe" style="animation-delay:${(i * cyc).toFixed(2)}s"><div class="aq-body">${fishThumb(id)}</div><b class="pop dmg" style="animation-delay:${(i * cyc).toFixed(2)}s">-${fmt(hit)}</b><b class="pop xp" style="animation-delay:${(i * cyc).toFixed(2)}s">+${fmt(z.xpKill)} XP</b></div>`).join("") + `<div class="aq-slash" style="animation-delay:0s"></div>` : ""}
    ${!act ? '<div class="aq-over">Monte a equipe para partir ⭐</div>' : !crewN ? '<div class="aq-over ko">💫 Equipe desmaiada — use Reanimar</div>' : !on ? '<div class="aq-over">⏸ No porto — escolha o destino e parta</div>' : ""}
  </div>`;
}

// Seletor de vaga: peixes disponíveis em ranking (poder), com abas Reserva / Da pesca e filtro por elemento.
function picker(s, a) {
  if (aqUi.pick == null) return "";
  const tabSel = aqUi.pickTab || "reserva", elf = aqUi.pickEl ?? -1;
  const res = a.list.filter((c) => !a.team.includes(c.uid) && (elf < 0 || C.fishElement(c.id) === elf)).map((c) => ({ c, sh: A.sheet(c) })).sort((x, y) => y.sh.power - x.sh.power);
  const bag = s.bag.filter((c) => !c.protected && (elf < 0 || C.fishElement(c.id) === elf)).map((c) => ({ c, i: A.identity({ uid: c.uid, id: c.id, w: c.weight, b: "", v: 6, ph: C.wildPhase(c.uid) }) })).sort((x, y) => y.i.grade - x.i.grade || fish[y.c.id].rarity - fish[x.c.id].rarity).slice(0, 40);
  const medal = (n) => (n === 0 ? "🥇" : n === 1 ? "🥈" : n === 2 ? "🥉" : "#" + (n + 1));
  const rows = tabSel === "reserva"
    ? res.map(({ c, sh }, n) => `<button class="pk-row" style="--elc:${C.ELEMENTS[sh.idt.element].color}" data-action="aq-pickset:${enc(c.uid)}"><span class="pk-rank">${medal(n)}</span><span class="aq-sprite">${fishArt(c, null, 56)}</span><span class="pk-info"><b>${esc(sh.name)}</b><small>Nv ${sh.lv} · ${sh.phase} · ${"★".repeat(Math.max(1, Math.round(sh.idt.grade / 2)))}</small></span><span class="pk-pow">${gi("sword", 16)} ${fmt(sh.power)}</span><span class="pk-hp aq-hp ${hpClass(c.hp)}"><i style="width:${pct(c.hp)}%"></i></span></button>`).join("") || '<p class="aq-hint">Nenhum peixe na reserva. Veja a aba "Da pesca".</p>'
    : bag.map(({ c, i }, n) => `<button class="pk-row" style="--elc:${C.ELEMENTS[C.fishElement(c.id)].color}" data-action="aq-pickadopt:${enc(c.uid)}"><span class="pk-rank">${medal(n)}</span><span class="aq-sprite">${fishThumb(c.id)}</span><span class="pk-info"><b>${esc(fish[c.id].name)}${i.special ? " ✦" : ""}</b><small>${"◆".repeat(fish[c.id].rarity)} · ${c.weight} kg · nota ${i.grade.toFixed(1)}</small></span><span class="pk-pow tag-new">RECRUTAR</span></button>`).join("") || '<p class="aq-hint">Sem peixes livres na mochila. Pesque mais!</p>';
  return `<div class="pk-back" data-action="aq-pickclose"></div><section class="pk-sheet" role="dialog" aria-label="Escolher peixe para a vaga ${aqUi.pick + 1}">
    <header><b>${gi("team", 22)} Vaga ${aqUi.pick + 1}</b><button class="pk-x" data-action="aq-pickclose" aria-label="Fechar">✕</button></header>
    <nav class="pk-tabs"><button class="${tabSel === "reserva" ? "on" : ""}" data-action="aq-picktab:reserva">${gi("fish", 18)} Reserva <i>${a.list.length - a.team.length}</i></button><button class="${tabSel === "pesca" ? "on" : ""}" data-action="aq-picktab:pesca">${gi("backpack", 18)} Da pesca <i>${s.bag.filter((c) => !c.protected).length}</i></button></nav>
    <div class="pk-els"><button class="${elf < 0 ? "on" : ""}" data-action="aq-pickel:-1">Todos</button>${C.ELEMENTS.map((e, i) => `<button class="${elf === i ? "on" : ""}" style="--elc:${e.color}" data-action="aq-pickel:${i}" title="${e.name}">${e.icon}</button>`).join("")}</div>
    <div class="pk-list">${rows}</div></section>`;
}
function flow(s, a) {
  const steps = [["hook", "Pesque", "na pesca normal"], ["backpack", "Recrute", "peixes da mochila"], ["bait", "Alimente", "e suba de nível"], ["target", "Missões", "e caça"], ["crown", "Evolua", "e vença chefes"]];
  const at = !a.list.length ? 1 : a.list.every((c) => c.lv < 5) ? 2 : !a.missionsDone && !a.stats.kills ? 3 : 4;
  if (at >= 4) return ""; // guia some quando o básico já foi feito
  return `<div class="tm-flow">${steps.map(([ic, t, d], i) => `<div class="tm-step ${i < at ? "done" : i === at ? "now" : ""}"><span>${gi(ic, 26)}</span><b>${t}</b><small>${d}</small></div>`).join('<i class="tm-arrow">›</i>')}</div>`;
}
function missionsTab(s, a, now = Date.now()) {
  const cur = a.mission, pw = A.teamPower(s);
  const m = cur && A.TEAM_MISSIONS.find((x) => x.id === cur.id);
  const left = cur ? A.missionLeft(s, now) : 0;
  const hhmm = (ms) => { const t = Math.ceil(ms / 60000); return t >= 60 ? Math.floor(t / 60) + "h" + String(t % 60).padStart(2, "0") : t + "min"; };
  const running = m ? `<section class="aq-panel tm-running ${left ? "" : "ready"}" style="background-image:linear-gradient(#06141666,#061416cc),url('assets/art/missoes/${m.id}.webp')"><div class="tm-boat">${cur.team.map((u) => { const c = a.list.find((x) => x.uid === u); return c ? `<span class="aq-body">${fishArt(c, null, 56)}</span>` : ""; }).join("")}</div>
      <b>${gi(m.icon, 22)} ${esc(m.name)}</b><span class="aq-cap"><i style="width:${(100 * (m.ms - left)) / m.ms}%"></i></span>
      ${left ? `<small>Volta em ${hhmm(left)} · chance de sucesso ${Math.round(A.missionOdds(cur.power, m.power) * 100)}%</small>` : `<button class="primary big" data-action="aq-mclaim">${gi("chest", 22)} Receber recompensa</button>`}</section>` : "";
  return `${flow(s, a)}${running}<section class="aq-panel"><div class="aq-head"><span>${gi("target", 24)} MISSÕES DA EQUIPE <i class="tip" title="Mande a equipe e volte depois. Quanto mais poder, maior a chance de sucesso; se falhar, ainda volta com 30% do prêmio.">ⓘ</i></span><small>${gi("sword", 14)} poder da equipe <b>${fmt(pw)}</b> · ${a.missionsDone || 0} concluídas</small></div>
    <div class="aq-grid tm-missions">${A.TEAM_MISSIONS.map((x) => { const odds = A.missionOdds(pw, x.power); return `<div class="aq-card tm-mission ${odds >= 0.7 ? "good" : odds >= 0.4 ? "ok" : "hard"}"><span class="ms-art" style="background-image:url('assets/art/missoes/${x.id}.webp')"><i>⏱ ${hhmm(x.ms)}</i><i title="Poder recomendado">${gi("sword", 14)} ${fmt(x.power)}</i></span><b>${esc(x.name)}</b><span class="tm-odds"><i style="width:${Math.round(odds * 100)}%"></i><em>${Math.round(odds * 100)}%</em></span><span class="rw"><i>${gi("coin", 20)}${fmt(x.gold)}</i><i>${gi("scale", 20)}${x.scales}</i><i>${gi("xp", 20)}${fmt(x.xp)}</i>${x.item ? `<i title="${A.ITEM_NAMES[x.item]}">${itemPic(x.item, 24, ITEM_IC[x.item])}1</i>` : ""}</span><button class="primary" data-action="aq-mission:${x.id}" ${cur || !a.team.length ? "disabled" : ""}>Enviar</button></div>`; }).join("")}</div></section>`;
}
var ITEM_IC = { "anzol-ferro": "hook", "anzol-aco": "hook", "anzol-titanio": "hook", "anzol-abissal": "hook", "isca-porte": "bait", "isca-genetica": "bait", "isca-pura": "bait", "isca-crescimento": "bait", "isca-reluzente": "bait", pocao: "potion", "pocao-forte": "potion2", reanimar: "revive", ficha: "ticket", ovo: "egg", perola: "pearl", fragmento: "fragment" };
// Aquário de vidro desenhado em CSS: a água tem a cor da raridade.
const bowl = (r, w, inside = "") => `<i class="bowl" style="--tc:${A.TANKS[r].color};--bw:${w}px" aria-hidden="true"><em></em>${inside}</i>`;
function nurseryTab(s, a) {
  const tanks = a.tanks || [], inUse = tanks.filter((t) => t.on).length, frags = a.items.fragaq || 0, lead = a.team[0];
  const reg = new Set(tanks.flatMap((t) => t.slots));
  const opts = (cur) => `<option value="">— vazio —</option>${a.list.filter((c) => c.uid !== lead && (!reg.has(c.uid) || c.uid === cur)).sort((x, y) => y.lv - x.lv).map((c) => `<option value="${esc(c.uid)}" ${c.uid === cur ? "selected" : ""}>${esc(fish[c.id].name)} · nv ${c.lv}</option>`).join("")}`;
  const card = (t) => { const T = A.TANKS[t.r]; return `<div class="tank-card ${t.on ? "on" : ""}" style="--tc:${T.color}"><div class="tank-top"><b>Aquário ${T.name}</b><small>#${String(t.n).padStart(6, "0")}</small></div><div class="tank-view">${bowl(t.r, 104, t.on ? t.slots.map((u) => { const c = u && a.list.find((x) => x.uid === u); return c ? `<span class="bowl-fish">${fishThumb(c.id, "small")}</span>` : ""; }).join("") : "")}<span class="tank-share" title="Fatia extra de XP">⭐ ${Math.round(T.share * 100)}%</span></div>${t.on ? t.slots.map((u, k) => { const c = u && a.list.find((x) => x.uid === u); return `<div class="tank-slot"><select data-tank="${t.n}|${k}" aria-label="Peixe do posto ${k + 1}">${opts(u)}</select></div>`; }).join("") : `<p class="muted small">${gi("bank", 14)} guardado</p>`}<div class="tank-btns"><button class="linkish" data-action="aq-tankuse:${t.n}">${t.on ? "⏸" : "▶"}</button>${t.on ? "" : `<input class="qty tank-price" id="tp-${t.n}" type="number" min="1" max="100000" value="100" aria-label="Preço em diamantes"><button data-action="aq-tanklist:${t.n}" title="Anunciar no Mercado de diamantes">♦</button>`}</div></div>`; };
  const cnt = (r) => tanks.filter((t) => t.r === r).length;
  const fp = Math.min(100, (frags / A.TANK_FRAGS) * 100);
  return `<section class="aq-panel">${sceneBanner("viveiros")}<div class="aq-head"><span>${gi("nursery", 24)} AQUÁRIOS <i class="tip" title="Só o líder vai à expedição e leva 100% do XP. Peixes em aquários em uso ganham uma fatia extra. O líder não entra em aquário.">ⓘ</i></span><span class="chip">${gi("team", 14)} ${inUse}/${A.TANK_IN_USE}</span></div>
  <div class="tank-craft"><div class="frag-meter" title="Fragmentos de Aquário: caem na Fossa dos Troféus">${gi("chest", 22)}<div class="pbar gold"><i style="width:${fp}%"></i><span>${frags}/${A.TANK_FRAGS}</span></div></div><button class="primary" data-action="aq-tankcraft" ${frags >= A.TANK_FRAGS ? "" : "disabled"}>${gi("box", 16)} Fabricar</button>
  <button data-action="aq-tankmerge:0" title="5 Comum → 1 Incomum" ${cnt(0) >= A.TANK_MERGE ? "" : "disabled"}>${bowl(0, 24)} 5 ▸ ${bowl(1, 24)} 1 <small>${cnt(0)}/5</small></button><button data-action="aq-tankmerge:1" title="5 Incomum → 1 Raro" ${cnt(1) >= A.TANK_MERGE ? "" : "disabled"}>${bowl(1, 24)} 5 ▸ ${bowl(2, 24)} 1 <small>${cnt(1)}/5</small></button></div>
  <div class="tank-odds">${A.TANKS.map((T) => `<span style="--tc:${T.color}" title="${T.name}: ${Math.round(T.share * 100)}% do XP, ${T.slots} posto(s), chance ${(T.chance * 100).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}%">${bowl(A.TANKS.indexOf(T), 58)}<b>${T.name}</b><em>⭐ ${Math.round(T.share * 100)}%${T.slots > 1 ? " · 🐟×" + T.slots : ""}</em><small>🎲 ${(T.chance * 100).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}%</small></span>`).join("")}</div>
  <div class="tank-grid">${tanks.length ? tanks.slice().sort((x, y) => y.on - x.on || y.r - x.r).map(card).join("") : `<p class="empty-ic tank-empty">${bowl(0, 110, `<span class="bowl-fish">${fishThumb(0, "small")}</span>`)}<small>🧩 ${A.TANK_FRAGS} ▸ 1</small></p>`}</div></section>`;
}

function shopTab(s, a) {
  return `<section class="aq-panel">${sceneBanner("loja", `<span title="Ouro">${gi("coin", 18)} ${fmt(s.coins)}</span>`)}<div class="aq-grid">${Object.entries(A.ITEM_PRICES).map(([k, p]) => `<div class="aq-card shop"><span class="aq-shop-ic">${itemPic(k, 64, ITEM_IC[k])}</span><b>${A.ITEM_NAMES[k]}</b><small>${gi("coin", 14)} ${fmt(p)} · 🎒 <b>${a.items[k]}</b></small><span class="aq-buy"><button data-action="aq-buy:${k}|1">+1</button><button data-action="aq-buy:${k}|10">+10</button><button data-action="aq-buy:${k}|100">+100</button></span></div>`).join("")}</div></section>
  <section class="aq-panel"><div class="aq-head"><span>${gi("fragment", 24)} <span>MATERIAIS RAROS</span></span><small>🌊 <span>só caçando</span></small></div><div class="aq-grid">${C.ELEMENTS.map((e, i) => `<div class="aq-card shop" style="--elc:${e.color}"><span class="aq-shop-ic">${scalePic(i, 60)}</span><b>${e.name}</b><small title="Escamas">× ${fmt(a.scales[i])}</small></div>`).join("")}${[["perola", "pearl"], ["fragmento", "fragment"], ["ovo", "egg"]].map(([k, ic]) => `<div class="aq-card shop"><span class="aq-shop-ic">${itemPic(k, 60, ic)}</span><b>${A.ITEM_NAMES[k]}</b><small>${a.items[k]}</small></div>`).join("")}</div></section>`;
}

// Escada da arena: cada divisão tem o peixe do próprio nome (900 de Elo e +200 por degrau).
const TIER_FISH = ["Lambari", "Tambaqui", "Tucunaré", "Pirarucu", "Dourado"].map((n) => fish.find((f) => f.name === n)?.id ?? 0);
const arenaLadder = (elo) => { const now = A.tierOf(elo).tier; return `<div class="ar-ladder">${A.TIERS.map((n, i) => `<div class="${i === now ? "now" : i < now ? "done" : "far"}" style="--s:${62 + i * 12}px" title="${n} · Elo ${900 + i * 200}"><span>${fishThumb(TIER_FISH[i])}</span><b>${n}</b><small data-raw>${900 + i * 200}</small></div>`).join("")}</div>`; };
function arenaTab(s, a) {
  const ar = aqUi.arena;
  if (!ar) return `<section><p>Carregando arena…</p><button data-action="aq-arena-load">Atualizar</button></section>`;
  if (ar.error) return `<section><p>${esc(ar.error)}</p><button data-action="aq-arena-load">Tentar de novo</button></section>`;
  const me = ar.me;
  const wr = me.fights ? Math.round((me.wins / me.fights) * 100) : 0;
  return `<section class="aq-panel">${sceneBanner("arena", `<span title="Temporada ${esc(ar.season)}">${gi("crown", 18)} ${esc(me.tier.name)} ${esc(me.tier.div)}</span>`)}
    <div class="arena-stats"><span class="chip big" title="Elo">${gi("ranking", 18)} <b>${me.elo}</b></span><span class="chip big" title="Lutas restantes hoje">${gi("sword", 18)} <b>${me.left}</b></span>${me.titles?.length ? `<span class="chip big" title="${me.titles.map(esc).join(", ")}">${gi("medal", 18)} <b>${me.titles.length}</b></span>` : ""}</div>
    ${arenaLadder(me.elo)}
    <div class="pbar green" title="Vitórias"><i style="width:${wr}%"></i><span>${gi("trophy", 14)} ${me.wins}/${me.fights} · ${wr}%</span></div>
    ${me.reward ? `<button class="primary" data-action="aq-arena-claim">${gi("chest", 18)} ${me.reward.scales} · ${me.reward.perola} · ${fmt(me.reward.gold)}</button>` : ""}
    <div class="def-row" title="Defesa registrada">${gi("tower", 18)}${me.defense ? me.defense.map((d) => `<span class="aq-sprite" title="${esc(fish[d.id].name)} nv ${d.lv}">${fishThumb(d.id)}<small>${d.lv}</small></span>`).join("") : '<small class="muted">—</small>'}</div>
    <div class="icon-row"><button data-action="aq-arena-def" title="Registrar time atual como defesa">${gi("tower", 18)} Defesa</button><button class="primary" data-action="aq-arena-fight" ${me.defense ? "title=\"Lutar na arena\"" : "disabled title=\"Registre sua Defesa primeiro (botão ao lado)\""}>${gi("sword", 18)} Lutar</button><button data-action="aq-arena-load" title="Atualizar" aria-label="Atualizar">⟳</button></div>
  </section>
  <section class="aq-panel"><div class="aq-head"><span>${gi("trophy", 24)} <span>RANKING</span></span></div>${ar.top.length ? `<div class="rk-list">${ar.top.map((p, i) => `<div class="rk-row"><b>${["🥇", "🥈", "🥉"][i] || i + 1 + "º"}</b><span class="ar-t" title="${esc(p.tier.name)} ${esc(p.tier.div)}">${fishThumb(TIER_FISH[p.tier.tier] ?? TIER_FISH[0])}</span><span data-raw>${esc(p.name || "?")}</span><small title="Poder">💪 ${fmt(p.power)}</small><em data-raw>${p.elo}</em></div>`).join("")}</div>` : `<div class="ar-empty"><span>🏆</span><b>Seja o primeiro!</b></div>`}</section>`;
}


export { battleLog } from "./battleview.js?v=2.0.0-03a89e73";
const relicOwned = (a) => Object.keys(a.items).find((k) => /^rel\d+$/.test(k) && a.items[k] > 0) || "";
function bossTab(s, a) {
  const team = A.snapshot(s), fichas = a.items.ficha || 0;
  const help = "Cada ficha = 1 luta. Fichas caem na Fossa dos Troféus (Expedição) ou no mercado. O chefe luta no nível dele e bate +25% por vaga do time abaixo desse nível. A relíquia ★ é exclusiva e vale 1 refino grátis.";
  const cards = A.BOSSES.map((b) => {
    const under = 5 - team.filter((f) => f.lv >= b.lv).length, ex = C.areaElement(b.area), E = C.ELEMENTS[ex];
    const sp = fish.filter((f) => f.area === b.area).sort((x, y) => y.rarity - x.rarity)[0];
    const drops = b.rewards.map((r) => {
      const relic = r.item === b.relic, have = r.item === "escamas" ? a.scales[ex] || 0 : a.items[r.item] || 0;
      const name = r.item === "escamas" ? r.qty + " escamas " + E.name : A.ITEM_NAMES[r.item];
      const ic = r.item === "escamas" ? scalePic(ex, 26) : (relic ? gi("crown", 22) : itemPic(r.item, 26, ITEM_IC[r.item]));
      return `<span class="bdrop${relic ? " relic" : ""}" title="${esc(name)} · 1 em ${r.odds} · você tem ${fmt(have)}">${ic}<b>${(100 / r.odds).toFixed(r.odds > 50 ? 1 : 0)}%</b><small>${fmt(have)}</small></span>`;
    }).join("");
    const req = [["ticket", fichas, 1]];
    return `<div class="aq-card boss bcard ${under ? "" : "ready"}" style="--elc:${E.color}">
      <span class="aq-lv">Nv ${b.lv}</span><button class="aq-sprite boss-sprite binfo-btn lair" style="background-image:linear-gradient(#06182030,#061820b0),url('${plateFor(b.area)}')" data-action="aq-bossinfo:${b.id}" title="Ver prêmios completos">${sp ? fishThumb(sp.id) : ""}<i class="binfo-i">ⓘ</i></button>
      <b class="bname" title="${esc(b.name)}">👑 ${esc(b.name.replace(/^Chefe de /, ""))}</b>
      <div class="btags"><span title="Peixes do chefe">${gi("team", 13)} ${b.size}</span><span title="Fase">${C.PHASES[b.ph].name}</span><span title="Elemento" style="color:${E.color}">${E.icon || "●"}</span></div>
      ${aqUi.bossInfo === b.id ? `<div class="binfo">${b.rewards.map((r) => { const relic = r.item === b.relic, have = r.item === "escamas" ? a.scales[ex] || 0 : a.items[r.item] || 0, ic = r.item === "escamas" ? scalePic(ex, 30) : (relic ? gi("crown", 24) : itemPic(r.item, 30, ITEM_IC[r.item])); return `<div class="${relic ? "relic" : ""}" title="${esc(r.item === "escamas" ? "Escamas " + E.name : A.ITEM_NAMES[r.item])}">${ic}<b>${r.qty > 1 ? r.qty + "× " : ""}${(100 / r.odds).toFixed(r.odds > 50 ? 2 : 0)}%</b><small>🎒 ${fmt(have)}</small></div>`; }).join("")}</div>` : `<div class="bdrops">${drops}</div>`}
      <span class="bpen ${under ? "bad" : "ok"}" title="${under ? under + " vaga(s) do time abaixo do nível " + b.lv : "Time todo no nível"}">${under ? "⚠ +" + under * 25 + "% dano" : "✔ sem penalidade"}</span>
      <button class="primary" data-action="aq-boss:${b.id}" ${fichas > 0 && team.length ? "" : "disabled"}>⚔ Lutar ${reqChips(req)}</button></div>`;
  }).join("");
  return `<section class="aq-panel">${sceneBanner("chefes", `<span title="Fichas de chefe">${gi("ticket", 18)} ${fichas}</span><span title="Chefes vencidos">${gi("trophy", 18)} ${a.stats.bosses || 0}</span><button class="aq-help" title="${help}" aria-label="${help}">?</button>`)}
  <div class="aq-grid bgrid">${cards}</div></section>`;
}
// Ensaio da Torre numa cópia do time: até que andar a equipe costuma chegar hoje (os adversários do dia são fixos).
let towerMemo = { key: "", floor: 0 };
export function towerGuess(s, now = Date.now()) {
  const a = s.aqua;
  if (!a?.team?.length) return 0;
  const key = new Date(now).toISOString().slice(0, 10) + a.team.join() + A.teamPower(s);
  if (towerMemo.key === key) return towerMemo.floor;
  const runs = [1, 2, 3].map((seed) => {
    const t = { ...s, coins: 0, aqua: structuredClone(a) };
    t.aqua.tower = { day: "", best: 0, weekBest: 0, floor: 0, week: "" }; t.aqua.items.ficha = 10;
    let x = seed * 7919;
    return A.climbTower(t, 100, now, () => (x = (x * 48271) % 2147483647) / 2147483647).floor || 0;
  }).sort((x, y) => x - y);
  towerMemo = { key, floor: runs[1] };
  return runs[1];
}
export const towerPick = (s) => { const g = towerGuess(s); return g < 10 ? 0 : Math.floor(g / 10) * 10; };
function towerTab(s, a) {
  const tw = a.tower || { day: "", best: 0, weekBest: 0, floor: 0 }, today = new Date().toISOString().slice(0, 10), done = tw.day === today;
  const floors = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10];
  const here = done ? Math.floor(tw.floor / 10) * 10 : 0, pick = done ? 0 : towerPick(s);
  return `<section class="aq-panel">${sceneBanner("torre", `<span title="Hoje">${gi("tower", 18)} ${done ? tw.floor : "livre"}</span><span title="Recorde">${gi("trophy", 18)} ${tw.best}</span><span title="Melhor da semana">${gi("medal", 18)} ${tw.weekBest}</span><span title="Fichas: 1 a cada 10 andares. Poções não valem na Torre.">${gi("ticket", 18)} ${a.items.ficha}</span>`)}
  <div class="tw-stack painted">${floors.map((f) => { const can = !done && a.items.ficha >= f / 10, beat = tw.best >= f; return `<div class="tw-floor ${beat ? "beat" : ""} ${done && tw.floor >= f ? "today" : ""} ${f === pick ? "pick" : ""}"><span class="tw-n">${f}</span>${here === f && a.team[0] ? `<span class="tw-me aq-body" title="Sua equipe">${fishArt(a.list.find((x) => x.uid === a.team[0]), null, 44)}</span>` : ""}<span class="tw-info">${gi("crown", 22)} <b>Nv ${A.towerLevel(f)}</b>${f === pick ? '<i class="tw-pick" title="Até onde sua equipe costuma chegar hoje">👍 ideal</i>' : ""}</span><span class="tw-rw">${gi("pearl", 18)} ${Math.ceil(f / 20)} ${gi("coin", 18)} ${(5000 * (f / 10) ** 2).toLocaleString("pt-BR")}</span><button class="${can && (!pick || f <= pick) ? "primary" : ""}" data-action="aq-tower:${f}" ${can ? `title="Subir até o andar ${f} (gasta ${f / 10} ficha${f > 10 ? "s" : ""})"` : `disabled title="${done ? "Você já subiu hoje — volte amanhã" : `Precisa de ${f / 10} ficha${f > 10 ? "s" : ""} de chefe (você tem ${a.items.ficha || 0})`}"`}>${gi("ticket", 16)} ×${f / 10}</button></div>`; }).join("")}</div></section>`;
}
function trainTab(s, a) {
  const tr = aqUi.train;
  return `<section class="aq-panel">${sceneBanner("treino", `<span title="Sem custo, sem XP, não perde vida">${gi("target", 18)} grátis</span>`)}<div class="train-card" style="background-image:url('${plateFor(tr.area)}')"><div class="tc-foes" title="Adversários">${A.trainingFoes(tr.lv, tr.area).map((c, i) => `<span style="animation-delay:${i * -0.7}s">${fishThumb(c.id)}</span>`).join("")}</div><label title="Nível dos adversários">⭐ <input id="aq-train-lv" type="number" min="1" max="500" value="${tr.lv}" class="qty"></label><label title="Ponto de pesca">🗺️ <select id="aq-train-area">${C.huntZones.map((z) => `<option value="${z.id}" ${tr.area === z.id ? "selected" : ""}>${esc(z.name)}</option>`).join("")}</select></label><button class="primary" data-action="aq-train">⚔ <span>Lutar</span></button></div></section>`;
}
// Calculadora (janela): escolhe espécie, genes, qualidade, pureza e brilhante; mostra nota, fase futura e combate.
const ROMAN = ["I", "II", "III", "IV", "V"];
const nf = (v, d = 3) => v.toFixed(d).replace(".", ",");
function calcTab(s) {
  const k = aqUi.calc, f = fish[k.id] || fish[0], ph = k.ph || 0, a = s.aqua || A.freshAqua();
  const base = A.baseStats(k.id), mul = (p) => C.PHASES[p].mult * (1 + C.PURITY[k.purity].bonus) * (1 + 0.08 * k.q) * (k.special ? C.SHINY_MULT : 1);
  const st = (p, lv) => base.map((b, i) => Math.floor(((b * 2 + k.genes[i]) * lv / 100 + (i === 0 ? lv + 10 : 5)) * mul(p)));
  const pow = (p, lv) => st(p, lv).reduce((x, y) => x + y, 0);
  const g = C.grade({ genes: k.genes, purity: k.purity, quality: k.q, special: k.special });
  // Inicial: parte da nota real da fase e soma a diferença do que foi mudado (genes, qualidade, pureza, brilhante).
  const notaAt = (p) => (k.ini && k.uid ? Math.max(0, Math.min(10, A.sheet({ uid: k.uid, id: k.id, w: 0, b: "", lv: k.lv, xp: 0, ph: p, rf: [0, 0, 0, 0, 0, 0], hp: 1, v: 5, ini: true, sh: k.sh0 }).idt.grade + g - (k.g0 ?? g))) : C.phaseNota(g, p, k.special));
  const nota = notaAt(ph), tier = C.notaTier(nota), next = C.NOTA_TIERS.find((t) => t.min > nota), R = C.MARKET_RULE;
  const mkRule = `nota ${R.grade}+ ou pureza ${C.PURITY[R.purity].name}+/brilhante`;
  const mk = nota >= R.grade || k.purity >= R.purity || k.special, mega = C.PHASES.length - 1, megaNota = notaAt(mega), megaTier = C.notaTier(megaNota);
  const megaLv = Math.max(k.lv, C.PHASES[mega].level);
  const fakeC = (p) => ({ uid: k.uid || "calc", id: k.id, ph: p, sh: k.special, ini: k.ini });
  const gsum = k.genes.reduce((x, y) => x + y, 0), bsum = base.reduce((x, y) => x + y, 0), bmax = Math.max(...base);
  const parts = [["Genes (soma)", (gsum / 186) * 5], ["Qualidade", k.q * 1.5], ["Pureza", [0, 0.35, 0.65, 0.85, 1][k.purity] * 3], ["Brilhante", k.special ? 0.5 : 0]];
  const tot = parts.reduce((x, y) => x + y[1], 0) || 1;
  const order = C.STATS.map((n, i) => i).sort((x, y) => base[y] - base[x]);
  const head = `<div class="pc-head"><h2>CALCULADORA DE PEIXE</h2><button class="pc-x" data-action="aq-calcclose" aria-label="Fechar">✕</button></div>
    <div class="pc-tabs"><button class="${k.tab !== "cmp" ? "on" : ""}" data-action="aq-calctab:calc">Calcular peixe</button><button class="${k.tab === "cmp" ? "on" : ""}" data-action="aq-calctab:cmp">Comparar peixes</button></div>`;
  if (k.tab === "cmp") {
    const [ua, ub] = aqUi.cmp || [];
    const opts = (u) => `<option value="">— escolher —</option>` + a.list.map((c) => `<option value="${esc(c.uid)}" ${c.uid === u ? "selected" : ""}>${esc(fish[c.id].name)} · Nv ${c.lv} · ${A.identity(c).grade.toFixed(2)}</option>`).join("");
    return `<div class="pc-overlay"><section class="pc-modal" role="dialog" aria-label="Calculadora">${head}
      <div class="pc-cmp-pick"><label>Peixe A <select id="pc-ca" class="pc-sel">${opts(ua)}</select></label><label>Peixe B <select id="pc-cb" class="pc-sel">${opts(ub)}</select></label></div>
      ${compareBox(a) || '<p class="muted">Escolha dois peixes seus para comparar.</p>'}</section></div>`;
  }
  const genes = C.STATS.map((n, i) => `<label><small>${n.toUpperCase()}</small><input class="pc-in calc-gene" type="number" min="1" max="31" value="${k.genes[i]}"><i style="--w:${(k.genes[i] / 31) * 100}%"></i></label>`).join("");
  const pur = C.PURITY.map((p, i) => `<button class="${k.purity === i ? "on" : ""}" title="${p.name}" data-action="aq-calcp:${i}">${ROMAN[i]}</button>`).join("");
  const phs = C.PHASES.map((p, i) => `<button class="${i === ph ? "on" : ""}" data-action="aq-calcph:${i}" aria-pressed="${i === ph}">${p.name}</button>`).join("");
  const partBars = parts.map(([n, v]) => `<div class="pc-bar"><span>${n}<small>${Math.round((v / tot) * 100)}%</small></span><i><em style="width:${(v / tot) * 100}%"></em></i><b>${Math.round((v / tot) * 100)}%</b></div>`).join("");
  const statBars = order.map((i) => `<div class="pc-bar">${statName(i)}<i><em class="${i === order[0] ? "top" : ""}" style="width:${(base[i] / bmax) * 100}%"></em></i><b>${base[i]}</b></div>`).join("");
  return `<div class="pc-overlay"><section class="pc-modal" role="dialog" aria-label="Calculadora">${head}
    <p class="chips pc-sum"><span>🧬 Genes</span>+<span>✦ Qualidade</span>+<span>💧 Pureza</span>+<span>✨ Brilhante</span>=<span><b>★ Nota</b></span></p>
    ${k.uid ? `<div class="pc-note">▣ Números de ${esc(f.name)} Nv${k.lv}, trazidos da ficha.</div>` : ""}
    <div class="pc-grid"><div class="pc-left">
      <small class="pc-lab">ESPÉCIE</small>
      <label class="pc-species"><span class="pc-mini">${fishArt(fakeC(0), { special: k.special }, 34)}</span><select id="calc-id" class="pc-in">${fish.map((x) => `<option value="${x.id}" ${x.id === k.id ? "selected" : ""}>#${x.id + 1} ${esc(x.name)}</option>`).join("")}</select></label>
      <small class="pc-lab">GENE POR ATRIBUTO <em>soma ${gsum}</em></small>
      <div class="pc-genes">${genes}</div>
      <div class="pc-row2"><div><small class="pc-lab">QUALIDADE <em>0–100%</em></small><div class="pc-q"><input id="calc-q" aria-label="Qualidade em %" class="pc-in" type="number" min="0" max="100" value="${Math.round(k.q * 100)}"><input id="calc-qr" aria-label="Qualidade (barra)" class="pc-in" type="range" min="0" max="100" value="${Math.round(k.q * 100)}"></div></div>
        <div><small class="pc-lab">PUREZA <em>I–V</em></small><div class="pc-pur">${pur}</div></div></div>
      <small class="pc-lab">BRILHANTE <em>nota ×1,5 · atributos ×4</em></small>
      <button class="pc-shiny ${k.special ? "on" : ""}" data-action="aq-calcs">✨ Brilhante</button>
      <div class="pc-row2 end"><label class="pc-lv"><small class="pc-lab">NÍVEL</small><input id="calc-lv" class="pc-in" type="number" min="1" max="500" value="${k.lv}"></label><button class="pc-clear" data-action="aq-calcreset">Limpar</button></div>
    </div><div class="pc-hero" style="--nc:${tier.color}">
      <div class="pc-stage lit" style="${stageArt(k.id)}"><span class="pc-fish">${fishArt(fakeC(ph), { special: k.special }, 200)}</span></div>
      <div class="pc-phs">${phs}</div>
      <b class="pc-nota">${nf(nota)}<small> / 10,0</small></b><span class="pc-tier">${tier.name}</span>
      ${notaLadder(nota)}
      <small class="pc-next">${next ? `↑ faltam <b>${nf(next.min - nota)}</b> para <b>${next.name}</b>` : "Topo da escada"}</small>
      <span class="pc-mk ${mk ? "ok" : ""}">${mk ? "✔ atinge" : "✕ não atinge"} o Mercado (${mkRule})</span>${mk ? `<button class="mkt-btn" data-action="mkt-like:${k.id}">♦ Ver no Mercado</button>` : ""}
    </div></div>
    <div class="pc-box"><h4>✦ POTENCIAL NA EVOLUÇÃO MEGA</h4><div class="pc-mega" style="--nc:${megaTier.color}"><span>${fishArt(fakeC(mega), { special: k.special }, 76)}</span><div><b>Mega ${esc(f.name)}</b><p>N= <b class="nc">${nf(megaNota)}</b> <small>${megaTier.name}</small></p><small>⚔ ${fmt(pow(mega, megaLv))} de poder no nv ${megaLv} · ${megaNota >= R.grade || k.purity >= R.purity || k.special ? "atinge o Mercado" : "abaixo do Mercado"}</small></div></div></div>
    <div class="pc-cols"><div class="pc-box"><h4>Σ DE ONDE VEM A NOTA</h4>${partBars}</div>
      <div class="pc-box"><h4>★ PESO DE CADA ATRIBUTO NA NOTA</h4>${statBars}</div></div>
    <div class="pc-box"><h4>⚔ EM COMBATE</h4><div class="pc-combat">
      <span><small>MULTIPLICADOR DE ATRIBUTOS</small><b>×${nf(mul(ph), 2)}</b><em>${C.PHASES[ph].name} · Pureza ${ROMAN[k.purity]}</em></span>
      <span><small>PODER (AGORA)</small><b>⚔ ${fmt(pow(ph, k.lv))}</b><em>Nv${k.lv}</em></span>
      <span><small>PODER NO MÁXIMO</small><b>⚔ ${fmt(pow(mega, C.LEVEL_MAX))}</b><em>Mega Nv${C.LEVEL_MAX}</em></span>
      <span><small>VIDA DE COMBATE</small><b>${fmt(st(ph, k.lv)[0])}</b><em>Nv${k.lv}</em></span></div>
      <p class="chips">${C.PHASES.slice(1).map((p) => `<span><span>${p.name}</span> ×${p.mult}</span>`).join("")}</p></div>
  </section></div>`;
}
import { stageArt, statName, geneDots, bornCard } from "./fishstage.js?v=2.0.0-03a89e73";
export { ITEM_IC };
// Escolha do peixe inicial (uma única vez). Mostra a linha de evolução de cada um.
export function starterPick(s) {
  const a = s.aqua || A.freshAqua();
  if (a.starter) return "";
  const stage = (id, ph) => `<span class="aq-sprite">${fishArt({ id, ph }, null, 46)}<small>${C.PHASES[ph].name}</small></span>`;
  return `<section class="starter-pick"><div class="ev-hero sp-pool" style="background-image:url('assets/art/janela/inicial.webp')"><small>ESCOLHA ÚNICA</small><h2>Escolha seu peixe inicial</h2><div class="sp-float" aria-hidden="true">${A.STARTERS.map((st) => `<span>${fishArt({ id: st.id, ph: 0 }, null, 96)}</span>`).join("")}</div></div><p class="chips sp-chips"><span>⭐ Nv ${A.STARTER_LV}</span><span>🌱 até Mega</span><span title="Chance de vir brilhante">✨ 1/${A.STARTER_SHINY_ODDS}</span></p>
  <div class="sp-cards">${A.STARTERS.map((st, i) => { const E = C.ELEMENTS[C.fishElement(st.id)]; return `<div class="sp-card" style="--elc:${E.color}">
    <div class="sp-hero">${fishArt({ id: st.id, ph: 0 }, null, 130)}</div>
    <b class="sp-name">${esc(st.title)}</b><span class="sp-role">${E.icon} <span>${E.name}</span> · <span>${st.role}</span></span><p>${esc(st.text)}</p>
    <div class="sp-line">${C.PHASES.map((_, ph) => stage(st.id, ph)).join('<i class="sp-arrow">›</i>')}</div>
    <div class="sp-notes">${A.STARTER_NOTA.map((n, ph) => `<span style="--nc:${C.notaTier(n).color}" title="${C.PHASES[ph].name}">${n.toFixed(1)}</span>`).join("")}</div>
    <button class="primary wide" data-action="aq-starter:${i}">Escolher</button></div>`; }).join("")}</div>
  <p class="chips sp-chips">${C.PHASES.slice(1).map((p) => `<span>${p.name} · ${p.level}</span>`).join("")}<span title="O inicial não pode ser vendido nem solto">🔒 É seu para sempre</span></p></section>`;
}

// Primeira escolha do jogador: os três peixes nadando no lago; toca num, vê o jeito dele e confirma. Sem segunda pergunta.
export const starterStage = () => `<div class="st-box"><div class="st-stage"><small>🎁 PRESENTE</small><h2>Escolha seu primeiro parceiro</h2><div class="st-row">${A.STARTERS.map((st, i) => `<label class="st-pick" style="--elc:${C.ELEMENTS[C.fishElement(st.id)].color}"><input type="radio" name="starter" value="${i}" ${i === 0 ? "checked" : ""}><span class="st-fish">${fishArt({ id: st.id, ph: 0 }, null, 130)}</span><b>${esc(st.title)}</b></label>`).join("")}</div></div>
  ${A.STARTERS.map((st, i) => { const E = C.ELEMENTS[C.fishElement(st.id)]; return `<div class="st-info" data-i="${i}" style="--elc:${E.color}"><p class="chips"><span>${E.icon} <span>${E.name}</span></span><span>💪 <span>${st.role}</span></span><span>⭐ Nv ${A.STARTER_LV}</span></p><button class="primary big wide" data-action="aq-starterok:${i}">🐟 <span>Vem comigo!</span></button></div>`; }).join("")}</div>`;

export function aquaScreen(s, { online, accountDays = 0 }) {
  if (!online && aqUi.sub === "calc") return calcTab(s);
  if (!online) return loginGate("Equipe de peixes", [["team", "5 peixes"], ["sword", "arena"], ["tower", "torre"]], "cena/equipe");
  const a = s.aqua || A.freshAqua();
  const subs = [["time", "team", "Equipe"], ["missoes", "target", "Missões"], ["caca", "wave", "Expedição"], ["viveiros", "nursery", "Aquário"], ["chefes", "crown", "Chefes"], ["torre", "tower", "Torre"], ["treino", "sword", "Treino"], ["arena", "trophy", "Arena"], ["loja", "shop", "Loja"]];
  const badge = { caca: a.hunting ? '<i class="aq-live"></i>' : "", missoes: a.mission && !A.missionLeft(s, Date.now()) ? '<i class="aq-badge">!</i>' : a.mission ? '<i class="aq-live"></i>' : "", chefes: a.items.ficha ? `<i class="aq-badge">${a.items.ficha}</i>` : "", torre: a.tower?.day === new Date().toISOString().slice(0, 10) ? "" : '<i class="aq-badge">!</i>' };
  const rs = (n, title, ic) => (n > 0 ? `<span title="${title}">${ic}<b>${fmt(n)}</b></span>` : "");
  const res = `<div class="aq-res"><span title="Ouro">${gi("coin", 18)}<b>${fmt(s.coins)}</b></span>${C.ELEMENTS.map((e, i) => rs(a.scales[i], "Escamas " + e.name, gi("scale", 18, e.color))).join("")}${rs(a.items.perola, "Pérolas Abissais", gi("pearl", 18))}${rs(a.items.fragmento, "Fragmentos Ancestrais", gi("fragment", 18))}${rs(a.items.ficha, "Fichas de Chefe", gi("ticket", 18))}${rs(a.items.ovo, "Ovos de cardume", gi("egg", 18))}</div>`;
  const entering = aqUi.shown !== aqUi.sub;
  const body = aqUi.sub === "chefes" ? bossTab(s, a) : aqUi.sub === "torre" ? towerTab(s, a) : aqUi.sub === "treino" ? trainTab(s, a) : aqUi.sub === "calc" ? teamTab(s, a, accountDays) + calcTab(s) : aqUi.sub === "viveiros" ? nurseryTab(s, a) : aqUi.sub === "loja" ? shopTab(s, a) : aqUi.sub === "arena" ? arenaTab(s, a) : aqUi.sub === "missoes" ? missionsTab(s, a) : aqUi.sub === "caca" ? huntTab(s, a) : teamTab(s, a, accountDays);
  if (!a.starter) return `<div class="aq-root">${starterPick(s)}</div>`;
  return `<div class="aq-root">${res}<nav class="aq-tabs" role="tablist">${subs.map(([id, ic, n]) => `<button role="tab" aria-selected="${aqUi.sub === id}" data-action="aq-sub:${id}" class="${aqUi.sub === id ? "active" : ""}"><span class="ic">${gi(ic, 30)}</span><span>${n}</span>${badge[id] || ""}</button>`).join("")}<a class="aq-guide" href="guia.html" target="_blank" rel="noopener">${gi("book", 22)} Guia</a></nav>
    <div class="${entering ? "aq-enter" : ""}">${body}</div></div>${((aqUi.shown = aqUi.sub), "")}`;
}
