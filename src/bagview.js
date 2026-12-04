// Mochila 1.6: filtros, ordenação, seleção em lote e painel de detalhe.
import { fish, areas, regions, regionOf } from "./data.js";
import { gradeOf } from "./quality.js";
import { fishThumb } from "./art.js";
import { pix, costChips } from "./icons.js";
import { trophySlots } from "./trophies.js";

const ORDER = { S: 4, A: 3, B: 2, C: 1, D: 0 };
export const bagUi = { q: "", grade: "", prot: "", region: "", sort: "recent", selected: new Set(), focus: "" };

export function filteredBag(s, ui = bagUi) {
  const q = ui.q.trim().toLowerCase();
  let list = s.bag.map((c, i) => ({ c, i, g: gradeOf(c.id, c.weight).id }));
  if (q) list = list.filter(({ c }) => fish[c.id].name.toLowerCase().includes(q) || fish[c.id].scientific.toLowerCase().includes(q));
  if (ui.grade) list = list.filter(({ g }) => g === ui.grade);
  if (ui.prot === "yes") list = list.filter(({ c }) => c.protected);
  if (ui.prot === "no") list = list.filter(({ c }) => !c.protected);
  if (ui.region !== "") list = list.filter(({ c }) => regionOf(fish[c.id].area) === +ui.region);
  const by = {
    recent: (a, b) => b.i - a.i,
    value: (a, b) => b.c.value - a.c.value,
    weight: (a, b) => b.c.weight - a.c.weight,
    grade: (a, b) => ORDER[b.g] - ORDER[a.g] || b.c.value - a.c.value,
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
    selValue = sel.filter((c) => !c.protected).reduce((n, c) => n + c.value, 0),
    focus = s.bag.find((c) => c.uid === ui.focus) || (sel.length === 1 ? sel[0] : null),
    chip = (key, val, label) => `<button class="fchip ${ui[key] === val ? "on" : ""}" data-action="bag-${key}:${val}">${label}</button>`,
    pct = Math.min(100, (s.bag.length / cap) * 100),
    regionsHere = [...new Set(s.bag.map((c) => regionOf(fish[c.id].area)))];
  const detail = focus
    ? (() => {
        const f = fish[focus.id], g = gradeOf(focus.id, focus.weight).id, uid = encodeURIComponent(focus.uid);
        return `<aside class="bag-detail"><div class="bd-art">${fishThumb(focus.id)}</div><span class="grade grade-${g}">${g}</span><h3>${f.name}</h3><p class="sci"><i>${f.scientific}</i></p><div class="bd-stats"><span>${pix("search")} ${focus.weight} kg</span><span>📏 ${focus.length} cm</span><span>${"◆".repeat(f.rarity)}</span></div><p class="muted">${areas[f.area][0]}${focus.tag ? " · " + focus.tag : ""}</p>${costChips({ coins: focus.value })}<div class="bd-actions"><button class="primary" data-action="item-sell:${uid}">${pix("coin")} Vender</button><button data-action="item-study:${uid}">${pix("researchbook")} Estudar</button><button data-action="trophy:${uid}" ${s.activities.trophies.length >= trophySlots(s) ? "disabled" : ""}>${pix("trophy")} Troféu</button><button data-action="item-protect:${uid}">${pix("chest")} ${focus.protected ? "Desproteger" : "Proteger"}</button><button data-action="item-release:${uid}">${pix("net")} Soltar</button></div></aside>`;
      })()
    : `<aside class="bag-detail empty">${pix("bagpix", "huge")}<p>Clique num peixe para ver detalhes. Clique em vários para agir em lote.</p></aside>`;
  return `<section class="panel bag-panel"><div class="bag-top"><div class="cap"><b>${s.bag.length}/${cap}</b><div class="q-bar"><i style="width:${pct}%;${pct > 90 ? "background:#e85d4a" : ""}"></i></div><small>${s.materials.madeira} madeira · ${s.materials.metal} metal · ${s.materials.fibra} fibra</small></div><div class="bag-total">${costChips({ coins: total })}<small>valor vendível no filtro</small></div></div>
<div class="bag-filters"><input id="bag-q" data-bag="q" type="search" placeholder="Buscar peixe…" value="${ui.q.replace(/"/g, "&quot;")}"><select data-bag="sort"><option value="recent" ${ui.sort === "recent" ? "selected" : ""}>Mais recentes</option><option value="value" ${ui.sort === "value" ? "selected" : ""}>Maior valor</option><option value="weight" ${ui.sort === "weight" ? "selected" : ""}>Mais pesados</option><option value="grade" ${ui.sort === "grade" ? "selected" : ""}>Melhor nota</option><option value="name" ${ui.sort === "name" ? "selected" : ""}>Nome A–Z</option></select><select data-bag="region"><option value="">Todas as regiões</option>${regionsHere.map((r) => `<option value="${r}" ${String(ui.region) === String(r) ? "selected" : ""}>${regions[r].name}</option>`).join("")}</select></div>
<div class="bag-chips">${chip("grade", "", "Todas")}${["S", "A", "B", "C", "D"].map((g) => chip("grade", g, `<span class="grade grade-${g}">${g}</span>`)).join("")}<span class="sep"></span>${chip("prot", "", "Todos")}${chip("prot", "yes", "🔒 Protegidos")}${chip("prot", "no", "Livres")}</div>
<div class="bag-bulk ${sel.length ? "on" : ""}"><b>${sel.length} selecionado${sel.length === 1 ? "" : "s"}</b>${sel.length ? `<button class="primary" data-action="bulk:sell">${pix("coin")} Vender (${selValue})</button><button data-action="bulk:release">${pix("net")} Soltar</button><button data-action="bulk:protect">${pix("chest")} Proteger</button><button data-action="bulk:none">Limpar</button>` : `<button data-action="bulk:all" ${list.length ? "" : "disabled"}>Selecionar todos do filtro (${list.length})</button>`}</div></section>
<div class="bag-layout"><div class="bag-grid2">${
    list
      .map(({ c, g }) => `<button class="bag-cell ${ui.selected.has(c.uid) ? "sel" : ""} ${c.protected ? "locked" : ""} g-${g}" data-action="bag-pick:${encodeURIComponent(c.uid)}" title="${fish[c.id].name} · ${c.weight} kg · ${c.value} ouro"><span class="grade grade-${g}">${g}</span>${c.protected ? '<span class="lock">🔒</span>' : ""}${fishThumb(c.id)}<b>${fish[c.id].name}</b><small>${c.weight} kg · ${pix("coin")}${c.value}</small></button>`)
      .join("") || '<p class="muted empty-bag">Nenhum peixe com esses filtros.</p>'
  }</div>${detail}</div>`;
}
