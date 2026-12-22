import { areas, fish } from "./data.js?v=2.0.0-13251ee6";
import {
  techniques,
  baitTypes,
  modes,
  contracts,
  expeditions,
  crafting,
  improvements,
  milestones,
} from "./content.js?v=2.0.0-13251ee6";
import {
  availableTechnique,
  baitCount,
  estimatePlan,
  planPreview,
  milestoneValue,
  tutorialSteps,
  researchProgress,
  offlineLimit,
} from "./journey.js?v=2.0.0-13251ee6";
import { capacity, cycleSeconds, level } from "./engine.js?v=2.0.0-13251ee6";
import { fishThumb } from "./art.js?v=2.0.0-13251ee6";
import { icon, pix, costChips } from "./icons.js?v=2.0.0-13251ee6";
import { rodTypes, equippedRod, BOX_COST, SANCTUARY, FRAGMENT_CHANCE } from "./relics.js?v=2.0.0-13251ee6";
import { cupStatus, cupRewards, CUP_ATTEMPTS } from "./cup.js?v=2.0.0-13251ee6";
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const number = (n) => Math.floor(n).toLocaleString("pt-BR");
// Requisito em ícone: vermelho quando ainda falta.
const need = (ok, text, name) => `<i class="${ok ? "" : "lack"}" title="${name}">${text}</i>`;
const button = (text, action, disabled = false) =>
  `<button data-action="${action}" ${disabled ? "disabled" : ""}>${text}</button>`;
const selected = (a, b) => (a === b ? "selected" : "");
const checked = (v) => (v ? "checked" : "");
export const reasons = {
  manual: "Pausada por você",
  full: "Mochila cheia: organize as capturas",
  limit: "Limite de tentativas concluído",
  contract: "Encomenda pronta",
  expedition: "Objetivo da expedição concluído",
  "expedition-limit": "Expedição encerrada no limite de tentativas",
  "sanctuary-end": "Visita ao santuário concluída",
  "cup-limit": "Tentativas da copa semanal esgotadas",
  lease: "Outra aba assumiu a jornada",
  budget: "Limite de gasto alcançado",
};
// O03: rascunho efêmero vindo do catálogo (área + espécie). Só entra no plano ao salvar (configurePlan revalida).
let draft = null;
export const setPlanDraft = (d) => (draft = d);
// O05: próxima ação sugerida para cada parada (rótulo, ação existente).
export const recover = {
  full: ["Abrir mochila", "bag"],
  limit: ["Ajustar limites", "afk"],
  budget: ["Ajustar orçamento", "afk"],
  manual: ["Retomar", "toggle"],
  contract: ["Ver encomenda", "market"],
};
export function previewView(pv) {
  const m = pv.firstStop && Number.isFinite(pv.firstStop.minutes) ? `~${pv.firstStop.minutes} min` : "";
  return `<div class="plan-preview"><div class="pv-row"><span title="Segundos por ciclo">⏱️<b>${pv.cycle}s</b></span><span title="Tentativas por hora">🎣<b>${pv.attemptsPerHour}/h</b></span><span title="Chance média">🎯<b>~${Math.round(pv.chance * 100)}%</b></span><span title="Gasto máximo em iscas nesta sessão">🪱<b>${pv.spendMax} 🪙</b></span></div>
    ${pv.firstStop ? `<p class="pv-stop" title="Primeira parada provável">🛑 <span>${pv.firstStop.text}</span> ${m ? `<b>${m}</b>` : ""}</p>` : ""}<details><summary>Mais detalhes</summary><p>${pv.policy.join(" ")}</p><ul>${pv.stops.map((x) => `<li>${x.text}</li>`).join("")}</ul><ul>${pv.bonuses.map((b) => `<li><b>${b.from}:</b> ${b.text}</li>`).join("")}</ul><small>${pv.note}</small></details></div>`;
}
export function reportView(r, title = "Relatório da jornada") {
  const cell = (ic, label, value, cls = "") => `<div class="${cls}" title="${label}"><i>${ic}</i><b>${value}</b><small>${label}</small></div>`;
  const tot = Math.max(1, r.captures + r.escaped), mini = (ic, label, v) => (v ? `<span class="chip" title="${label}">${ic} ${number(v)}</span>` : "");
  return `<section class="panel session-report"><div class="shop-hero painted rep-hero" style="background-image:url('assets/art/janela/relatorio.webp')"><h2>${title}</h2><span title="Tempo">⏱️ ${Math.floor(r.elapsed / 60)} min</span></div>
    <div class="rep-grid">${cell("🐟", "Capturas", number(r.captures), "big")}${cell("⭐", "XP", number(r.xp), "big")}${cell("🪙", "Entradas", "+" + number(r.coinsIn), "big")}${cell("🛒", "Gastos", "−" + number(r.coinsOut))}${cell("🔬", "Pesquisa", number(r.research || 0))}${cell("⚖️", "Peso", r.weight.toFixed(1) + " kg")}</div>
    <div class="rep-bar" title="${number(r.attempts)} tentativas · ${number(r.escaped)} fugas"><i style="width:${((r.captures / tot) * 100).toFixed(0)}%"></i><span>🎯 ${((r.captures / tot) * 100).toFixed(0)}%</span></div>
    <p class="chips">${mini("✨", "Espécies novas", r.newSpecies)}${mini("🏅", "Recordes", r.records)}${mini("🎒", "Guardadas", r.kept)}${mini("🪙", "Vendidas", r.sold)}${mini("🌊", "Soltas", r.released)}${mini("🔒", "Protegidas", r.protected)}${mini("📦", "Para encomenda", r.reserved)}${mini("🎒❗", "Soltas por mochila cheia (nenhuma protegida)", r.overflow)}${mini("🪵", "Madeira", r.materials.madeira)}${mini("⛓️", "Metal", r.materials.metal)}${mini("🧵", "Fibra", r.materials.fibra)}${mini("🪱", "Iscas usadas", r.baitUsed.ceva + r.baitUsed.fruit + r.baitUsed.live)}${mini("🧰", "Kits de preparo", r.kitsUsed)}</p>
    ${r.limited ? `<p class="muted" title="O limite de ausência cresce com melhorias">⏳ ${Math.round(r.limited / 60)} min além do limite</p>` : ""}${r.reason ? `<div class="notice"><span>${reasons[r.reason] || esc(r.reason)}</span>${recover[r.reason] ? ` <button class="link" data-action="${recover[r.reason][1]}">${recover[r.reason][0]} →</button>` : ""}</div>` : ""}<div class="session-species">${Object.entries(r.species).map(([id, count]) => `<span>${fishThumb(+id, "small")} <span>${fish[id].name}</span> <b>×${count}</b></span>`).join("") || '<p class="sc-none">🎣 <small>Ainda sem capturas</small></p>'}</div></section>`;
}
// Vitrine do plano: foto do lugar e os peixes dali; tocar num peixe o escolhe como preferido.
export function planLook(s, area, target = -1) {
  return `<div class="pl-top"><b>${areas[area][0]}</b></div><div class="pl-fish">${fish
    .filter((f) => f.area === area)
    .map((f) => `<button type="button" data-plan-fish="${f.id}" class="${f.id === target ? "on" : ""} ${s.records[f.id] ? "" : "new"}" title="${f.name}" aria-label="${f.name}" aria-pressed="${f.id === target}">${fishThumb(f.id, "small")}</button>`)
    .join("")}</div>`;
}
export const planBg = (area) => `linear-gradient(#07181b22, #07181bb0), url('${spotArt(area)}')`;
export function afkView(s) {
  const d = draft && s.unlocked.includes(draft.area) ? draft : null,
    p = d ? { ...s.plan, area: d.area, target: d.target } : s.plan,
    area = d ? d.area : s.area,
    disabled = "";
  return `<section class="panel"><div class="shop-hero painted plan-hero" style="background-image:url('assets/art/janela/plano.webp')"><h2>Plano de pesca</h2>${button("📖 <span>Relatório</span>", "report")}</div>${d ? `<p class="notice">Rascunho do catálogo: ${areas[d.area][0]} · alvo ${s.records[d.target] ? fish[d.target].name : "espécie ainda não registrada"}. Nada foi aplicado: revise e salve o plano. A preferência aumenta a chance da espécie, não garante a captura. <button class="link" data-action="catalog-back">← Voltar ao catálogo</button></p>` : ""}<div class="path-grid plan-pre">${[["trade", "🪙", "Comércio contínuo"], ["collection", "📖", "Coleção protegida"], ["research", "🌊", "Pesquisa e soltura"]].map(([k, ic, n]) => `<button class="path" data-action="preset:${k}"><i>${ic}</i><b>${n}</b></button>`).join("")}</div><form id="plan-form"><div id="plan-look" class="plan-look" style="background-image:${planBg(area)}">${planLook(s, area, p.target)}</div><fieldset ${disabled}><div class="form-grid"><label><span class="fl">🗺️ <span>Ambiente</span></span><select id="plan-area">${areas.map((a, i) => `<option value="${i}" ${selected(i, area)} ${s.unlocked.includes(i) ? "" : "disabled"}>${a[0]}${s.unlocked.includes(i) ? "" : " · bloqueado"}</option>`).join("")}</select></label><label><span class="fl">🎮 <span>Modalidade</span></span><select id="plan-mode">${modes.map(([id, name]) => `<option value="${id}" ${selected(id, p.mode)}>${name}</option>`).join("")}</select></label><label><span class="fl">🎣 <span>Técnica</span></span><select id="plan-technique">${techniques.map((t) => `<option value="${t.id}" ${selected(t.id, p.technique)} ${availableTechnique(s, t.id) ? "" : "disabled"}>${t.name} · ${availableTechnique(s, t.id) ? "disponível" : "nível " + t.level + ", conjunto " + t.power}</option>`).join("")}</select></label><label><span class="fl">🪱 <span>Isca</span></span><select id="plan-bait">${baitTypes.map((b) => `<option value="${b.id}" ${selected(b.id, p.bait)}>${b.name} · ${b.id === "natural" ? "∞" : baitCount(s, b.id) + " un."}</option>`).join("")}</select></label><label><span class="fl">🐟 <span>Espécie preferida</span></span><select id="plan-target"><option value="-1">Qualquer espécie</option>${fish
    .filter((f) => f.area === area)
    .map(
      (f) =>
        `<option value="${f.id}" ${selected(f.id, p.target)}>${f.name}</option>`,
    )
    .join("")}</select></label><label><span class="fl">📦 <span>Destino padrão</span></span><select id="plan-action">${[
    ["keep", "Guardar"],
    ["sell", "Vender"],
    ["release", "Soltar"],
    ["smart", "Vender comuns, soltar demais"],
  ]
    .map(
      ([id, name]) =>
        `<option value="${id}" ${selected(id, p.action)}>${name}</option>`,
    )
    .join(
      "",
    )}</select></label></div><div class="check-grid tog">${[
    ["protectNew", "Guardar novas", "✨", "Guardar espécies novas"],
    ["protectRecords", "Guardar recordes", "🏅", "Guardar novos recordes"],
    ["protectRare", "Guardar raros", "💎", "Guardar raros (grau5)"],
    ["autoBuy", "Repor iscas", "🪱", "Reabastecer iscas automaticamente"],
    ["stopOnFull", "Parar se lotar", "🎒", "Parar quando a mochila lotar"],
    ["returnOnStop", "Voltar à vila", "🏠", "Retornar à vila ao concluir"],
    ["autoObjectives", "Receber prêmios", "🎁", "Entregar/receber objetivos automaticamente"],
  ]
    .map(
      ([id, label, ic, tip]) =>
        `<label title="${tip}"><input id="plan-${id}" type="checkbox" ${checked(p[id])}><i>${ic}</i><span>${label}</span></label>`,
    )
    .join(
      "",
    )}</div><div class="form-grid three"><label title="Orçamento de iscas nesta sessão"><span class="fl">🪱 <span>Gasto máximo</span></span><input id="plan-spendLimit" type="number" min="0" max="100000" value="${p.spendLimit}"></label><label title="Reserva mínima de ouro"><span class="fl">🪙 <span>Guardar ouro</span></span><input id="plan-reserveCoins" type="number" min="0" max="1000000" value="${p.reserveCoins}"></label><label title="Parar após tentativas (0 = sem limite)"><span class="fl">🛑 <span>Parar após</span></span><input id="plan-stopAfter" type="number" min="0" max="100000" value="${p.stopAfter}"></label></div><button type="submit" class="primary">Salvar plano</button></fieldset></form>${previewView(planPreview(s, capacity(s)))}<details><summary>Como técnicas e iscas mudam a pescaria</summary>${techniques.map((t) => `<p><b>${t.name}:</b> ${t.description}</p>`).join("")}${baitTypes.map((b) => `<p><b>${b.name}:</b> ${b.description}</p>`).join("")}<p>Preferência por espécie aumenta seu peso na seleção; não garante a captura. Proteções e reservas de encomenda têm prioridade sobre venda/soltura. Capturas protegidas nunca são descartadas automaticamente; a rotina para se não houver espaço.</p></details></section>${reportView(s.run.report)}`;
}
export function cupView(s, now = Date.now()) {
  const st = cupStatus(s, now),
    { cup, rule } = st,
    tech = techniques.find((t) => t.id === rule.technique),
    days = Math.max(0, Math.ceil((st.endsAt - now) / 86400000)),
    next = rule.tiers.find((t) => cup.score < t),
    pct = Math.min(100, (cup.score / rule.tiers[2]) * 100);
  return `<section class="panel cup-panel"><div class="shop-hero painted" style="background-image:url('assets/art/lendas/taca.webp')"><h2>${rule.name} <span class="tip" title="${rule.summary}">ⓘ</span></h2><span>⏳ ${days}d</span></div><div class="act-chips"><i title="Mapas válidos">🗺 ${rule.areas.map((a) => areas[a][0]).join(" · ")}</i><i title="Técnica favorecida">🎣 ${tech.name}${availableTechnique(s, tech.id) ? "" : " 🔒"}</i></div><div class="cup-track" role="progressbar" aria-valuemin="0" aria-valuemax="${rule.tiers[2]}" aria-valuenow="${cup.score}" aria-label="Pontos da copa"><i style="width:${pct}%"></i>${rule.tiers.map((t) => `<b style="left:${(t / rule.tiers[2]) * 100}%" title="${t} pontos"></b>`).join("")}</div><div class="act-stats"><span title="Pontos">⭐<b>${cup.score.toFixed(1)}</b></span><span title="Tentativas">🎯<b>${st.left}/${CUP_ATTEMPTS}</b></span><span title="Espécies">🐟<b>${cup.species.length}</b></span><span title="Recorde">🏅<b>${(cup.best[rule.id] || 0).toFixed(1)}</b></span></div><div class="act-grid3">${cupRewards
    .map(
      (r, i) =>
        `<div class="act-card cup-tier tier-${i}"><b>${["🥉", "🥈", "🥇"][i]} ${rule.tiers[i]} pts</b><div class="act-rw">🪙 ${r.coins} 📖 ${r.research}${r.parts ? " ⚙ " + r.parts : ""}</div>${button(cup.claims.includes(i) ? "✔" : "Receber", "cup-claim:" + i, cup.claims.includes(i) || cup.score < rule.tiers[i])}</div>`,
    )
    .join("")}</div>${st.blocker ? `<p class="notice">${st.blocker}</p>` : st.left ? button(s.plan.mode === "cup" && s.plan.enabled ? "Ajustar plano da copa" : "Preparar copa", "prepare-cup") + (next ? ` <small class="muted">+${(next - cup.score).toFixed(1)} pts p/ próxima</small>` : "") : '<p class="act-warn">✔ semana encerrada · nova regra segunda</p>'}</section>`;
}
export function relicsView(s) {
  const eq = equippedRod(s),
    lv = level(s),
    sc = s.sanctuary,
    canSanctuary =
      lv >= SANCTUARY.level &&
      !sc.left &&
      s.coins >= SANCTUARY.coins &&
      s.supplies.kit >= SANCTUARY.kits &&
      s.research.points >= SANCTUARY.research;
  return `<section class="panel relics-panel"><div class="shop-hero painted" style="background-image:url('assets/art/lendas/caixa.webp')"><h2>Caixa de varas lendárias</h2><span title="${Math.round(FRAGMENT_CHANCE * 100)}% por captura · repetida = ⚙ 1">🧩 ${s.supplies.fragments}/${BOX_COST}</span></div>${button("🎁 Abrir · 🧩 " + BOX_COST, "open-box", s.supplies.fragments < BOX_COST)}<div class="act-grid3">${rodTypes
    .map((r) => {
      const owned = s.relics.rods.includes(r.id),
        on = eq?.id === r.id;
      return `<div class="act-card rod ${owned ? "owned" : "locked"} ${on ? "on" : ""}"><span class="rod-art r${rodTypes.indexOf(r)}" aria-hidden="true"></span><b>${owned ? `<span>${r.name}</span>` : "🔒 ???"}</b><div class="act-rw"><i title="Chance de captura">🎯 +${(r.chance * 100).toFixed(1)}</i><i title="Porte">⚖ ×${r.size.toFixed(2)}</i><i title="Chance na caixa">🎲 ${((r.weight / rodTypes.reduce((n, x) => n + x.weight, 0)) * 100).toFixed(0)}%</i></div>${owned ? button(on ? "Equipada" : "Equipar", "equip-rod:" + r.id, on) : ""}</div>`;
    })
    .join("")}</div></section><section class="panel sanctuary-panel"><div class="shop-hero painted" style="background-image:url('assets/art/lendas/santuario.webp')"><h2>Santuário das Águas</h2><span title="Espécies">🐟 30</span><span title="Peso">⚖ +${Math.round((SANCTUARY.size - 1) * 100)}%</span><span title="Tentativas">🎯 ${SANCTUARY.attempts}</span><span title="Visitas restantes">🎟 ${sc.left}</span></div><div class="act-chips">${need(s.coins >= SANCTUARY.coins, "🪙 " + SANCTUARY.coins, "Ouro")}${need(s.supplies.kit >= SANCTUARY.kits, "🧰 " + SANCTUARY.kits, "Kit de expedição")}${need(s.research.points >= SANCTUARY.research, "📖 " + SANCTUARY.research, "Pesquisa")}${need(lv >= SANCTUARY.level, "⭐ " + SANCTUARY.level, "Nível de pescador")}<i title="Ingressos usados">🎫 ${sc.passes}</i></div>${sc.left ? button("Preparar santuário", "prepare-sanctuary") : button("Comprar ingresso", "buy-sanctuary", !canSanctuary)}</section>`;
}
export function activitiesView(s) {
  const active = contracts.find((c) => c.id === s.activities.contract?.id),
    e = s.activities.expedition;
  return `${cupView(s)}${relicsView(s)}<section class="panel act-sec"><div class="shop-hero painted mural" style="background-image:url('assets/art/janela/mural.webp')"><h2>Encomendas da comunidade</h2><span>📜 ▸ 🎣 ▸ 🎁</span></div><div class="act-grid3">${contracts
    .map((c) => {
      const count = s.bag.filter((f) => f.id === c.fish).length,
        isActive = active?.id === c.id;
      return `<div class="act-card xp-card ord ${isActive ? "on" : ""} ${s.unlocked.includes(c.area) ? "" : "far"}" title="${areas[c.area][0]}"><div class="xp-pic" style="background-image:url('${spotArt(c.area)}')">${fishThumb(c.fish)}<span class="xp-goal"><b>${count}/${c.quantity}</b></span></div><b>${c.name}</b><small>${fish[c.fish].name}</small><div class="act-rw"><i>🪙 ${c.reward}</i><i>📖 4</i></div>${isActive ? button("📦 Entregar", "deliver-contract", count < c.quantity) + button("🎣", "prepare-contract:" + c.id) + button("✕", "abandon-contract") : button(!s.unlocked.includes(c.area) ? "🔒 " + areas[c.area][0] : active ? "1 por vez" : "Aceitar", "accept-contract:" + c.id, !!active || !s.unlocked.includes(c.area))}</div>`;
    })
    .join(
      "",
    )}</div></section><section class="panel act-sec"><div class="act-hd"><span class="act-ic">🧭</span><div><b>Expedições de campo</b><small>meta + limite de tentativas</small></div><span class="act-pill">🧰 ${s.supplies.kit} · ⚙ ${s.supplies.parts}</span></div><div class="act-grid2">${expeditions
    .map((spec) => {
      const current = e?.id === spec.id,
        value = current
          ? spec.kind === "count"
            ? e.caught
            : spec.kind === "weight"
              ? e.weight
              : e.species.length
          : 0;
      return `<div class="act-card xp-card ${current ? "on" : ""} ${s.unlocked.includes(spec.area) && level(s) >= spec.level ? "" : "far"}" title="${spec.description}"><div class="xp-pic" style="background-image:url('${spotArt(spec.area)}')"><span class="xp-goal">${{ count: "🎣", species: "🐟", weight: "⚖️" }[spec.kind]} <b>${spec.goal}</b>${spec.kind === "weight" ? " kg" : ""}</span><span class="xp-need">${s.unlocked.includes(spec.area) ? "" : `<i class="lack" title="Abra este lugar no mapa">🔒</i>`}${need(level(s) >= spec.level, "⭐ " + spec.level, "Nível de pescador")}${need(s.supplies.kit >= (spec.kits || 1), "🧰 " + (spec.kits || 1), "Kit de expedição")}${spec.boat || spec.area >= 3 ? need(s.boat >= (spec.boat || 1), "⛵ " + (spec.boat || 1), "Barco") : ""}</span></div><b>${spec.name}</b><div class="act-rw"><i title="Tentativas">🎯 ${spec.limit}</i><i>🪙 ${spec.reward}</i><i>📖 ${spec.research}</i><i>⚙ 1</i></div>${current ? `<div class="act-bar"><i style="width:${Math.min(100, (value / spec.goal) * 100)}%"></i><span>${value.toFixed(spec.kind === "weight" ? 1 : 0)}/${spec.goal} · ${e.status === "active" ? "⏳" : e.status === "complete" ? "✔" : "✕"}</span></div>` : ""}${current && e.status === "complete" && !e.claimed ? button("🎁 Receber", "claim-expedition") : current && e.status === "active" ? '<button data-tab="fish">🎣 Pescar</button>' : button("🧭 Iniciar", "expedition:" + spec.id, s.supplies.kit < (spec.kits || 1) || s.boat < (spec.boat || (spec.area >= 3 ? 1 : 0)) || level(s) < spec.level || !s.unlocked.includes(spec.area) || e?.status === "active")}${current && e.status === "active" ? button("✕", "abandon-expedition") : ""}</div>`;
    })
    .join(
      "",
    )}</div>${button("🧰 Fabricar kit", "workshop")}</section><section class="panel act-sec"><div class="act-hd"><span class="act-ic">🏁</span><div><b>Marcos da jornada</b></div><span class="act-pill">✔ ${s.milestoneClaims.length}/${milestones.length}</span></div><div class="act-grid3">${milestones.slice().sort((a, b) => (s.milestoneClaims.includes(a.id) - s.milestoneClaims.includes(b.id)) || ((milestoneValue(s, b.kind) >= b.goal) - (milestoneValue(s, a.kind) >= a.goal))).map((m) => `<div class="act-card ${s.milestoneClaims.includes(m.id) ? "done" : milestoneValue(s, m.kind) >= m.goal ? "ready" : ""} ms"><div class="xp-pic" style="background-image:url('assets/art/${MS_ART[m.kind] || "janela/diario"}.webp')"><i>${MS_ICON[m.kind] || "🏁"}</i></div><b><i class="ms-ic" hidden>${MS_ICON[m.kind] || "🏁"}</i> <span>${m.name}</span></b><div class="act-bar"><i style="width:${Math.min(100, (milestoneValue(s, m.kind) / m.goal) * 100)}%"></i><span>${Math.min(m.goal, milestoneValue(s, m.kind))}/${m.goal}</span></div><div class="act-rw">🪙 ${m.coins} 📖 ${m.research}</div>${button(s.milestoneClaims.includes(m.id) ? "✔" : "Receber", "milestone:" + m.id, s.milestoneClaims.includes(m.id) || milestoneValue(s, m.kind) < m.goal)}</div>`).join("")}</div></section>`;
}
const MS_ART = { caught: "cena/pescar", released: "evento/piracema", species: "janela/diario", orders: "janela/mural", expeditions: "missoes/patrulha", studies: "janela/ciencia" };
const MS_ICON = { caught: "🎣", released: "🌊", species: "🐟", orders: "📦", expeditions: "🧭", studies: "🔬" };
// O efeito em ícone; a frase completa fica na dica do cartão.
const FX = { kit: "🧭 ×1", parts: "⚙ ×1", fruit: "🪱 ×10", live: "🪱 ×10", hold: "🎒 +50", lab: "⭐ +8%", hull: "⏱ −4%", compass: "⏳ +1 h" };
const CRAFT_ICON = { kit: "kit", parts: "parts", fruit: "fruit", live: "live" };
const IMPROVE_ICON = { hold: "chest", lab: "lab", hull: "hull", compass: "compass" };
export function resourceBar(s) {
  return `<div class="res-bar">${costChips({ coins: s.coins, madeira: s.materials.madeira, metal: s.materials.metal, fibra: s.materials.fibra, parts: s.supplies.parts, kit: s.supplies.kit, research: s.research.points, fragments: s.supplies.fragments || 0 })}</div>`;
}
export function workshopExtras(s) {
  return `<section class="panel craft-panel"><h2>${icon("workshop")} Bancada</h2>${resourceBar(s)}<div class="tile-grid">${crafting
    .map((r) => {
      const ok = s.coins >= r.cost && Object.entries(r.materials).every(([k, n]) => s.materials[k] >= n);
      return `<div class="tile" title="${r.description}">${pix(CRAFT_ICON[r.id] || "parts", "big")}<h4>${r.name}</h4><p class="fx">${FX[r.id] || r.description}</p>${costChips({ coins: r.cost, ...r.materials }, s)}${button("Fabricar", "recipe:" + r.id, !ok)}</div>`;
    })
    .join("")}</div></section><section class="panel improve-panel"><h2>${icon("star")} Melhorias permanentes</h2><div class="tile-grid">${improvements
    .map((u) => {
      const n = s.improvements[u.id],
        max = n === u.max,
        cost = { coins: u.cost * (n + 1), parts: u.parts * (n + 1), research: u.research * (n + 1) },
        ok = !max && s.coins >= cost.coins && s.supplies.parts >= cost.parts && s.research.points >= cost.research && !(u.id === "hull" && !s.boat);
      return `<div class="tile" title="${u.description}">${pix(IMPROVE_ICON[u.id] || "star", "big")}<span class="lv">${"★".repeat(n)}${"☆".repeat(u.max - n)}</span><h4>${u.name}</h4><p class="fx">${FX[u.id] || u.description}</p>${max ? '<span class="tag">Máximo</span>' : costChips(cost, s) + button("Melhorar", "facility:" + u.id, !ok)}</div>`;
    })
    .join("")}</div></section>`;
}
const spotArt = (i) => (i >= 6 ? `assets/art/spots/spot-${i}.jpg` : `assets/art/${["fishing-ground", "lake-ground", "stream-ground", "flood-ground", "channel-ground", "expedition-ground", "flood-ground", "channel-ground", "stream-ground", "expedition-ground"][i]}.webp`);
export function researchView(s) {
  return `<section class="panel research-panel"><div class="shop-hero painted" style="background-image:url('assets/art/janela/ciencia.webp')"><h2>Conhecimento que volta ao rio <span class="tip" title="Estudar um espécime: +15 XP e 3 pontos. Modo Pesquisa: 1 ponto por soltura. 5 patamares por área (1, 5, 15, 40 e 100 estudos por espécie), cada um +2% XP e +0,5 de chance.">ⓘ</span></h2><span title="Pontos de pesquisa">🔬 ${number(s.research.points)}</span></div><div class="icon-row">${button("🎒 <span>Espécimes</span>", "bag")} ${button("📋 <span>Plano</span>", "preset:research")} ${button("📖 <span>Catálogo</span>", "catalog")}</div><div class="grid rs-grid">${areas
    .map((a, area) => {
      const progress = researchProgress(s, area);
      return `<div class="card rs-card ${progress.canClaim ? "ready" : ""} ${s.unlocked.includes(area) ? "" : "locked"}"><i class="rs-pic" style="background-image:url('${spotArt(area)}')">${s.unlocked.includes(area) ? "" : "🔒"}</i><h3>${a[0]}</h3><div class="rs-stars" title="Patamar ${progress.rank}/5">${"★".repeat(progress.rank)}<i>${"☆".repeat(5 - progress.rank)}</i></div><div class="pbar" title="Espécies com ${progress.threshold} estudos"><i style="width:${(progress.done / Math.max(1, progress.total)) * 100}%"></i><span>🔬 ${progress.done}/${progress.total} · ${progress.threshold}×</span></div><small class="rs-bonus">⭐ +${progress.rank * 2}% · 🎯 +${(progress.rank * 0.5).toFixed(1)}</small>${button(progress.rank === 5 ? "✓" : "▲ " + (progress.rank + 1), "project:" + area, !progress.canClaim)}</div>`;
    })
    .join("")}</div></section>`;
}
export function guidanceView(s) {
  const steps = tutorialSteps(s),
    next = steps.find((x) => !x[1]);
  return `<section class="panel guidance pic"><div><span class="section-title">PRÓXIMO PASSO</span><h3>${next ? next[0] : "Sua jornada está aberta"}</h3><span class="g-dots" title="${steps.filter((x) => x[1]).length}/${steps.length} etapas de iniciação">${steps.map((x) => `<i class="${x[1] ? "on" : x === next ? "now" : ""}"></i>`).join("")}</span></div>${next ? button("Continuar", next[2]) : button("Ver atividades", "activities")}</section>`;
}
export function sessionSidebar(s) {
  const r = s.run.report;
  return `<section><div class="section-title">${s.auto ? "ROTINA ATIVA" : "ROTINA PAUSADA"}</div><h2>${s.plan.enabled ? modes.find(([id]) => id === s.plan.mode)?.[1] : "Pesca livre"}</h2><div class="stat"><small>Ciclo / ausência</small><b>${cycleSeconds(s)}s / ${offlineLimit(s)}h</b></div><div class="stat"><small>Mochila</small><b>${s.bag.length}/${capacity(s)}</b></div><div class="stat"><small>Sessão</small><b>${r.captures} capturas</b></div><div class="stat"><small>Saldo da sessão</small><b>${number(r.coinsIn - r.coinsOut)} ◉</b></div><div class="notice">${reasons[r.reason] || "Proteções e limites do plano são respeitados também durante a ausência."}</div><p>${button("Plano AFK", "afk")} ${button("Relatório", "report")}</p></section>`;
}
export function featureView(tab, s) {
  if (tab === "afk") return afkView(s);
  if (tab === "activities") return activitiesView(s);
  if (tab === "report")
    return (
      reportView(s.run.report) +
      (s.run.lastReport ? reportView(s.run.lastReport, "Sessão anterior") : "")
    );
  if (tab === "research") return researchView(s);
  return null;
}

// Frota: os 6 barcos lado a lado, com imagem, efeito e custo em etiquetas.
const BOAT_ART = [["boats-atlas", 0], ["boats-atlas", 1], ["boats-atlas", 2], ["boats-atlas2", 0], ["boats-atlas2", 1], ["boats-atlas2", 2]];
const BOAT_POS = { "boats-atlas": [[1.8, 42.5, 2172, 724, 627, 180, 39, 308], [35, 38.6, 2172, 724, 645, 214, 754, 280], [68, 21, 2172, 724, 665, 344, 1470, 154]], "boats-atlas2": [[0, 0], [50, 0], [100, 0]] };
export function boatStyle(level) {
  const [atlas, k] = BOAT_ART[Math.max(0, Math.min(BOAT_ART.length, level) - 1)];
  return atlas === "boats-atlas2" ? `background-image:url('assets/art/boats-atlas2.webp');background-size:300% 100%;background-position:${k * 50}% 0` : `background-image:url('assets/art/boats-atlas.webp');background-size:${(2172 / [627, 645, 665][k]) * 100}% auto;background-position:${(([39, 754, 1470][k]) / (2172 - [627, 645, 665][k])) * 100}% ${(([308, 280, 154][k]) / (724 - [180, 214, 344][k])) * 100}%`;
}
const fmtPct = (n) => String(n).replace(".", ",");
export const BOAT_PORT = [0, 1, 2, 3, 4, 8]; // porto de fundo de cada barco no estaleiro
export function boatView(s, boats) {
  const next = boats.find((b) => b.level === s.boat + 1);
  return `<section class="panel boat-panel"><h2>${icon("shipyard")} <span>Frota</span></h2><p class="chips" title="Cada barco acelera o ciclo de pesca em 2,5% e soma 1h de ausência (até 10h). A lancha (nível 3) libera a expedição das cabeceiras."><span class="chip">⚡ +${fmtPct(s.boat * 2.5)}%</span><span class="chip">🧭 barco 3: cabeceiras</span></p><div class="fleet">${boats
    .map((b) => {
      const own = s.boat >= b.level,
        isNext = next?.level === b.level;
      const style = boatStyle(b.level);
      return `<div class="boat-card ${own ? "own" : ""} ${s.boat === b.level ? "current" : ""} ${isNext ? "next" : ""}"><span class="boat-bay" style="background-image:url('assets/art/chegada/porto-${BOAT_PORT[b.level - 1]}.webp')"><span class="boat-img" style="${style}"></span></span><b>${b.name}</b><span class="lv">${own ? (s.boat === b.level ? "● seu barco" : "✓") : (level(s) < b.minLevel ? "🔒 " : "") + "⭐ " + b.minLevel}</span><small class="boat-fx">⚡ +${fmtPct(b.level * 2.5)}%</small>${isNext && s.boat ? costChips({ coins: b.cost, parts: b.parts, madeira: b.wood, metal: b.metal, research: b.research }, s) + button("Construir", "boat-up", level(s) < b.minLevel || s.coins < b.cost || s.supplies.parts < b.parts || s.materials.madeira < b.wood || s.materials.metal < b.metal || s.research.points < b.research) : ""}</div>`;
    })
    .join("")}</div>${!s.boat ? "<p>Construa primeiro a canoa acima.</p>" : ""}</section>`;
}
