// Mochila 1.6: filtros, ordenação, seleção em lote e painel de detalhe.
import { fish, areas, regions, regionOf } from "./data.js";
import { gradeOf } from "./quality.js";
import { fishThumb } from "./art.js";
import { pix, costChips } from "./icons.js";
import { trophySlots } from "./trophies.js";
import { fishEn } from "./fish-en.js";
import * as A from "./aquarium.js";
import * as C from "./companions.js";

const RAR = ["", "Comum", "Incomum", "Rara", "Épica", "Lendária"], RCOL = ["", "#a7b0b3", "#3fbf6a", "#3a8ee8", "#b06cff", "#ffb020"];
// Ficha de equipe que o peixe teria se fosse recrutado (mesma identidade do recrutamento).
const asComp = (c) => ({ uid: c.uid, id: c.id, w: c.weight, b: "", lv: 1, xp: 0, ph: 0, rf: [0, 0, 0, 0, 0, 0], hp: 1 });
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
    : `<aside class="bag-detail empty">${pix("bagpix", "huge")}<p>Clique num peixe para ver detalhes. Clique em vários para agir em lote.</p></aside>`;
  return `<section class="panel bag-panel"><div class="bag-top"><div class="cap"><b>${s.bag.length}/${cap}</b><div class="q-bar"><i style="width:${pct}%;${pct > 90 ? "background:#e85d4a" : ""}"></i></div><small>${s.materials.madeira} madeira · ${s.materials.metal} metal · ${s.materials.fibra} fibra</small></div><div class="bag-total">${total ? costChips({ coins: total }) : '<b>0</b>'}<small>valor vendível no filtro</small></div></div>
<div class="bag-filters"><input id="bag-q" data-bag="q" type="search" aria-label="Buscar peixe" placeholder="Buscar peixe…" value="${ui.q.replace(/"/g, "&quot;")}"><select data-bag="sort" aria-label="Ordenar mochila"><option value="recent" ${ui.sort === "recent" ? "selected" : ""}>Mais recentes</option><option value="value" ${ui.sort === "value" ? "selected" : ""}>Maior valor</option><option value="weight" ${ui.sort === "weight" ? "selected" : ""}>Mais pesados</option><option value="grade" ${ui.sort === "grade" ? "selected" : ""}>Melhor nota</option><option value="rarity" ${ui.sort === "rarity" ? "selected" : ""}>Mais raros</option><option value="name" ${ui.sort === "name" ? "selected" : ""}>Nome A–Z</option></select><select data-bag="region" aria-label="Filtrar região"><option value="">Todas as regiões</option>${regionsHere.map((r) => `<option value="${r}" ${String(ui.region) === String(r) ? "selected" : ""}>${regions[r].name}</option>`).join("")}</select></div>
<div class="bag-chips"><button class="fchip" data-action="bag-reset">Limpar filtros</button>${chip("grade", "", "Todas")}${["S", "A", "B", "C", "D"].map((g) => chip("grade", g, `<span class="grade grade-${g}">${g}</span>`)).join("")}<span class="sep"></span>${chip("prot", "", "Todos")}${chip("prot", "yes", "🔒 Protegidos")}${chip("prot", "no", "Livres")}</div>
<div class="bag-bulk ${sel.length ? "on" : ""}"><b>${sel.length} selecionado${sel.length === 1 ? "" : "s"}</b>${hiddenSelected ? `<small class="prot-note">${hiddenSelected} selecionados fora do filtro</small>` : ""}${sel.length ? `${sel.some((c) => c.protected) ? `<small class="prot-note">🔒 ${sel.filter((c) => c.protected).length} protegido(s) não serão vendidos nem soltos</small>` : ""}<button class="primary" data-action="bulk:sell" ${selValue ? "" : "disabled"}>${pix("coin")} ${selValue ? `Vender (${selValue})` : "Nenhum peixe vendível"}</button><button data-action="bulk:release" ${sel.some(c => !c.protected) ? "" : "disabled"}>${pix("net")} Soltar</button><button data-action="bulk:protect">${pix("chest")} Proteger seleção</button><button data-action="bulk:unprotect">Desproteger seleção</button>${focus ? '<button data-action="jump:.bag-detail">Ver detalhes</button>' : ""}<button data-action="bulk:none">Limpar</button>` : `<button data-action="bulk:all" ${list.length ? "" : "disabled"}>Selecionar todos do filtro (${list.length})</button>`}</div></section>
<div class="bag-grid2 bag-cards">${
    list
      .map(({ c, g }) => {
        const f = fish[c.id], sh = sheetOf(c), nota = sh ? sh.idt.grade : 0, t = C.notaTier(nota), open = ui.focus === c.uid, u = encodeURIComponent(c.uid), r = f.rarity;
        const gsum = sh ? sh.idt.genes.reduce((x, y) => x + y, 0) : 0;
        const cell = `<button class="bag-cell ${t.id} ${ui.selected.has(c.uid) ? "sel" : ""} ${c.protected ? "locked" : ""} ${open ? "open" : ""} g-${g}" style="--rc:${t.color};--nc:${t.color}" aria-pressed="${ui.selected.has(c.uid)}" aria-expanded="${open}" aria-label="${f.name} · ${RAR[r]} · nota ${nota.toFixed(2)} ${t.name}${c.protected ? " · protegido" : ""}" data-action="bag-pick:${u}"><span class="rar-tag">${t.name}${c.golden ? " · ✦" : ""}</span>${c.protected ? '<span class="lock">🔒</span>' : ""}${fishThumb(c.id)}<b>${f.name}</b><span class="mini-chips"><i class="nt">${nota.toFixed(2)}</i><i style="color:${RCOL[r]}">${RAR[r]}</i><i>G ${gsum}</i><i class="gr grade-${g}">${g}</i></span><small>${c.weight} kg · ${pix("coin")}${c.value}</small></button>`;
        if (!open || !sh) return cell;
        const up = C.NOTA_TIERS.find((x) => x.min > nota), mx = Math.max(1, ...sh.stats);
        const exp = `<div class="bag-expand" style="--rc:${t.color};--nc:${t.color}"><div class="be-hero">${fishThumb(c.id)}<b class="be-nota">${nota.toFixed(3)}<small>/10</small></b><span class="be-tier">${t.name.toUpperCase()}</span><div class="nota-ladder">${C.NOTA_TIERS.map((x) => `<i class="${x.id}${nota >= x.min ? " on" : ""}${x.min >= 8 ? " locked" : ""}"></i>`).join("")}<b style="left:${nota * 10}%"></b></div><small class="muted">${up ? `faltam ${(up.min - nota).toFixed(2)} p/ ${up.name}` : "Topo"}</small></div>
          <div class="be-info"><h3>${f.name} <span class="rar-pill">${t.name}</span>${sh.idt.special ? ' <span class="rar-pill sp">✦ Especial</span>' : ""}</h3><p class="sci"><i>${f.scientific}</i> · espécie ${RAR[r].toLowerCase()} · ${areas[f.area][0]}${c.tag ? " · " + c.tag : ""}</p>
          <div class="be-badges"><span><small>PUREZA</small><b>${C.PURITY[sh.idt.purity].name}</b></span><span><small>QUALIDADE</small><b>${(sh.idt.quality * 100).toFixed(0)}%</b></span><span><small>GENES</small><b>${gsum}/186</b></span><span><small>PODER NV 1</small><b>${sh.power.toLocaleString("pt-BR")}</b></span><span><small>PESO</small><b>${c.weight} kg · ${c.length} cm</b></span><span><small>CLASSE</small><b>${g}</b></span></div>
          <div class="be-stats">${C.STATS.map((n, k) => `<div><span>${n}</span><i><em style="width:${(sh.stats[k] / mx) * 100}%"></em></i><b>G ${sh.idt.genes[k]}</b></div>`).join("")}</div>
          ${costChips({ coins: c.value })}<div class="bd-actions"><button class="primary" data-action="aq-adopt:${u}" ${c.protected ? "disabled" : ""}>Recrutar p/ equipe</button><button data-action="item-sell:${u}" ${c.protected ? "disabled" : ""}>${pix("coin")} Vender</button><button data-action="item-study:${u}">${pix("researchbook")} Estudar</button><button data-action="trophy:${u}" ${s.activities.trophies.length >= trophySlots(s) ? "disabled" : ""}>${pix("trophy")} Troféu</button><button data-action="item-protect:${u}">${pix("chest")} ${c.protected ? "Desproteger" : "Proteger"}</button><button data-action="item-release:${u}" ${c.protected ? "disabled" : ""}>${pix("net")} Soltar</button><button data-action="bag-close">Fechar</button></div></div></div>`;
        return cell + exp;
      })
      .join("") || '<p class="muted empty-bag">Nenhum peixe com esses filtros.</p>'
  }</div>`;
}
