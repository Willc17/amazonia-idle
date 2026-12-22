// Painéis laterais no formato idle: automações sempre à vista (direita) e "em campo" (esquerda).
// Tudo que muda aqui é aplicado ao vivo via quickConfigure, sem tela de plano.
import { num } from "./num.js?v=2.0.0-13251ee6";
import { pix } from "./icons.js?v=2.0.0-13251ee6";
import { gi, menuPic } from "./gameicons.js?v=2.0.0-13251ee6";
import { sceneBanner } from "./scenes.js?v=2.0.0-13251ee6";
const H = (ic, t) => `<span class="section-title ico-title" title="${t}">${gi(ic, 22)}<b>${t}</b></span>`;
const M = (ic, t) => `<small title="${t}">${gi(ic, 16)}<span class="sr">${t}</span></small>`;
const G = (ic, t) => `<small class="ico-lbl" title="${t}">${gi(ic, 16)} <span class="sr">${t}</span></small>`;
import { countryBadge } from "./hud.js?v=2.0.0-13251ee6";
import { areas, fish, regions, regionOf, continents, geo, continentOf } from "./data.js?v=2.0.0-13251ee6";
import { techniques, baitTypes, modes } from "./content.js?v=2.0.0-13251ee6";
import { availableTechnique, baitCount } from "./journey.js?v=2.0.0-13251ee6";
import { capacity, cycleSeconds, level, power } from "./engine.js?v=2.0.0-13251ee6";
import { fishThumb } from "./art.js?v=2.0.0-13251ee6";
import { gradeBadge } from "./quality.js?v=2.0.0-13251ee6";
import { equippedRod, rodTypes } from "./relics.js?v=2.0.0-13251ee6";
import { bagSummary, gradeLetter, TRADE_COST, gradeRank } from "./market.js?v=2.0.0-13251ee6";
import { reasons, recover } from "./views.js?v=2.0.0-13251ee6";
import { planPreview, routeReasons } from "./journey.js?v=2.0.0-13251ee6";

const fmt = (n) => num(Math.round(n));
const DEST_IC = { keep: "🎒", sell: "🪙", release: "🌊", smart: "🤖" };
const TECH_IC = { float: "🎣", surface: "🌊", bottom: "⚓", survey: "🔬" };
const BAIT_IC = { natural: "🪱", ceva: "🌽", fruit: "🥭", live: "🦐", racao: "🥣" };
// Escolha em fichas: por baixo é um rádio comum, então teclado e leitor de tela seguem funcionando.
const pick = (key, label, list) => `<div class="au-pick" role="radiogroup" aria-label="${label}">${list.map((o) => `<label class="${o.on ? "on" : ""} ${o.off ? "off" : ""}" title="${o.tip || o.name}"><input type="radio" id="au-${key}-${o.id}" name="au-${key}" data-auto="${key}" value="${o.id}" ${o.on ? "checked" : ""} ${o.off ? "disabled" : ""}><i>${o.ic}</i><span>${o.name}</span>${o.n !== undefined ? `<em data-raw>${o.n}</em>` : ""}</label>`).join("")}</div>`;
const tog = (key, ic, label, on, hint = "") => `<label class="au-tog" title="${hint || label}"><input type="checkbox" data-auto="${key}" ${on ? "checked" : ""}><i>${ic}</i><span>${label}</span></label>`;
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
  return `<section class="auto-panel"><div class="panel-head">${H("target","Automações")}<span class="live ${s.auto ? "on" : ""}">${s.auto ? "● ATIVO" : "○ PARADO"}</span></div>
<button class="primary wide" data-action="toggle">${s.auto ? "Ⅱ Pausar pesca" : "▶ Pescar automático"}</button>
<p class="auto-where">${areas[s.area][0]} · ${modes.find(([id]) => id === p.mode)?.[1] || "Pesca livre"} · ${cycleSeconds(s)}s/ciclo</p>
${!s.auto && r.reason && reasons[r.reason] ? `<p class="auto-stop">Parou: ${reasons[r.reason]}${recover[r.reason] ? ` <button class="link" data-action="${recover[r.reason][1]}">${recover[r.reason][0]} →</button>` : ""}</p>` : ""}${!s.auto ? (() => { const pv = planPreview(s, capacity(s)); return `<p class="auto-where" title="${pv.note}">${pv.firstStop ? "Prévia: " + pv.firstStop.text : "Prévia: sem parada prevista."}</p>`; })() : ""}
<div class="auto-group">${G("box","Destino das capturas")}<div class="seg">${dest.map(([id, n]) => `<button data-action="auto-dest:${id}" class="${action === id ? "on" : ""}" title="${id === "smart" ? "Vende comuns (◆◆), solta raros" : n}"><i>${DEST_IC[id]}</i> <span>${n}</span></button>`).join("")}</div></div>
<div class="auto-group">${pick("technique", "Técnica", techniques.map((t) => { const ok = availableTechnique(s, t.id); return { id: t.id, name: t.name, ic: TECH_IC[t.id] || "🎣", on: p.technique === t.id, off: !ok, n: ok ? undefined : "🔒" + (level(s) < t.level ? t.level : ""), tip: ok ? t.name : level(s) < t.level ? "Requer nível " + t.level : "Requer equipamento médio " + t.power }; }))}</div>
<div class="auto-group">${pick("bait", "Isca", baitTypes.map((b) => ({ id: b.id, name: b.name, ic: BAIT_IC[b.id] || "🪱", on: p.bait === b.id, n: b.id === "natural" ? "∞" : baitCount(s, b.id) })))}</div>
<div class="auto-group">${G("fish","Espécie preferida")}<select data-auto="target" aria-label="Espécie preferida"><option value="-1">Qualquer</option>${fish
    .filter((f) => f.area === s.area)
    .map((f) => `<option value="${f.id}" ${p.target === f.id ? "selected" : ""}>${s.records[f.id] ? f.name : "Desconhecida " + "◆".repeat(f.rarity)}</option>`)
    .join("")}</select></div>
<div class="au-togs">${tog("protectNew", "✨", "Novas", p.protectNew, "Proteger espécie nova")}${tog("protectRecords", "🏅", "Recordes", p.protectRecords, "Proteger recordes")}${tog("protectRare", "💎", "Raros", p.protectRare, "Proteger raros e nota S")}${tog("autoBuy", "🪱", "Repor isca", p.autoBuy, "Dentro do orçamento e reserva")}${tog("autoObjectives", "🎁", "Prêmios", p.autoObjectives, "Coletar prêmios sozinho")}${tog("stopOnFull", "🎒", "Parar cheia", p.stopOnFull, "Parar com mochila cheia")}</div>
<button class="link" data-action="afk">Limites, orçamento e relatório →</button></section>`;
}

// O05: novidade em texto (não só cor); comuns consecutivos viram uma linha (apresentação apenas).
export const highlight = (c) => (c.escaped ? "" : c.newSpecies ? "NOVA ESPÉCIE" : c.record ? "RECORDE" : c.golden ? "DOURADO" : c.grade === "S" ? "NOTA S" : "");
export function groupRecent(list) {
  const out = [];
  for (const c of list) {
    const common = !c.escaped && !highlight(c) && !c.fragment;
    const last = out[out.length - 1];
    if (common && last && (last.group || last.common) && last.route === c.route) {
      if (!last.group) out[out.length - 1] = { group: 1, route: c.route, names: [fish[last.id].name] };
      const g = out[out.length - 1];
      g.group++;
      if (!g.names.includes(fish[c.id].name)) g.names.push(fish[c.id].name);
    } else out.push(common ? { ...c, common: true } : c);
  }
  return out.map((x) => (x.group ? { ...x, label: ({ keep: "guardadas", sell: "vendidas", release: "soltas" }[x.route] || "") + " · " + x.names.slice(0, 3).join(", ") + (x.names.length > 3 ? "…" : "") } : x));
}
export function capturesPanel(s, recent, notes = []) {
  const r = s.run.report;
  return `<section class="captures-panel"><div class="panel-head">${H("hook","Capturas")}<small title="Capturas nesta sessão">${gi("fish",14)} ${r.captures}<span class="sr"> nesta sessão</span></small></div>
<div class="mini-stats"><div><b>${fmt(r.xp)}</b>${M("xp","XP")}</div><div><b>${fmt(r.coinsIn - r.coinsOut)}</b>${M("coin","ouro")}</div><div><b>${s.bag.length}/${capacity(s)}</b>${M("backpack","mochila")}</div></div>
<div class="cap-list">${
    recent.length
      ? groupRecent(recent)
          .map((c) =>
            c.group
              ? `<div class="cap group"><span class="unknown-fish">×${c.group}</span><span>${c.group} capturas comuns<small>${c.label}</small></span></div>`
              : c.escaped
              ? `<div class="cap escaped"><span class="unknown-fish">~</span><span>${c.name} escapou</span></div>`
              : `<div class="cap ${c.grade === "S" ? "s" : ""} ${highlight(c) ? "hl" : ""}">${fishThumb(c.id, "small")}<span>${highlight(c) ? `<em class="cap-tag">${highlight(c)}</em> ` : ""}${fish[c.id].name}<small>${c.weight} kg · ${{ keep: "guardado", sell: "vendido", release: "solto" }[c.route] || ""}${c.why && routeReasons[c.why] && c.why !== "plan" ? ` <span class="why" title="${routeReasons[c.why]}">· ${routeReasons[c.why]}</span>` : ""}${c.fragment ? " · ◆ fragmento" : ""}</small></span>${gradeBadge(c.id, c.weight)}</div>`,
          )
          .join("")
      : `<div class="cap-empty" title="As próximas capturas aparecem aqui."><span>🎣</span></div>`
  }</div>${notes.map((n) => `<div class="log">${n}</div>`).join("")}</section>`;
}

export function fieldPanel(s, an) {
  const rod = equippedRod(s);
  return `<section class="field-panel"><div class="panel-head">${H("wave","Em campo")}<small title="Nível da área">${gi("medal",14)} ${areas[s.area][1]}<span class="sr">nível ${areas[s.area][1]}</span></small></div><h3>${areas[s.area][0]}</h3>
<div class="mini-stats"><div><b>${fmt(an.xpH)}</b>${M("xp","XP/h")}</div><div><b>${fmt(an.coinsH)}</b>${M("coin","ouro/h")}</div><div><b>${Math.round(an.captureRate * 100)}%</b>${M("target","captura")}</div></div>
<div class="field-fish">${an.species
    .slice(0, 6)
    .map((x) => `<span title="${s.records[x.id] ? fish[x.id].name : "Desconhecida"} · ${x.pct.toFixed(0)}%">${fishThumb(x.id, "small")}<small>${x.pct.toFixed(0)}%</small></span>`)
    .join("")}</div>
<div class="side-rod"><button data-action="sec-tab:activities:varas" class="${rod ? "" : "none"}" title="Vara lendária"><span class="rod-art r${Math.max(0, rodTypes.indexOf(rod))}" aria-hidden="true"></span><small>${rod ? rod.name : "🧩 ?"}</small></button><button data-action="map" title="Trocar de mapa">${menuPic("map")}<small>Mapa</small></button></div></section>`;
}

// Mapa-múndi 1.0: globo com 10 regiões (assets/art/world-globe.webp) e 5 pontos por região.
export const regionPins = [
  [29, 53], [24, 58], [28, 67], [17, 28], [13, 41], [48, 27], [53, 56], [71, 44], [83, 33], [85, 69],
];
export const regionCover = (i) => `assets/art/wiki/regiao-${regionOf(i)}.webp`;
// Rota do barco entre o continente atual e o escolhido (curva em coordenadas 0–100 do mapa).
function seaRoute(from, to) {
  if (from === to) return "";
  const [x1, y1] = continents[from].pin, [x2, y2] = continents[to].pin, cx = (x1 + x2) / 2, cy = Math.min(92, (y1 + y2) / 2 + 14 + Math.abs(x2 - x1) / 8);
  const d = `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
  return `<svg class="sea-route" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/><text class="sr-boat" style="offset-path:path('${d}')">⛵</text></svg>`;
}
export const plateFor = (i) =>
  i >= 6 ? `assets/art/spots/spot-${i}.jpg` : `assets/art/${["fishing-ground", "lake-ground", "stream-ground", "flood-ground", "channel-ground", "expedition-ground", "flood-ground", "channel-ground", "stream-ground", "expedition-ground"][i]}.webp`;
export function worldMapView(s, selected, lv, an) {
  const sel = selected ?? s.area,
    reg = regionOf(sel),
    a = areas[sel],
    open = s.unlocked.includes(sel),
    needBoat = sel >= 3 && !s.boat,
    pool = fish.filter((f) => f.area === sel),
    spots = areas.map((ar, i) => [ar, i]).filter(([, i]) => regionOf(i) === reg);
  const cont = continentOf(sel);
  const pins = continents
    .map((ct, ci) => {
      const ids = areas.map((_, i) => i).filter((i) => continentOf(i) === ci),
        opened = ids.filter((i) => s.unlocked.includes(i)).length,
        minLv = Math.min(...ids.map((i) => areas[i][1])),
        here = ids.includes(s.area),
        [x, y] = ct.pin;
      const st = here ? "here" : opened ? "open" : lv >= minLv ? "ready" : "locked";
      return `<button class="map-node ${st} ${ci === cont ? "sel" : ""}" style="left:${x}%;top:${y}%" data-action="analyze:${ids.find((i) => s.unlocked.includes(i)) ?? ids[0]}" aria-label="${ct.name}, a partir do nível ${minLv}"><i class="mn-pic" style="background-image:url('${regionCover(ids[0])}')"></i><b>${st === "locked" ? "🔒" : opened + "/" + ids.length}</b><span>${ct.name}<small>Nv ${minLv}+ · ${new Set(ids.map((i) => geo[i].country)).size} países</small></span></button>`;
    })
    .join("");
  const ids = areas.map((_, i) => i).filter((i) => continentOf(i) === cont),
    countries = [...new Set(ids.map((i) => geo[i].country))];
  const actionHtml = () => open ? (s.area === sel ? `<button class="primary wide" data-action="fish">Pescando aqui</button>` : `<button class="primary wide" data-action="travel:${sel}">Ir pescar aqui ▶</button>`) : `<button class="primary wide" data-action="unlock:${sel}" ${lv < a[1] || s.coins < a[2] || needBoat ? "disabled" : ""}>Desbloquear · ${fmt(a[2])} ◉</button><small class="muted">${lv < a[1] ? "Requer nível " + a[1] + ". " : ""}${needBoat ? "Requer canoa (Estaleiro). " : ""}</small>`;
  const card = (i) => {
    const ar = areas[i],
      st = s.unlocked.includes(i) ? (s.area === i ? "here" : "open") : lv >= ar[1] ? "ready" : "locked",
      known = fish.filter((f) => f.area === i && s.records[f.id]).length,
      total = fish.filter((f) => f.area === i).length;
    return `<button class="spot-card ${st} ${i === sel ? "sel" : ""}" data-action="analyze:${i}" style="background-image:url('${plateFor(i)}')"><span class="spot-lv">Nv ${ar[1]}</span><span class="spot-biome">${geo[i].biome}</span><b>${ar[0]}</b><small>${st === "locked" ? "🔒" : st === "here" ? "● 🎣" : st === "ready" ? "🔓" : "✓"}</small><span class="spot-prog"><i style="width:${(known / Math.max(1, total)) * 100}%"></i></span><small class="spot-n">📖 ${known}/${total}</small></button>${i === sel ? `<div class="spot-inline ${st}"><div><b>${ar[0]}</b><small>${gi("xp", 14)} ${fmt(an.xpH)}/h · ${gi("coin", 14)} ${fmt(an.coinsH)}/h · ${gi("target", 14)} ${Math.round(an.captureRate * 100)}%</small></div>${actionHtml()}</div>` : ""}`;
  };
  const cards = countries
    .map((c) => {
      const list = ids.filter((i) => geo[i].country === c);
      return `<div class="country-block"><h4 class="country-name">${countryBadge(geo[list[0]])} ${c} <small>${list.length} ${list.length > 1 ? "pontos" : "ponto"}</small></h4><div class="spot-row">${list.map(card).join("")}</div></div>`;
    })
    .join("");
  return `<section class="panel world-map-panel"><div class="view-heading"><div><span class="tag">🌍 MAPA</span></div><small class="muted"></small><div class="pbar gold" style="min-width:220px" title="Pontos abertos"><i style="width:${(s.unlocked.length / areas.length) * 100}%"></i><span>📍 ${s.unlocked.length}/${areas.length}</span></div></div>
<div class="world-map-wrap"><div><div class="world-map globe"><span class="map-village" style="left:${regionPins[0][0]}%;top:${regionPins[0][1] - 7}%">🏠 Porto das Águas</span>${seaRoute(continentOf(s.area), cont)}${pins}</div>
<div class="region-hero" style="background-image:url('${regionCover(sel)}')"><h3 class="region-title">${continents[cont].name}</h3><span class="rh-chips"><i>🌍 ${countries.length}</i><i>📍 ${ids.filter((i) => s.unlocked.includes(i)).length}/${ids.length}</i><i>📖 ${fish.filter((f) => continentOf(f.area) === cont && s.records[f.id]).length}/${fish.filter((f) => continentOf(f.area) === cont).length}</i></span></div><div class="countries">${cards}</div></div>
<aside class="map-info"><div class="mi-cover" style="background-image:url('${plateFor(sel)}')"></div><span class="tag">⭐ Nv ${a[1]}</span><h3>${a[0]}</h3><p class="geo-line">${countryBadge(geo[sel])} ${geo[sel].country} · ${geo[sel].biome}</p><span class="tip" title="${a[3]}">ⓘ</span>
<div class="mini-stats"><div><b>${fmt(an.xpH)}</b>${M("xp","XP/h")}</div><div><b>${fmt(an.coinsH)}</b>${M("coin","ouro/h")}</div><div><b>${Math.round(an.captureRate * 100)}%</b>${M("target","captura")}</div></div>
<small class="auto-group-title">🐟 ${pool.length}</small><div class="map-fish">${pool
    .map((f) => {
      const pct = an.species.find((x) => x.id === f.id)?.pct || 0;
      return `<div class="${s.records[f.id] ? "" : "unknown"}"><button class="sp-open" data-action="species:${f.id}" aria-label="${s.records[f.id] ? f.name : "???"}">${fishThumb(f.id, "small")}</button><span>${s.records[f.id] ? f.name : "???"}<small>${"◆".repeat(f.rarity)} · ⚖ ${f.max}</small></span><span class="mf-pct"><i style="width:${Math.min(100, pct * 4)}%"></i><b>${pct.toFixed(0)}%</b></span></div>`;
    })
    .join("")}</div>
${actionHtml()}
</aside></div></section>`;
}
// Balcão de venda (Mercado): grade de espécies com quantidade, melhor nota e valor em ouro.
export function sellCounter(s) {
  const groups = bagSummary(s),
    total = groups.reduce((n, g) => n + g.gold, 0),
    dCount = s.bag.filter((c) => !c.protected && gradeRank(c) === 0).length;
  return `<section class="panel sell-counter">${sceneBanner("banca", `<span title="À venda. Nota maior = mais ouro.">${gi("coin", 18)} ${fmt(total)}</span><span title="Protegidos (novos, recordes, raros, encomendas) não entram nas vendas em lote.">🔒 ${s.bag.filter((c) => c.protected).length}</span>`)}
<div class="preset-row"><button data-action="sell-grade:D" ${total ? "" : "disabled"} title="Vender notas D"><i class="sg d">D</i></button><button data-action="sell-grade:C" ${total ? "" : "disabled"} title="Vender até C"><i class="sg d">D</i><i class="sg c">C</i></button><button data-action="sell-grade:B" ${total ? "" : "disabled"} title="Vender até B"><i class="sg d">D</i><i class="sg c">C</i><i class="sg b">B</i></button><button class="primary" data-action="sell" ${total ? "" : "disabled"} title="Vender tudo">${gi("coin", 18)} <span>Tudo</span> ${fmt(total)}</button><button data-action="trade-fragment" ${dCount >= TRADE_COST ? "" : "disabled"} title="10 peixes nota D viram 1 fragmento"><i class="sg d">D</i>×${TRADE_COST} → ${pix("fragment")} <small>${dCount}/${TRADE_COST}</small></button></div>
${groups.some((g) => !g.gold) ? `<p class="muted tiny"><span class="chip" title="Espécies só com peixes protegidos: gerencie na Mochila">🔒 ${groups.filter((g) => !g.gold).length} <span>protegidas</span></span></p>` : ""}<div class="sell-grid">${
    groups
      .filter((g) => g.gold > 0)
      .map(
        (g) => `<div class="sell-cell"><span class="rar-line r${fish[g.id].rarity}" title="Raridade">${"◆".repeat(fish[g.id].rarity)}</span>${fishThumb(g.id)}<b>${fish[g.id].name}</b><small>×${g.count}${g.locked ? ` · ${g.locked} 🔒` : ""} <i class="sg ${gradeLetter(g.best).toLowerCase()}" title="Melhor nota">${gradeLetter(g.best)}</i></small><button data-action="sell-species:${g.id}" ${g.gold ? "" : "disabled"}>${fmt(g.gold)} ◉</button></div>`,
      )
      .join("") || '<p class="empty-ic"><span>🎣</span><small>Mochila vazia</small></p>'
  }</div></section>`;
}

// Quadro de missões do dia (coluna direita): objetivo curto, barra e coleta com um clique.
import { syncQuests, questView, achievements, metrics, tierNames, tierGems, tierGold } from "./progress.js?v=2.0.0-13251ee6";
const QUEST_PIC = {"caught":"cena/pescar","sold":"loja/banca","topGrade":"lendas/taca","released":"evento/piracema","gold":"cena/premios","species":"janela/diario"};
export function questBoard(s, now = Date.now()) {
  const q = syncQuests(s, now),
    left = 86400000 - (now % 86400000),
    h = Math.floor(left / 3600000),
    m = Math.floor((left % 3600000) / 60000);
  return `<section class="quest-board"><div class="panel-head">${H("pass","Missões do dia")}<small title="Renova">⟳<span class="sr">renova em</span> ${h}h${String(m).padStart(2, "0")}</small></div>${q.items
    .map((it, i) => {
      const v = questView(s, it);
      return `<div class="quest pic ${v.done ? "done" : ""} ${it.claimed ? "claimed" : ""}" style="background-image:linear-gradient(90deg, #07181bf2 30%, #07181b99 70%, #07181b66), url('assets/art/${QUEST_PIC[it.kind] || "cena/pescar"}.webp')">${pix(v.icon)}<div class="q-body"><b>${v.text}</b><div class="q-bar"><i style="width:${(v.progress / v.goal) * 100}%"></i><span>${fmt(v.progress)}/${fmt(v.goal)}</span></div></div>${it.claimed ? '<span class="q-ok">✓</span>' : `<button class="q-claim" data-action="quest:${i}" ${v.done ? "" : "disabled"} title="+${v.reward.coins} ouro · +${v.reward.gems} pérola">${v.done ? "Coletar" : `${pix("coin")}${fmt(v.reward.coins)}`}</button>`}</div>`;
    })
    .join("")}</section>`;
}
import { faceOf, campaignView, ACTS } from "./campaign.js?v=2.0.0-13251ee6";
import { defenseView, THREATS, DEF_TRIES } from "./defense.js?v=2.0.0-13251ee6";
import { JOBS, jobLevel, jobXpFor, JOB_MAX } from "./jobs.js?v=2.0.0-13251ee6";
import { breedView, breedPairs, BREED_COST, BREED_DAY } from "./breed.js?v=2.0.0-13251ee6";
export function breedPanel(s) {
  const v = breedView(s), pairs = breedPairs(s);
  return `<section class="panel rio sec-cruzar"><span class="tag">🥚 CRUZAMENTO</span><h2>Viveiro de cruzamento</h2><div class="ui-banner breed" role="img" aria-label="Dois tucunarés com ovas no viveiro"></div><p class="chips">🐟+🐟 → 🥚 ✨×3 · 🪙 ${BREED_COST.toLocaleString("pt-BR")} · 🔁 ${v.left}/${BREED_DAY} · 📖 ${v.book.length}</p>${pairs.length ? `<div class="job-grid">${pairs.slice(0, 12).map((p) => `<div class="job"><b>${p.name}</b><button data-action="breed:${p.a}~${p.b}" ${v.left && s.coins >= BREED_COST ? "" : "disabled"}>🥚 Cruzar</button></div>`).join("")}</div>` : `<p class="muted">Você precisa de 2 companheiros da mesma espécie (aba Equipe).</p>`}</section>`;
}
export function jobsPanel(s) {
  return `<section class="panel rio sec-oficio"><span class="tag">🧰 PROFISSÕES</span><h2>Trabalho da vila</h2><p class="muted">🎣 → ⭐ com o jogo aberto</p><div class="job-grid">${JOBS.map((j) => { const xp = s.jobs?.[j.id] || 0, lv = jobLevel(xp), on = s.job === j.id, nx = lv < JOB_MAX ? jobXpFor(lv + 1) : xp; return `<div class="job ${on ? "on" : ""}"><div class="job-art j${JOBS.indexOf(j)}" aria-hidden="true"></div><b>${j.icon} ${j.name}</b><small>${j.text}</small><small>Nível ${lv}/${JOB_MAX} · ${xp}/${nx}</small><div class="q-bar"><i style="width:${Math.min(100, (xp / Math.max(1, nx)) * 100)}%"></i></div><button data-action="job:${j.id}" ${on ? "disabled" : ""}>${on ? "✓ Ativa" : "Escolher"}</button></div>`; }).join("")}</div></section>`;
}
export function defensePanel(s) {
  const v = defenseView(s);
  return `<section class="panel rio sec-defesa"><span class="tag">🛡️ DEFESA DO RIO</span><h2>Segure as ondas</h2><div class="ui-banner defense" role="img" aria-label="Peixes defendendo o rio"></div><p class="chips">${THREATS.map((t) => `<span title="${t[1]}">${t[0]}</span>`).join("")}<span title="Poder do seu time">💪 ${v.power.toLocaleString("pt-BR")}</span><span title="Melhor marca em ondas">🏆 ${v.best}</span><span title="Tentativas hoje">🔁 ${v.left}/${DEF_TRIES}</span></p>${v.power ? "" : `<p class="muted">🐟 Monte seu time na aba Equipe.</p>`}<button class="primary" data-action="defense" ${v.left && v.power ? "" : "disabled"}>🛡️ Defender o rio</button></section>`;
}
export function campaignPanel(s) {
  const v = campaignView(s), nf = (n) => n.toLocaleString("pt-BR");
  const steps = ACTS.map((a, i) => `<span class="rio-scene ${i < v.done ? "done" : i === v.done ? "cur" : "lock"}" title="Ato ${a.id}: ${a.title}" style="background-image:url('assets/art/rio/ato-${a.id}.webp')"><i>${i < v.done ? "✓" : i === v.done ? a.id : "🔒"}</i></span>`).join("");
  if (!v.cur) return `<section class="panel rio sec-campanha"><span class="tag">📜 RIO ABAIXO</span><h2>Campanha completa!</h2><div class="rio-hero" role="img" aria-label="A vila limpa a foz do rio" style="background-image:url('assets/art/rio/ato-8.webp')"></div><div class="rio-strip">${steps}</div><p>🏆 Guardião do Rio Abaixo</p></section>`;
  const c = v.cur, face = faceOf(c.who), rw = c.reward;
  return `<section class="panel rio sec-campanha"><span class="tag">📜 RIO ABAIXO · ATO ${c.id}/${v.total}</span><h2>${c.title}</h2>
    <div class="rio-hero" role="img" aria-label="${c.title}" style="background-image:url('assets/art/rio/ato-${c.id}.webp')"><div class="rio-talk">${face ? `<img src="assets/art/rio/${face}.webp" width="72" height="72" alt="${c.who}" loading="lazy">` : ""}<div class="rio-say"><b>${c.who.split(",")[0]}</b><span>${c.story}</span></div></div></div>
    <div class="rio-goal"><span>🎯 ${c.goal}</span><span>${nf(v.have)}/${nf(c.need)}</span></div><div class="q-bar wide"><i style="width:${(v.have / c.need) * 100}%"></i></div>
    <p class="chips"><span title="Ouro">🪙 ${nf(rw.coins)}</span><span title="Pérolas">⚪ ${rw.gems}</span>${rw.title ? `<span title="Título">🏅 ${rw.title}</span>` : ""}</p>
    <button class="primary" data-action="rio-act" ${v.ready ? "" : "disabled"}>${v.ready ? "✅ Concluir ato" : "Em andamento"}</button><div class="rio-strip">${steps}</div></section>`;
}
export function achievementsView(s) {
  const got = s.activities.ach || {},
    total = achievements.length * 3,
    have = Object.values(got).reduce((n, v) => n + v, 0);
  return campaignPanel(s) + defensePanel(s) + breedPanel(s) + jobsPanel(s) + `<section class="panel sec-medalhas"><div class="shop-hero painted" style="background-image:url('assets/art/obra/trofeus.webp')"><h2>Conquistas</h2><span title="Medalhas">🏅 ${have}/${total}</span></div><div class="ach-prizes">${tierNames.map((n, i) => `<div title="Prêmio da medalha de ${n}"><span class="md-art" style="background-image:url('assets/art/colecao/medalha-${i}.webp')"></span><span class="rw"><i>${gi("coin", 18)}${fmt(tierGold[i])}</i><i>${gi("pearl", 18)}${tierGems[i]}</i></span></div>`).join("")}</div><div class="ach-grid">${achievements
    .map((a) => {
      const t = got[a.id] || 0,
        v = metrics[a.metric](s),
        next = a.goals[t];
      return `<div class="ach tier-${t}">${t ? `<span class="md-art sm" style="background-image:url('assets/art/colecao/medalha-${t - 1}.webp')"></span>` : pix(a.icon, "big")}<b>${a.name}</b><div class="medals">${[0, 1, 2].map((k) => `<span class="medal m${k} ${k < t ? "on" : ""}" title="${tierNames[k]}: ${fmt(a.goals[k])} ${a.unit}"></span>`).join("")}</div>${next ? `<div class="q-bar"><i style="width:${Math.min(100, (v / next) * 100)}%"></i><span>${fmt(v)}/${fmt(next)}</span></div>` : '<span class="tag">Completa</span>'}</div>`;
    })
    .join("")}</div></section>`;
}

// Lendários (chefões por região).
const button = (t, a, d = false) => `<button data-action="${a}" ${d ? "disabled" : ""}>${t}</button>`;
import { bossSpecies, bossState, bossMaxHp, bossUnlocked, bossDamage, BOSS_OPEN, BOSS_IN_FISHING } from "./bosses.js?v=2.0.0-13251ee6";
import { teamPower, legendFoe } from "./aquarium.js?v=2.0.0-13251ee6";
import { ELEMENTS } from "./companions.js?v=2.0.0-13251ee6";
export function bossesView(s, now = Date.now()) {
  const tp = Math.round(teamPower(s)), hasTeam = (s.aqua?.team || []).length > 0;
  return `<section class="panel boss-panel"><div class="shop-hero painted" style="background-image:url('assets/art/batalha/duelo.webp')"><h2>Chefões lendários</h2><span title="Poder da sua equipe">🐟 ${fmt(tp)}</span></div>
  <div class="boss-howto"><span>🔓 abra ${BOSS_OPEN} pontos da região</span><span>🐟 monte a equipe</span><span>⚔ duelo: equipe × chefão</span><span>🏆 vence quem for mais forte</span></div>
  ${hasTeam ? "" : '<p class="boss-team"><span class="bad">sem equipe montada</span> <button data-tab="aqua">Montar equipe</button></p>'}
  <div class="boss-grid">${regions.map((r, ri) => {
    const sp = bossSpecies[ri], open = bossUnlocked(s, ri), st = s.activities.bosses?.[ri] || { tier: 0 }, foe = legendFoe(ri, st.tier);
    const ratio = foe.power ? tp / foe.power : 0, tone = ratio >= 1.15 ? "good" : ratio >= 0.85 ? "even" : "bad";
    const cd = st.cd && st.cd > now ? Math.ceil((st.cd - now) / 60000) : 0, el = ELEMENTS[foe.el];
    const rw = { gems: 15 + ri * 5 + st.tier * 5, coins: 2000 * (ri + 1) * (st.tier + 1) };
    return `<div class="boss ${open ? "" : "locked"} ${tone}" style="--elc:${el.color}"><span class="boss-lv">Nv ${foe.lv}</span><div class="boss-art" style="background-image:url('assets/art/wiki/regiao-${ri}.webp')">${fishThumb(sp.id)}</div><b>👑 ${s.records[sp.id] ? sp.name : "???"}</b><small><span>${r.name}</span></small><small title="Estágio ${st.tier + 1}">${"★".repeat(Math.min(5, st.tier + 1))} <span style="color:${el.color}">${el.icon} <span>${el.name}</span></span></small>
      <div class="boss-vs"><span title="Sua equipe">🐟 ${fmt(tp)}</span><b>VS</b><span title="Chefão">👑 ${fmt(foe.power)}</span></div>
      <div class="boss-reward"><span title="Pérolas">${pix("fragment", "pearl")} ${rw.gems}</span><span title="Ouro">${pix("coin")} ${fmt(rw.coins)}</span><span title="Placa lendária">🏅</span></div>
      ${!open ? `<small class="muted" title="abra ${BOSS_OPEN} pontos da região">🔒 🗺️ ${s.unlocked.filter((a) => regionOf(a) === ri).length}/${BOSS_OPEN}</small>` : cd ? `<button disabled>⏳ ${cd} min</button>` : `<button class="primary" data-action="legend:${ri}" ${hasTeam ? "" : "disabled"}>⚔ Duelar</button>`}</div>`;
  }).join("")}</div></section>`;
}
export function bossBar(s) {
  if (!BOSS_IN_FISHING) return "";
  if (!(s.plan.enabled && s.plan.mode === "boss")) return "";
  const r = regionOf(s.area),
    st = s.activities.bosses?.[r];
  if (!st) return "";
  const max = bossMaxHp(r, st.tier);
  return `<b>⚔ ${bossSpecies[r].name} lendário · nv ${st.tier + 1}</b><div class="q-bar hp"><i style="width:${(st.hp / max) * 100}%"></i><span>${fmt(st.hp)}/${fmt(max)}</span></div>`;
}

// Entrada diária (7 dias) + metas semanais com baú. Só desenha.
import { loginStatus, LOGIN_REWARDS, weeklyView, WEEKLY_CHEST, weekIndex, trackView, trackReward, TRACK_LEVELS, TRACK_STEP } from "./retention.js?v=2.0.0-13251ee6";
export function retentionPanel(s, now = Date.now()) {
  const L = loginStatus(s, now), W = weeklyView(s, now), all = W.every((w) => w.claimed), chest = s.activities.weekly?.chest;
  const endsIn = (weekIndex(now) + 1) * 7 * 86400000 - 3 * 86400000 - now, dLeft = Math.floor(endsIn / 86400000), hLeft = Math.floor((endsIn % 86400000) / 3600000);
  const T = trackView(s, now);
  const track = T ? `<div class="panel-head">${H("crown", "Trilha da temporada")}<small title="${T.season.name}">${T.season.name}</small></div>
<div class="trk"><b class="trk-lv">${T.lv}<small>/${TRACK_LEVELS}</small></b><div class="q-bar"><i style="width:${T.lv >= TRACK_LEVELS ? 100 : (T.into / TRACK_STEP) * 100}%"></i><span>${T.lv >= TRACK_LEVELS ? "completa" : fmt(T.into) + "/" + TRACK_STEP + " capturas"}</span></div>
${T.next ? `<button class="q-claim trk-claim" data-action="track">${gi("chest", 16)} Nv ${T.next}</button>` : `<small class="muted" title="Próximo prêmio">${(() => { const r = trackReward(Math.min(TRACK_LEVELS, T.claimed + 1)); return r.title ? "🏆" : r.gold ? gi("coin", 14) + fmt(r.gold) : r.gems ? gi("pearl", 14) + r.gems : gi("bait", 14) + r.bait; })()}</small>`}</div>${T.titles.length ? `<p class="muted tiny">Títulos: ${T.titles.join(", ")}</p>` : ""}` : "";
  return `<section class="ret-panel">${track}<div class="panel-head">${H("chest", "Prêmio diário")}<small title="Sequência">🔥 ${L.streak}</small></div>
<div class="ret-days">${LOGIN_REWARDS.map((r, i) => { const st = i < L.day || (L.claimed && i === L.day) ? "got" : i === L.day && !L.claimed ? "now" : ""; return `<button class="ret-day ${st} ${i === 6 ? "big" : ""}" ${st === "now" ? 'data-action="login"' : "disabled"} title="Dia ${i + 1}: ${fmt(r.gold)} ouro, ${r.gems} pérolas${r.bait ? ", " + r.bait + " iscas" : ""}"><small>D${i + 1}</small>${gi(i === 6 ? "chest" : "coin", i === 6 ? 26 : 18)}<b>${st === "got" ? "✓" : fmt(r.gold)}</b></button>`; }).join("")}</div>
${L.broken ? '<p class="muted tiny">🔥 0 · ⟳</p>' : ""}
<div class="panel-head">${H("target", "Metas da semana")}<small title="Renova na segunda">⟳ ${dLeft}d${hLeft}h</small></div>
${W.map((w, i) => `<div class="quest ${w.done ? "done" : ""} ${w.claimed ? "claimed" : ""}">${gi(w.icon, 22)}<div class="q-body"><b>${w.text}</b><div class="q-bar"><i style="width:${(w.progress / w.goal) * 100}%"></i><span>${fmt(w.progress)}/${fmt(w.goal)}</span></div></div>${w.claimed ? '<span class="q-ok">✓</span>' : `<button class="q-claim" data-action="weekly:${i}" ${w.done ? "" : "disabled"} title="+${fmt(w.gold)} ouro, +${w.gems} pérolas">${gi("coin", 14)}${fmt(w.gold)}</button>`}</div>`).join("")}
<button class="ret-chest ${all && !chest ? "ready" : ""}" data-action="wchest" ${all && !chest ? "" : "disabled"}>${gi("chest", 30)}<span title="Baú da semana">${chest ? "✓" : `${gi("coin", 14)}${fmt(WEEKLY_CHEST.gold)} ${gi("pearl", 14)}${WEEKLY_CHEST.gems} ${gi("bait", 14)}${WEEKLY_CHEST.bait}`}</span><div class="q-bar"><i style="width:${(W.filter((w) => w.claimed).length / W.length) * 100}%"></i><span>${W.filter((w) => w.claimed).length}/${W.length}</span></div></button></section>`;
}
