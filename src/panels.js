// Painéis laterais no formato idle: automações sempre à vista (direita) e "em campo" (esquerda).
// Tudo que muda aqui é aplicado ao vivo via quickConfigure, sem tela de plano.
import { areas, fish } from "./data.js";
import { techniques, baitTypes, modes } from "./content.js";
import { availableTechnique, baitCount, offlineLimit } from "./journey.js";
import { capacity, cycleSeconds } from "./engine.js";
import { fishThumb } from "./art.js";
import { gradeBadge } from "./quality.js";
import { equippedRod } from "./relics.js";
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
<div class="mini-stats"><div><b>${fmt(r.xp)}</b><small>XP</small></div><div><b>${fmt(r.coinsIn - r.coinsOut)}</b><small>moedas</small></div><div><b>${s.bag.length}/${capacity(s)}</b><small>mochila</small></div></div>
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
<div class="mini-stats"><div><b>${fmt(an.xpH)}</b><small>XP/h</small></div><div><b>${fmt(an.coinsH)}</b><small>moedas/h</small></div><div><b>${Math.round(an.captureRate * 100)}%</b><small>captura</small></div></div>
<div class="field-fish">${an.species
    .slice(0, 6)
    .map((x) => `<span title="${s.records[x.id] ? fish[x.id].name : "Desconhecida"} · ${x.pct.toFixed(0)}%">${fishThumb(x.id, "small")}<small>${x.pct.toFixed(0)}%</small></span>`)
    .join("")}</div>
<small class="muted">Vara: ${rod ? rod.name : "sem vara lendária"} · <button class="link" data-action="map">Trocar de mapa</button></small></section>`;
}

// Mapa-múndi: posições (em %) de cada ambiente sobre assets/art/world-map.png (base Grok).
export const mapNodes = [
  [13, 52], [74, 76], [15, 17], [33, 63], [30, 27], [78, 9], [58, 62], [62, 45], [45, 37], [76, 33],
];
export const VILLAGE_NODE = [17, 38];
export function worldMapView(s, selected, lv, an) {
  const sel = selected ?? s.area,
    a = areas[sel],
    open = s.unlocked.includes(sel),
    needBoat = sel >= 3 && !s.boat,
    pool = fish.filter((f) => f.area === sel);
  const nodes = areas
    .map((ar, i) => {
      const [x, y] = mapNodes[i],
        st = s.unlocked.includes(i) ? (s.area === i ? "here" : "open") : lv >= ar[1] ? "ready" : "locked";
      return `<button class="map-node ${st} ${sel === i ? "sel" : ""}" style="left:${x}%;top:${y}%" data-action="analyze:${i}" aria-label="${ar[0]}, nível ${ar[1]}"><b>${st === "locked" ? "🔒" : i + 1}</b><span>${ar[0]}<small>Nv ${ar[1]}</small></span></button>`;
    })
    .join("");
  const route = mapNodes
    .map(([x, y], i) => (s.unlocked.includes(i) ? `${x},${y}` : null))
    .filter(Boolean)
    .join(" ");
  return `<section class="panel world-map-panel"><div class="view-heading"><div><span class="tag">MAPA DA BACIA</span><h2>Para onde vamos pescar?</h2></div><small class="muted">${s.unlocked.length}/${areas.length} locais abertos · clique num local</small></div>
<div class="world-map-wrap"><div class="world-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${VILLAGE_NODE.join(",")} ${route}" /></svg><span class="map-village" style="left:${VILLAGE_NODE[0]}%;top:${VILLAGE_NODE[1]}%">🏠 Porto das Águas</span>${nodes}</div>
<aside class="map-info"><span class="tag">NÍVEL RECOMENDADO ${a[1]}</span><h3>${a[0]}</h3><p class="muted">${a[3]}</p>
<div class="mini-stats"><div><b>${fmt(an.xpH)}</b><small>XP/h</small></div><div><b>${fmt(an.coinsH)}</b><small>moedas/h</small></div><div><b>${Math.round(an.captureRate * 100)}%</b><small>captura</small></div></div>
<small class="auto-group-title">PEIXES DESTE LOCAL</small><div class="map-fish">${pool
    .map((f) => {
      const pct = an.species.find((x) => x.id === f.id)?.pct || 0;
      return `<div class="${s.records[f.id] ? "" : "unknown"}">${fishThumb(f.id, "small")}<span>${s.records[f.id] ? f.name : "???"}<small>${"◆".repeat(f.rarity)} · até ${f.max} kg</small></span><b>${pct.toFixed(0)}%</b></div>`;
    })
    .join("")}</div>
${open ? (s.area === sel ? `<button class="primary wide" data-action="fish">Pescando aqui</button>` : `<button class="primary wide" data-action="travel:${sel}">Ir pescar aqui ▶</button>`) : `<button class="primary wide" data-action="unlock:${sel}" ${lv < a[1] || s.coins < a[2] || needBoat ? "disabled" : ""}>Desbloquear · ${fmt(a[2])} ◉</button><small class="muted">${lv < a[1] ? "Requer nível " + a[1] + ". " : ""}${needBoat ? "Requer canoa (Estaleiro). " : ""}</small>`}
</aside></div></section>`;
}
