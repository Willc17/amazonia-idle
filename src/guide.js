// Guia público da equipe (guia.html): tudo em figuras e com os números vindos das regras do jogo.
import { fish } from "./data.js?v=2.0.0-14b7aeb7";
import * as C from "./companions.js?v=2.0.0-14b7aeb7";
import { TEAM_SIZE, EVOLVE_COST, refineCost } from "./aquarium.js?v=2.0.0-14b7aeb7";
import { fishThumb } from "./art.js?v=2.0.0-14b7aeb7";
import { itemPic, scalePic } from "./gameicons.js?v=2.0.0-14b7aeb7";
import { translateTree, lang } from "./i18n.js?v=2.0.0-14b7aeb7";

const $ = (id) => document.getElementById(id);
const nf = (n) => Math.round(n).toLocaleString(en() ? "en-US" : "pt-BR");
const spot = (i) => i >= 6 && i < 50 ? "assets/art/spots/spot-" + i + ".jpg" : i >= 50 ? "assets/art/ficha/abissal.webp" : "assets/art/" + ["fishing-ground", "lake-ground", "stream-ground", "flood-ground", "channel-ground", "expedition-ground"][i] + ".webp";
let saved = null;
try { saved = localStorage.getItem("amazonia-idle-lang"); } catch {}
const en = () => lang === "en" && saved === "en"; // sem escolha salva, português (igual à wiki)
const put = (id, html) => { $(id).innerHTML = html; if (en()) translateTree($(id)); };

const TABS = [["inicio", "🎣", "Começo"], ["elementos", "🌊", "Elementos"], ["evolucao", "⭐", "Evolução"], ["cacar", "🗺️", "Onde caçar"], ["nota", "🏅", "Nota"]];
$("tabs").innerHTML = TABS.map(([id, ic, n]) => `<button type="button" data-t="${id}"><b>${ic}</b><span>${n}</span></button>`).join("");
function show(id) {
  if (!TABS.some((x) => x[0] === id)) id = "inicio";
  document.querySelectorAll("section").forEach((s) => s.classList.toggle("on", s.id === id));
  document.querySelectorAll("#tabs button").forEach((b) => { b.classList.toggle("on", b.dataset.t === id); b.setAttribute("aria-pressed", b.dataset.t === id); });
}
$("tabs").onclick = (e) => { const t = e.target.closest("button")?.dataset.t; if (t) location.hash = t; };
addEventListener("hashchange", () => show(location.hash.slice(1)));

// Começo: o caminho inteiro em seis figuras.
const STEPS = [
  ["cena/fisgada", "Pesque", ["🎣 peixe na mochila"]], ["aquario/casa", "Recrute", [`🐟 time de ${TEAM_SIZE}`, "🌊 elementos diferentes"]], ["aquario/expedicao", "Expedição", ["⭐ XP", "🪙 ouro", "💧 escamas"]],
  ["aquario/evoluir", "Evolua", ["💧 escamas", "🔮 pérolas"]], ["aquario/trono", "Chefes", ["🎟 1 ficha", "🎁 itens raros"]], ["aquario/arena", "Arena", ["⚔️ outros jogadores", "🏆 ranking"]],
];
put("inicio", `<div class="steps">${STEPS.map(([art, n, chips], i) => `<article class="step"><div class="pic" style="background-image:url(assets/art/${art}.webp)"><span class="n">${i + 1}</span></div><h3>${n}</h3><p class="chips">${chips.map((c) => `<span>${c}</span>`).join("")}</p></article>`).join("")}</div>`);

// Elementos: cada um vence o seguinte (o último vence o primeiro).
const PUR = ["#a7b0b3", "#3fbf6a", "#3a8ee8", "#b06cff", "#ffb020"], pct = (x) => (x * 100 >= 1 ? (x * 100).toFixed(1) : String(+(x * 100).toPrecision(2))).replace(".", en() ? "." : ",") + "%";
put("elementos", `<h2>Quem vence quem</h2><ol class="wheel">${C.ELEMENTS.map((e) => `<li style="--c:${e.color};--p:url(/assets/art/ficha/${e.id}.webp)"><b>${e.icon}</b><span>${e.name}</span></li>`).join("")}</ol>
<p class="legend"><span class="good">▶ +${Math.round((C.ADV - 1) * 100)}%</span><span class="bad">◀ −${Math.round((1 - C.DISADV) * 100)}%</span></p>
<h2>Pureza</h2><div class="rows">${C.PURITY.map((p, i) => `<div class="rw" style="--c:${PUR[i]}"><b>${p.name}</b><i><em style="width:${[100, 70, 45, 22, 6][i]}%"></em></i><span>${pct(C.PURITY_V2[i])}${p.bonus ? " · +" + Math.round(p.bonus * 100) + "%" : ""}</span></div>`).join("")}</div>
<div class="big3"><div><i>✨</i><b>1 / ${nf(C.SPECIAL_ODDS_V2)}</b><span>Especial</span></div><div><i>⚡</i><b>×${C.SHINY_MULT}</b><span>força do Especial</span></div></div>`);

// Evolução: o mesmo peixe crescendo, com o preço em ícones.
const hero = fish.find((f) => f.name === "Tucunaré") || fish.find((f) => C.fishElement(f.id) === 5);
const cost = (i) => { const k = EVOLVE_COST[i]; return k ? [[scalePic(C.fishElement(hero.id), 20), k.scales], [itemPic("perola", 20), k.perola], [itemPic("fragmento", 20), k.fragmento], ["💎", k.megacristal || 0]].filter((x) => x[1]).map(([p, n]) => `<span>${p} ${n}</span>`).join("") : "<span>🥚</span>"; };
let sum = 0;
put("evolucao", `<h2>Cinco fases</h2><div class="evo">${C.PHASES.map((p, i) => `<div><span class="fw" style="--s:${[70, 96, 126, 156, 190][i]}">${fishThumb(hero.id)}</span><b>${p.name}</b><span>⭐ ${p.level} · ×${String(p.mult).replace(".", en() ? "." : ",")}</span><small>${cost(i)}</small></div>`).join("")}</div>
<h2>Refino</h2><div class="rows">${Array.from({ length: 10 }, (_, i) => { const c = refineCost(i + 1); sum += c; return `<div class="rw" style="--c:#4fd0c0"><b>+${i + 1}</b><i><em style="width:${(c / refineCost(10)) * 100}%"></em></i><span>💧 ${nf(c)}</span></div>`; }).join("")}</div><div class="big3"><div><i>💧</i><b>${nf(sum)}</b><span>até +10</span></div></div>`);

// Onde caçar: elemento e nível → seis melhores expedições.
let el = 0, lv = 40;
put("cacar", `<div class="ask"><div class="els" role="group" aria-label="Elemento">${C.ELEMENTS.map((e, i) => `<button type="button" data-el="${i}" style="--c:${e.color}" title="${e.name}" aria-label="${e.name}">${e.icon}</button>`).join("")}</div><label>⭐ <input id="lv" type="range" min="1" max="500" value="${lv}" aria-label="Nível"><output id="lv-out">${lv}</output></label></div><div id="zones" class="zones"></div>`);
function zones() {
  document.querySelectorAll("[data-el]").forEach((b) => { b.classList.toggle("on", +b.dataset.el === el); b.setAttribute("aria-pressed", +b.dataset.el === el); });
  $("lv-out").textContent = lv;
  const best = C.huntZones.filter((z) => !z.tokens).map((z) => ({ z, y: C.huntYield(lv, el, z) })).filter((r) => !r.y.danger).sort((a, b) => b.y.xp - a.y.xp).slice(0, 6);
  put("zones", best.map(({ z, y }) => `<article class="zone" style="--c:${C.ELEMENTS[z.element].color}"><div class="pic" style="background-image:url(${spot(z.id)})"><b>${C.ELEMENTS[z.element].icon} ⭐ ${z.rec}${z.boss ? " 👑" : ""}</b></div><h3>${z.name}</h3><p class="chips"><span>⭐ ${nf(y.xp)}/h</span><span>🪙 ${nf(y.gold)}/h</span>${C.beats(el, z.element) ? '<span class="good">▲ vantagem</span>' : C.beats(z.element, el) ? '<span class="bad">▼ desvantagem</span>' : ""}</p></article>`).join(""));
}
$("cacar").addEventListener("click", (e) => { const b = e.target.closest("[data-el]"); if (b) { el = +b.dataset.el; zones(); } });
$("cacar").addEventListener("input", (e) => { if (e.target.id === "lv") { lv = +e.target.value; zones(); } });

// Nota: a escada de 0 a 10 e o que libera vender por diamantes.
const R = C.MARKET_RULE;
put("nota", `<h2>Escada da nota</h2><div class="ladder">${C.NOTA_TIERS.slice().reverse().map((t, i) => `<div style="--c:${t.color};--w:${100 - i * 5}%"><span>${t.name}</span><span data-raw>${t.min}+</span></div>`).join("")}</div>
<h2>Vender por diamantes</h2><div class="big3"><div><i>🏅</i><b>${String(R.grade).replace(".", en() ? "." : ",")}+</b><span>nota</span></div><div><i>💠</i><b>${C.PURITY[R.purity].name}+</b><span>ou pureza</span></div><div><i>✨</i><b>Especial</b><span>ou especial</span></div><div><i>⭐</i><b>${R.level}+</b><span>nível do peixe</span></div><div><i>📅</i><b>${R.accountDays}+</b><span>dias de conta</span></div></div>`);

zones();
show(location.hash.slice(1));
await import("./wiki-lang.js?v=2.0.0-14b7aeb7");
zones();
