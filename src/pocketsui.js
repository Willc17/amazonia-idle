import { num } from "./num.js?v=2.0.0-13251ee6";
import { gi, itemPic, scalePic } from "./gameicons.js?v=2.0.0-13251ee6";
import { sceneBanner } from "./scenes.js?v=2.0.0-13251ee6";
import { ITEM_IC } from "./aquaui.js?v=2.0.0-13251ee6";
// Mochila com bolsos: visão geral de tudo o que o jogador carrega (peixes, consumíveis, raros, escamas, chocadeira, banco).
import * as A from "./aquarium.js?v=2.0.0-13251ee6";
import * as C from "./companions.js?v=2.0.0-13251ee6";
import { areas } from "./data.js?v=2.0.0-13251ee6";

export const pockets = { open: "" };
const fmt = (n) => num(Math.round(n || 0));
const sum = (o, keys) => keys.reduce((t, k) => t + (o[k] || 0), 0);
const CONSUMABLES = ["anzol-ferro", "anzol-aco", "anzol-titanio", "anzol-abissal", "isca-porte", "isca-genetica", "isca-pura", "isca-crescimento", "isca-reluzente", "pocao", "pocao-forte", "reanimar"];
const RARES = ["perola", "fragmento", "ficha", "ovo"];

const POCKET_PIC = { equip: "anzol-aco", rare: "perola", egg: "ovo", essence: "fragmento" };
const POCKET_IC = { essence: "fragment", fish: "fish", equip: "hook", rare: "fragment", scales: "scale", egg: "egg", collection: "chest", materials: "wood", bank: "bank", look: "hat" };
export function pocketsScreen(s, { online }) {
  const a = s.aqua || A.freshAqua(), prot = s.bag.filter((c) => c.protected).length;
  const cards = [
    ["fish", "Peixes", "Tudo o que você pescou e guardou.", `${s.bag.length} peixes`, "bag"],
    ["equip", "Equipamento", "Anzóis, iscas, poções e reanimações.", `${fmt(sum(a.items, CONSUMABLES))} itens`, ""],
    ["rare", "Itens raros", "Pérolas, Fragmentos, Fichas de Chefe e Ovos.", `${fmt(sum(a.items, RARES))} itens`, ""],
    ["essence", "Essências", "Item raro de cada mapa (cai em 0,25% das brigas lá). Usado nos marcos de 10 em 10 níveis do equipamento.", `${fmt(Object.values(s.essences || {}).reduce((x, y) => x + y, 0))} essências`, ""],
    ["scales", "Escamas", "Evoluem e refinam — cada peixe usa a do elemento dele.", `${fmt(a.scales.reduce((x, y) => x + y, 0))} escamas`, ""],
    ["egg", "Chocadeira", "Choque ovos e ganhe um peixe surpresa (2 h de jogo aberto).", a.egg ? `${Math.floor((100 * a.egg.prog) / a.egg.need)}% chocando` : "0/1 chocando", ""],
    ["collection", "Coleção", "Peixes protegidos: não são vendidos nem soltos.", `${prot} peixes`, "bag"],
    ["materials", "Materiais", "Madeira, metal e fibra para a oficina e os viveiros.", `${fmt(s.materials.madeira + s.materials.metal + s.materials.fibra)}`, ""],
    ["bank", "Banco", "Mande ouro para outro pescador pelo nome (taxa de 2%).", `${fmt(s.coins)} ouro`, ""],
    ["look", "Visuais", "Chapéus, óculos, roupas, auras e mascotes.", "Provador", "look"],
  ];
  const open = pockets.open;
  const list = (keys) => `<div class="aq-grid">${keys.map((k) => `<div class="aq-card shop"><span class="aq-shop-ic">${itemPic(k, 56, ITEM_IC[k])}</span><b>${A.ITEM_NAMES[k] || k}</b><small>${fmt(a.items[k])}</small></div>`).join("")}</div>`;
  const detail =
    open === "equip" ? list(CONSUMABLES) + `<p><button data-action="aqua">Comprar na loja do Aquário</button></p>`
    : open === "rare" ? list(RARES)
    : open === "essence" ? (Object.entries(s.essences || {}).filter(([, v]) => v > 0).length ? `<div class="aq-grid">${Object.entries(s.essences).filter(([, v]) => v > 0).map(([k, v]) => `<div class="aq-card shop"><span class="aq-shop-ic">${gi("fragment", 36, "#b9a6ff")}</span><b>Essência de ${areas[k][0]}</b><small>${fmt(v)}</small></div>`).join("")}</div>` : '<p class="muted">Nenhuma essência ainda. Pesque num mapa para ter chance de achar a dele.</p>')
    : open === "scales" ? `<div class="aq-grid">${C.ELEMENTS.map((e, i) => `<div class="aq-card shop" style="--elc:${e.color}"><span class="aq-shop-ic">${scalePic(i, 56)}</span><b style="color:${e.color}">${e.name}</b><small>${fmt(a.scales[i])}</small></div>`).join("")}</div>`
    : open === "egg" ? `<p>${a.egg ? `Ovo chocando: ${Math.floor((100 * a.egg.prog) / a.egg.need)}% (avança só com o jogo aberto e logado).` : "Chocadeira vazia."} Ovos: ${a.items.ovo}.</p><p><button data-action="aq-incubate" ${!online || a.egg || !a.items.ovo ? "disabled" : ""}>Colocar ovo</button> <button data-action="aq-hatch" ${!online || !a.egg || a.egg.prog < a.egg.need ? "disabled" : ""}>Chocar</button></p>`
    : open === "materials" ? `<div class="aq-grid">${[["Madeira", "wood", s.materials.madeira], ["Metal", "metal", s.materials.metal], ["Fibra", "fiber", s.materials.fibra]].map(([n, ic, v]) => `<div class="aq-card shop"><span class="aq-shop-ic">${gi(ic, 48)}</span><b>${n}</b><small>${fmt(v)}</small></div>`).join("")}</div>`
    : open === "bank" ? (online ? `<p>Para: <input id="bank-to" maxlength="20" placeholder="nome do pescador"> Valor: <input id="bank-amount" type="number" min="100" value="1000" class="qty"> <button data-action="bank-send">Enviar</button></p><p class="muted"><small>Contas com 3+ dias. Taxa de 2% sai de circulação. Transferências entre contas do mesmo aparelho/rede são revisadas.</small></p>` : "<p>Entre na conta para usar o banco.</p>")
    : "";
  return `${sceneBanner("pockets")}<section class="pockets"><div class="aq-grid pocket-grid">${cards.map(([id, n, d, badge, go]) => `<button class="aq-card pocket${open === id ? " sel" : ""}" title="${d}" data-action="${go || "pocket:" + id}"><span class="pocket-ic">${POCKET_PIC[id] ? itemPic(POCKET_PIC[id], 68) : gi(POCKET_IC[id], 60)}</span><b>${n}</b><em>${badge}</em></button>`).join("")}</div>${detail ? `<div class="pocket-detail">${detail}</div>` : ""}</section>`;
}
