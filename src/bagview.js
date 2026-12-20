// Mochila 1.6: filtros, ordenação, seleção em lote e painel de detalhe.
import { fish, areas, regions, regionOf } from "./data.js";
import { gradeOf } from "./quality.js";
import { fishThumb } from "./art.js";
import { sceneBanner } from "./scenes.js";
import { pix, costChips } from "./icons.js";
import { trophySlots } from "./trophies.js";
import { fishEn } from "./fish-en.js";
import * as A from "./aquarium.js";
import * as C from "./companions.js";

const RAR = ["", "Comum", "Incomum", "Rara", "Épica", "Lendária"], RCOL = ["", "#a7b0b3", "#3fbf6a", "#3a8ee8", "#b06cff", "#ffb020"];
// Ficha de equipe que o peixe teria se fosse recrutado (mesma identidade do recrutamento).
const asComp = (c) => ({ uid: c.uid, id: c.id, w: c.weight, b: "", v: 6, lv: 1, xp: 0, ph: C.wildPhase(c.uid), rf: [0, 0, 0, 0, 0, 0], hp: 1 });
const sheetOf = (c) => { try { return A.sheet(asComp(c)); } catch { return null; } };

const ORDER = { S: 4, A: 3, B: 2, C: 1, D: 0 };
export const bagUi = { q: "", grade: "", prot: "", region: "", sort: "recent", selected: new Set(), focus: "" };

export function filteredBag(s, ui = bagUi) {
  const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = normalize(ui.q.trim());
  let list = s.bag.map((c, i) => ({ c, i, g: gradeOf(c.id, c.weight).id }));
  if (q) list = list.filter(({ c }) => [fish[c.id].name, fish[c.id].scientific, fishEn[fish[c.id].name] || ""].some(name => normalize(name).includes(q)));
  if (ui.grade) list = list.filter(({ g }) => g === ui.grade);
  if (ui.prot === "yes") list = list.filter(({ c }) => c.protected);
  if (ui.prot === "no") list = list.filter(({ c }) => !c.protected);
  if (ui.region !== "") list = list.filter(({ c }) => regionOf(fish[c.id].area) === +ui.region);
  const by = {
    recent: (a, b) => b.i - a.i,
    value: (a, b) => b.c.value - a.c.value,
    weight: (a, b) => b.c.weight - a.c.weight,
    grade: (a, b) => ORDER[b.g] - ORDER[a.g] || b.c.value - a.c.value,
    rarity: (a, b) => fish[b.c.id].rarity - fish[a.c.id].rarity || b.c.value - a.c.value,
    name: (a, b) => fish[a.c.id].name.localeCompare(fish[b.c.id].name),
  }[ui.sort] || ((a, b) => b.i - a.i);
  return list.sort(by);
}

export function bagView(s, cap, ui = bagUi) {
  // limpa seleção de itens que saíram da mochila
  for (const uid of [...ui.selected]) if (!s.bag.some((c) => c.uid === uid)) ui.selected.delete(uid);
  const list = filteredBag(s, ui),
    total = list.reduce((n, x) => n + (x.c.protected ? 0 : x.c.value), 0),
    sel = s.bag.filter((c) => ui.selected.has(c.uid)),
    hiddenSelected = sel.filter(c => !list.some(x => x.c.uid === c.uid)).length,
    selValue = sel.filter((c) => !c.protected).reduce((n, c) => n + c.value, 0),
    focus = s.bag.find((c) => c.uid === ui.focus) || (sel.length === 1 ? sel[0] : null),
    chip = (key, val, label) => `<button class="fchip ${ui[key] === val ? "on" : ""}" aria-pressed="${ui[key] === val}" data-action="bag-${key}:${val}">${label}</button>`,
    pct = Math.min(100, (s.bag.length / cap) * 100),
    regionsHere = [...new Set(s.bag.map((c) => regionOf(fish[c.id].area)))];
  const detail = focus
    ? (() => {
        const f = fish[focus.id], g = gradeOf(focus.id, focus.weight).id, uid = encodeURIComponent(focus.uid);
        return `<aside class="bag-detail"><div class="bd-art">${fishThumb(focus.id)}</div><span class="grade grade-${g}">${g}</span><h3>${f.name}</h3><p class="sci"><i>${f.scientific}</i></p><div class="bd-stats"><span>${pix("search")} ${focus.weight} kg</span><span>📏 ${focus.length} cm</span><span>${"◆".repeat(f.rarity)}</span></div><p class="muted">${areas[f.area][0]}${focus.tag ? " · " + focus.tag : ""}</p>${costChips({ coins: focus.value })}${focus.protected ? '<p class="prot-note">Este peixe está protegido. Desproteja para vender ou soltar.</p>' : ""}<div class="bd-actions"><button class="primary" data-action="item-sell:${uid}" ${focus.protected ? 'disabled title="Desproteja este peixe para vender"' : ""}>${pix("coin")} Vender</button><button data-action="item-study:${uid}">${pix("researchbook")} Estudar</button><button data-action="trophy:${uid}" ${s.activities.trophies.length >= trophySlots(s) ? "disabled" : ""}>${pix("trophy")} Troféu</button><button data-action="item-protect:${uid}">${pix("chest")} ${focus.protected ? "Desproteger" : "Proteger"}</button><button data-action="item-release:${uid}" ${focus.protected ? 'disabled title="Desproteja este peixe para soltar"' : ""}>${pix("net")} Soltar</button></div></aside>`;
      })()
    : `<aside class="bag-detail empty">${pix("bagpix", "huge")}<p>👆</p></aside>`;
  return `<section class="panel bag-panel">${sceneBanner("bag", `<span title="Valor vendível no filtro">${pix("coin")} ${total.toLocaleString("pt-BR")}</span>`)}<div class="bag-top v2"><div class="bag-cap" title="Espaço na mochila">${pix("bagpix")}<div class="pbar ${pct > 90 ? "red" : ""}"><i style="width:${pct}%"></i><span>${s.bag.length}/${cap}</span></div></div><span class="chip" title="Madeira">🪵 ${s.materials.madeira}</span><span class="chip" title="Metal">⛓ ${s.materials.metal}</span><span class="chip" title="Fibra">🧵 ${s.materials.fibra}</span></div>
<div class="bag-filters"><input id="bag-q" data-bag="q" type="search" aria-label="Buscar peixe" placeholder="🔍" value="${ui.q.replace(/"/g, "&quot;")}"><select data-bag="sort" aria-label="Ordenar mochila"><option value="recent" ${ui.sort === "recent" ? "selected" : ""}>🕒 Recentes</option><option value="value" ${ui.sort === "value" ? "selected" : ""}>🪙 Valor</option><option value="weight" ${ui.sort === "weight" ? "selected" : ""}>⚖ Peso</option><option value="grade" ${ui.sort === "grade" ? "selected" : ""}>★ Nota</option><option value="rarity" ${ui.sort === "rarity" ? "selected" : ""}>◆ Raridade</option><option value="name" ${ui.sort === "name" ? "selected" : ""}>A–Z</option></select><select data-bag="region" aria-label="Filtrar região"><option value="">🌎</option>${regionsHere.map((r) => `<option value="${r}" ${String(ui.region) === String(r) ? "selected" : ""}>${regions[r].name}</option>`).join("")}</select></div>
<div class="bag-chips"><button class="fchip" data-action="bag-reset" title="Limpar filtros">⟲</button>${chip("grade", "", "★")}${["S", "A", "B", "C", "D"].map((g) => chip("grade", g, `<span class="grade grade-${g}">${g}</span>`)).join("")}<span class="sep"></span>${chip("prot", "", "∗")}${chip("prot", "yes", "🔒")}${chip("prot", "no", "🔓")}</div>
<div class="bag-bulk ${sel.length ? "on" : ""}"><span class="chip big">☑ ${sel.length}</span>${hiddenSelected ? `<span class="chip" title="Selecionados fora do filtro">👁 ${hiddenSelected}</span>` : ""}${sel.length ? `${sel.some((c) => c.protected) ? `<span class="chip" title="Protegidos não são vendidos nem soltos">🔒 ${sel.filter((c) => c.protected).length}</span>` : ""}<button class="primary" data-action="bulk:sell" ${selValue ? "" : "disabled"}>${pix("coin")} ${selValue.toLocaleString("pt-BR")}</button><button title="Soltar" data-action="bulk:release" ${sel.some(c => !c.protected) ? "" : "disabled"}>${pix("net")}</button><button title="Proteger" data-action="bulk:protect">🔒</button><button title="Desproteger" data-action="bulk:unprotect">🔓</button><button title="Limpar seleção" data-action="bulk:none">✕</button>` : `<button title="Selecionar todos do filtro" data-action="bulk:all" ${list.length ? "" : "disabled"}>☑ ${list.length}</button>`}</div></section>
<div class="bag-grid2 bag-cards">${
    list
      .map(({ c, g }) => {
        const f = fish[c.id], sh = sheetOf(c), nota = sh ? sh.idt.grade : 0, t = C.notaTier(nota), open = ui.focus === c.uid, u = encodeURIComponent(c.uid), r = f.rarity;
        const gsum = sh ? sh.idt.genes.reduce((x, y) => x + y, 0) : 0;
        const cell = `<button class="bag-cell rr${r} ${t.id} ${ui.selected.has(c.uid) ? "sel" : ""} ${c.protected ? "locked" : ""} ${open ? "open" : ""} g-${g}" style="--rc:${t.color};--nc:${t.color}" aria-pressed="${ui.selected.has(c.uid)}" aria-expanded="${open}" aria-label="${f.name} · ${RAR[r]} · nota ${nota.toFixed(2)} ${t.name}${c.protected ? " · protegido" : ""}" data-action="bag-pick:${u}"><span class="rar-tag">${t.name}${c.golden ? " · ✦" : ""}</span>${c.protected ? '<span class="lock">🔒</span>' : ""}${fishThumb(c.id, "evo evo-" + (sh ? sh.ph || 0 : 0))}<b>${f.name}</b><span class="mini-chips"><i class="ph">${C.PHASES[sh ? sh.ph || 0 : 0].name}</i><i class="nt">${nota.toFixed(2)}</i><i style="color:${RCOL[r]}">${RAR[r]}</i><i>G ${gsum}</i><i class="gr grade-${g}">${g}</i></span><small>${c.weight} kg · ${pix("coin")}${c.value}</small></button>`;
        if (!open || !sh) return cell;
        const up = C.NOTA_TIERS.find((x) => x.min > nota), mx = Math.max(1, ...sh.stats);
        const el = C.ELEMENTS[C.fishElement(c.id)], megaPw = A.sheet({ ...asComp(c), ph: C.PHASES.length - 1, lv: C.LEVEL_MAX }).power;
        const shc = sh.idt.special ? " shiny" : "";
        const evo = (p) => `<span class="fh-art">${fishThumb(c.id, "evo evo-" + p + shc)}</span>`;
        const ladder = C.NOTA_TIERS.map((x) => `<i class="${x.id}${nota >= x.min ? " on" : ""}"></i>`).join("");
        const evos = C.PHASES.map((p, i) => `<div>${evo(i)}<b>${p.name}${i === (sh.ph || 0) ? " · agora" : ""}</b><small class="fh-n" style="color:${C.notaTier(A.sheet({ ...asComp(c), ph: i }).idt.grade).color}">N ${A.sheet({ ...asComp(c), ph: i }).idt.grade.toFixed(2)}</small><small>nv ${p.level} · ⚔ ${A.sheet({ ...asComp(c), ph: i, lv: Math.max(1, p.level) }).power.toLocaleString("pt-BR")}</small></div>`).join("");
        const bars = C.STATS.map((n, k) => `<div class="pc-bar"><span>${n.toUpperCase()}<small>gene ${sh.idt.genes[k]}/31</small></span><i><em style="width:${(sh.stats[k] / mx) * 100}%"></em></i><b>${sh.stats[k]}</b></div>`).join("");
        const next = up ? `↑ faltam <b>${(up.min - nota).toFixed(3).replace(".", ",")}</b> para <b>${up.name}</b>` : "Topo da escada";
        const exp = `<div class="pc-overlay fh-overlay"><section class="pc-modal fh-modal" role="dialog" aria-label="Ficha do peixe" style="--nc:${t.color};--elc:${el.color}">
          <div class="pc-head"><h2>${f.name.toUpperCase()}</h2><button class="pc-x" data-action="bag-close" aria-label="Fechar">✕</button></div>
          <div class="pc-grid"><div class="fh-info">
            <h3>${f.name}${sh.idt.special ? ' <i class="aq-spark">✦ Brilhante</i>' : ""}</h3>
            <div class="fh-chips"><span class="chip lv">Nv 1</span><span class="chip">${C.PHASES[sh.ph || 0].name}</span><span class="chip el" style="background:${el.color}">${el.name.toUpperCase()}</span><span class="chip">${RAR[r]} ${"◆".repeat(r)}</span>${c.protected ? '<span class="chip">🔒 protegido</span>' : ""}</div>
            <div class="fh-badges"><span class="pur"><small>PUREZA</small><b>${C.PURITY[sh.idt.purity].name}</b></span><span class="qual"><small>QUALIDADE</small><b>${(sh.idt.quality * 100).toFixed(0)}%</b></span><span class="gen"><small>GENES SOMADOS</small><b>${gsum}<em>/186</em></b></span></div>
            <div class="fh-boxes"><span><small>⚔ PODER NV 1</small><b>${sh.power.toLocaleString("pt-BR")}</b></span><span><small>✚ VIDA DE COMBATE</small><b>${sh.stats[0].toLocaleString("pt-BR")}</b></span><span><small>⚔ PODER MÁXIMO</small><b>${megaPw.toLocaleString("pt-BR")}</b><em>Mega nv ${C.LEVEL_MAX}</em></span></div>
            <div class="pc-btns fh-btns"><button class="pc-calc" data-action="aq-calcbag:${u}">Σ Calcular peixe</button><button class="pc-evo" data-action="aq-adopt:${u}" ${c.protected ? "disabled" : ""}>＋ Recrutar para a equipe</button>${sh.idt.grade >= C.MARKET_RULE.grade ? `<button class="mkt-btn" data-action="mkt-sell:${u}" ${c.protected ? "disabled" : ""}>♦ Anunciar</button>` : ""}<button class="mkt-btn2" data-action="mkt-like:${c.id}">🔍 Similares ♦</button><button data-action="item-sell:${u}" ${c.protected ? "disabled" : ""}>${pix("coin")} Vender · ${c.value}</button><button data-action="item-study:${u}">${pix("researchbook")} Estudar</button><button data-action="trophy:${u}" ${s.activities.trophies.length >= trophySlots(s) ? "disabled" : ""}>${pix("trophy")} Troféu</button><button data-action="item-protect:${u}">${c.protected ? "🔓 Desproteger" : "🔒 Proteger"}</button><button data-action="item-release:${u}" ${c.protected ? "disabled" : ""}>${pix("net")} Soltar</button></div>
          </div><div class="pc-hero fh-hero">
            <div class="pc-stage"><span class="pc-spot"></span><span class="pc-ped"></span><span class="pc-fish">${fishThumb(c.id, "evo evo-" + (sh.ph || 0) + shc)}</span></div>
            <b class="pc-nota">${nota.toFixed(3).replace(".", ",")}<small> / 10,0</small></b><span class="pc-tier">${t.name.toUpperCase()}</span>
            <div class="nota-ladder">${ladder}<b style="left:${nota * 10}%"></b></div>
            <small class="pc-next">${next}</small>
            <small class="muted">${f.scientific} · ${c.weight} kg · ${c.length} cm · ${areas[f.area][0]}</small>
          </div></div>
          <div class="pc-box"><h4>✦ NOTA E PODER EM CADA FASE</h4><div class="fh-evos">${evos}</div></div>
          <div class="pc-box"><h4>★ ATRIBUTOS (NV 1)</h4><div class="fh-stats">${bars}</div><p class="muted small">O gene de cada atributo é sorteado na captura (1–31). A nota compara só com a mesma espécie.</p></div>
        </section></div>`;
        return cell + exp;
      })
      .join("") || '<p class="muted empty-bag">Nenhum peixe com esses filtros.</p>'
  }</div>`;
}
