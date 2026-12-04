// Painéis laterais no formato idle: automações sempre à vista (direita) e "em campo" (esquerda).
// Tudo que muda aqui é aplicado ao vivo via quickConfigure, sem tela de plano.
import { pix } from "./icons.js";
import { areas, fish, regions, regionOf } from "./data.js";
import { techniques, baitTypes, modes } from "./content.js";
import { availableTechnique, baitCount, offlineLimit } from "./journey.js";
import { capacity, cycleSeconds } from "./engine.js";
import { fishThumb } from "./art.js";
import { gradeBadge } from "./quality.js";
import { equippedRod } from "./relics.js";
import { bagSummary, gradeLetter, TRADE_COST, gradeRank } from "./market.js";
import { reasons } from "./views.js";

const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
const sw = (key, label, on, hint = "") =>
  `<label class="switch" title="${hint}"><input type="checkbox" data-auto="${key}" ${on ? "checked" : ""}><i></i><span>${label}</span></label>`;

export function automationPanel(s) {
  const p = s.plan,
    r = s.run.report,
    action = p.enabled ? p.action : "keep",
    dest = [
      ["keep", "Guardar"],
      ["sell", "Vender"],
      ["release", "Soltar"],
      ["smart", "Auto"],
    ];
  return `<section class="auto-panel"><div class="panel-head"><span class="section-title">AUTOMAÇÕES</span><span class="live ${s.auto ? "on" : ""}">${s.auto ? "● ATIVO" : "○ PARADO"}</span></div>
<button class="primary wide" data-action="toggle">${s.auto ? "Ⅱ Pausar pesca" : "▶ Pescar automático"}</button>
<p class="auto-where">${areas[s.area][0]} · ${modes.find(([id]) => id === p.mode)?.[1] || "Pesca livre"} · ${cycleSeconds(s)}s/ciclo</p>
${!s.auto && r.reason && reasons[r.reason] ? `<p class="auto-stop">Parou: ${reasons[r.reason]}</p>` : ""}
<div class="auto-group"><small>Destino das capturas</small><div class="seg">${dest.map(([id, n]) => `<button data-action="auto-dest:${id}" class="${action === id ? "on" : ""}" title="${id === "smart" ? "Vende comuns (◆◆), solta raros" : ""}">${n}</button>`).join("")}</div></div>
<div class="auto-group"><small>Técnica</small><select data-auto="technique">${techniques.map((t) => `<option value="${t.id}" ${p.technique === t.id ? "selected" : ""} ${availableTechnique(s, t.id) ? "" : "disabled"}>${t.name}${availableTechnique(s, t.id) ? "" : " · nv " + t.level}</option>`).join("")}</select></div>
<div class="auto-group"><small>Isca</small><select data-auto="bait">${baitTypes.map((b) => `<option value="${b.id}" ${p.bait === b.id ? "selected" : ""}>${b.name} · ${b.id === "natural" ? "∞" : baitCount(s, b.id)}</option>`).join("")}</select></div>
<div class="auto-group"><small>Espécie preferida</small><select data-auto="target"><option value="-1">Qualquer</option>${fish
    .filter((f) => f.area === s.area)
    .map((f) => `<option value="${f.id}" ${p.target === f.id ? "selected" : ""}>${s.records[f.id] ? f.name : "Desconhecida " + "◆".repeat(f.rarity)}</option>`)
    .join("")}</select></div>
<div class="switches">${sw("protectNew", "Proteger espécie nova", p.protectNew)}${sw("protectRecords", "Proteger recordes", p.protectRecords)}${sw("protectRare", "Proteger raros e nota S", p.protectRare)}${sw("autoBuy", "Repor isca sozinho", p.autoBuy, "Dentro do orçamento e reserva")}${sw("autoObjectives", "Coletar prêmios sozinho", p.autoObjectives)}${sw("stopOnFull", "Parar com mochila cheia", p.stopOnFull)}</div>
<button class="link" data-action="afk">Limites, orçamento e relatório →</button></section>`;
}

export function capturesPanel(s, recent, notes = []) {
  const r = s.run.report;
  return `<section class="captures-panel"><div class="panel-head"><span class="section-title">CAPTURAS</span><small>${r.captures} nesta sessão</small></div>
<div class="mini-stats"><div><b>${fmt(r.xp)}</b><small>XP</small></div><div><b>${fmt(r.coinsIn - r.coinsOut)}</b><small>ouro</small></div><div><b>${s.bag.length}/${capacity(s)}</b><small>mochila</small></div></div>
<div class="cap-list">${
    recent.length
      ? recent
          .map((c) =>
            c.escaped
              ? `<div class="cap escaped"><span class="unknown-fish">~</span><span>${c.name} escapou</span></div>`
              : `<div class="cap ${c.grade === "S" ? "s" : ""}">${fishThumb(c.id, "small")}<span>${fish[c.id].name}<small>${c.weight} kg · ${{ keep: "guardado", sell: "vendido", release: "solto" }[c.route] || ""}${c.fragment ? " · ◆ fragmento" : ""}</small></span>${gradeBadge(c.id, c.weight)}</div>`,
          )
          .join("")
      : `<p class="muted">${r.captures ? "As próximas capturas aparecem aqui." : "Nenhuma captura ainda. Entre num mapa: a pesca começa sozinha."}</p>`
  }</div>${notes.map((n) => `<div class="log">${n}</div>`).join("")}<p class="muted tiny">Ausência: até ${offlineLimit(s)}h calculadas ao voltar.</p></section>`;
}

export function fieldPanel(s, an) {
  const rod = equippedRod(s);
  return `<section class="field-panel"><div class="panel-head"><span class="section-title">EM CAMPO</span><small>nível ${areas[s.area][1]}</small></div><h3>${areas[s.area][0]}</h3>
<div class="mini-stats"><div><b>${fmt(an.xpH)}</b><small>XP/h</small></div><div><b>${fmt(an.coinsH)}</b><small>ouro/h</small></div><div><b>${Math.round(an.captureRate * 100)}%</b><small>captura</small></div></div>
<div class="field-fish">${an.species
    .slice(0, 6)
    .map((x) => `<span title="${s.records[x.id] ? fish[x.id].name : "Desconhecida"} · ${x.pct.toFixed(0)}%">${fishThumb(x.id, "small")}<small>${x.pct.toFixed(0)}%</small></span>`)
    .join("")}</div>
<small class="muted">Vara: ${rod ? rod.name : "sem vara lendária"} · <button class="link" data-action="map">Trocar de mapa</button></small></section>`;
}

// Mapa-múndi 1.0: globo com 10 regiões (assets/art/world-globe.png) e 5 pontos por região.
export const regionPins = [
  [29, 53], [24, 58], [28, 67], [17, 28], [13, 41], [48, 27], [53, 56], [71, 44], [83, 33], [85, 69],
];
const plateFor = (i) =>
  i >= 10 ? `assets/art/spots/spot-${i}.jpg` : `assets/art/${["fishing-ground", "lake-ground", "stream-ground", "flood-ground", "channel-ground", "expedition-ground", "flood-ground", "channel-ground", "stream-ground", "expedition-ground"][i]}.png`;
export function worldMapView(s, selected, lv, an) {
  const sel = selected ?? s.area,
    reg = regionOf(sel),
    a = areas[sel],
    open = s.unlocked.includes(sel),
    needBoat = sel >= 3 && !s.boat,
    pool = fish.filter((f) => f.area === sel),
    spots = areas.map((ar, i) => [ar, i]).filter(([, i]) => regionOf(i) === reg);
  const pins = regions
    .map((r, ri) => {
      const ids = areas.map((_, i) => i).filter((i) => regionOf(i) === ri),
        opened = ids.filter((i) => s.unlocked.includes(i)).length,
        minLv = Math.min(...ids.map((i) => areas[i][1])),
        here = ids.includes(s.area),
        [x, y] = regionPins[ri];
      const st = here ? "here" : opened ? "open" : lv >= minLv ? "ready" : "locked";
      return `<button class="map-node ${st} ${ri === reg ? "sel" : ""}" style="left:${x}%;top:${y}%" data-action="analyze:${ids.find((i) => s.unlocked.includes(i)) ?? ids[0]}" aria-label="${r.name}, a partir do nível ${minLv}"><b>${st === "locked" ? "🔒" : opened + "/5"}</b><span>${r.name}<small>Nv ${minLv}+</small></span></button>`;
    })
    .join("");
  const cards = spots
    .map(([ar, i]) => {
      const st = s.unlocked.includes(i) ? (s.area === i ? "here" : "open") : lv >= ar[1] ? "ready" : "locked",
        known = fish.filter((f) => f.area === i && s.records[f.id]).length,
        total = fish.filter((f) => f.area === i).length;
      return `<button class="spot-card ${st} ${i === sel ? "sel" : ""}" data-action="analyze:${i}" style="background-image:url('${plateFor(i)}')"><span class="spot-lv">Nv ${ar[1]}</span><b>${ar[0]}</b><small>${st === "locked" ? "🔒 bloqueado" : st === "here" ? "● pescando aqui" : st === "ready" ? "pronto para abrir" : "aberto"} · ${known}/${total} peixes</small></button>`;
    })
    .join("");
  return `<section class="panel world-map-panel"><div class="view-heading"><div><span class="tag">MAPA-MÚNDI</span><h2>Para onde vamos pescar?</h2></div><small class="muted">${s.unlocked.length}/${areas.length} pontos abertos · ${fish.length} espécies no mundo</small></div>
<div class="world-map-wrap"><div><div class="world-map globe"><span class="map-village" style="left:${regionPins[0][0]}%;top:${regionPins[0][1] - 7}%">🏠 Porto das Águas</span>${pins}</div>
<h3 class="region-title">${regions[reg].name}</h3><div class="spot-row">${cards}</div></div>
<aside class="map-info"><span class="tag">NÍVEL RECOMENDADO ${a[1]}</span><h3>${a[0]}</h3><p class="muted">${a[3]}</p>
<div class="mini-stats"><div><b>${fmt(an.xpH)}</b><small>XP/h</small></div><div><b>${fmt(an.coinsH)}</b><small>ouro/h</small></div><div><b>${Math.round(an.captureRate * 100)}%</b><small>captura</small></div></div>
<small class="auto-group-title">PEIXES DESTE PONTO (${pool.length})</small><div class="map-fish">${pool
    .map((f) => {
      const pct = an.species.find((x) => x.id === f.id)?.pct || 0;
      return `<div class="${s.records[f.id] ? "" : "unknown"}">${fishThumb(f.id, "small")}<span>${s.records[f.id] ? f.name : "???"}<small>${"◆".repeat(f.rarity)} · até ${f.max} kg</small></span><b>${pct.toFixed(0)}%</b></div>`;
    })
    .join("")}</div>
${open ? (s.area === sel ? `<button class="primary wide" data-action="fish">Pescando aqui</button>` : `<button class="primary wide" data-action="travel:${sel}">Ir pescar aqui ▶</button>`) : `<button class="primary wide" data-action="unlock:${sel}" ${lv < a[1] || s.coins < a[2] || needBoat ? "disabled" : ""}>Desbloquear · ${fmt(a[2])} ◉</button><small class="muted">${lv < a[1] ? "Requer nível " + a[1] + ". " : ""}${needBoat ? "Requer canoa (Estaleiro). " : ""}</small>`}
</aside></div></section>`;
}
// Balcão de venda (Mercado): grade de espécies com quantidade, melhor nota e valor em ouro.
export function sellCounter(s) {
  const groups = bagSummary(s),
    total = groups.reduce((n, g) => n + g.gold, 0),
    dCount = s.bag.filter((c) => !c.protected && gradeRank(c) === 0).length;
  return `<section class="panel sell-counter"><div class="view-heading"><div><span class="tag">BALCÃO DE VENDA</span><h2>Converter peixes em ouro</h2></div><b class="gold-total">${fmt(total)} ◉ à venda</b></div>
<p class="muted">Peixes protegidos (novos, recordes, raros, encomendas) não entram nas vendas em lote. Nota maior = mais ouro.</p>
<div class="preset-row"><button data-action="sell-grade:D" ${total ? "" : "disabled"}>Vender notas D</button><button data-action="sell-grade:C" ${total ? "" : "disabled"}>Vender até C</button><button data-action="sell-grade:B" ${total ? "" : "disabled"}>Vender até B</button><button class="primary" data-action="sell" ${total ? "" : "disabled"}>Vender tudo · ${fmt(total)} ◉</button><button data-action="trade-fragment" ${dCount >= TRADE_COST ? "" : "disabled"} title="10 peixes nota D viram 1 fragmento">Trocar ${TRADE_COST} nota D → 1 fragmento (${dCount}/${TRADE_COST})</button></div>
<div class="sell-grid">${
    groups
      .map(
        (g) => `<div class="sell-cell">${fishThumb(g.id)}<b>${fish[g.id].name}</b><small>×${g.count}${g.locked ? ` · ${g.locked} 🔒` : ""} · melhor ${gradeLetter(g.best)}</small><button data-action="sell-species:${g.id}" ${g.gold ? "" : "disabled"}>${fmt(g.gold)} ◉</button></div>`,
      )
      .join("") || '<p class="muted">Mochila vazia. Pesque para ter o que vender.</p>'
  }</div></section>`;
}

// Quadro de missões do dia (coluna direita): objetivo curto, barra e coleta com um clique.
import { syncQuests, questView, achievements, metrics, tierNames, tierGems } from "./progress.js";
export function questBoard(s, now = Date.now()) {
  const q = syncQuests(s, now),
    left = 86400000 - (now % 86400000),
    h = Math.floor(left / 3600000),
    m = Math.floor((left % 3600000) / 60000);
  return `<section class="quest-board"><div class="panel-head"><span class="section-title">MISSÕES DO DIA</span><small>renova em ${h}h${String(m).padStart(2, "0")}</small></div>${q.items
    .map((it, i) => {
      const v = questView(s, it);
      return `<div class="quest ${v.done ? "done" : ""} ${it.claimed ? "claimed" : ""}">${pix(v.icon)}<div class="q-body"><b>${v.text}</b><div class="q-bar"><i style="width:${(v.progress / v.goal) * 100}%"></i><span>${fmt(v.progress)}/${fmt(v.goal)}</span></div></div>${it.claimed ? '<span class="q-ok">✓</span>' : `<button class="q-claim" data-action="quest:${i}" ${v.done ? "" : "disabled"} title="+${v.reward.coins} ouro · +${v.reward.gems} pérola">${v.done ? "Coletar" : `${pix("coin")}${fmt(v.reward.coins)}`}</button>`}</div>`;
    })
    .join("")}</section>`;
}
export function achievementsView(s) {
  const got = s.activities.ach || {},
    total = achievements.length * 3,
    have = Object.values(got).reduce((n, v) => n + v, 0);
  return `<section class="panel"><div class="view-heading"><div><span class="tag">CONQUISTAS</span><h2>${have}/${total} medalhas</h2></div><div class="q-bar wide"><i style="width:${(have / total) * 100}%"></i></div></div><p class="muted">Cada medalha dá pérolas: bronze +${tierGems[0]}, prata +${tierGems[1]}, ouro +${tierGems[2]}.</p><div class="ach-grid">${achievements
    .map((a) => {
      const t = got[a.id] || 0,
        v = metrics[a.metric](s),
        next = a.goals[t];
      return `<div class="ach tier-${t}">${pix(a.icon, "big")}<b>${a.name}</b><div class="medals">${[0, 1, 2].map((k) => `<span class="medal m${k} ${k < t ? "on" : ""}" title="${tierNames[k]}: ${fmt(a.goals[k])} ${a.unit}"></span>`).join("")}</div>${next ? `<div class="q-bar"><i style="width:${Math.min(100, (v / next) * 100)}%"></i><span>${fmt(v)}/${fmt(next)}</span></div>` : '<span class="tag">Completa</span>'}</div>`;
    })
    .join("")}</div></section>`;
}
