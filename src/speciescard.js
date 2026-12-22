// Ficha do peixe: ele nada no cenário onde vive; embaixo, recorde, selos e chances em figuras. Só desenho.
import { areas, fish } from "./data.js?v=2.0.0-f6fa7732";
import { areaOdds } from "./engine.js?v=2.0.0-f6fa7732";
import { fishThumb } from "./art.js?v=2.0.0-f6fa7732";
import { medalOf } from "./week1.js?v=2.0.0-f6fa7732";
import { speciesRoute } from "./journey.js?v=2.0.0-f6fa7732";
import { plateFor } from "./panels.js?v=2.0.0-f6fa7732";
import { gi } from "./gameicons.js?v=2.0.0-f6fa7732";

const pct = (x) => (x >= 0.1 ? Math.round(x * 100) : (x * 100).toFixed(x >= 0.01 ? 1 : 2)) + "%";
export function speciesCard(state, id) {
  const f = fish[id], r = state.records[id], medal = medalOf(id, r)?.id, rank = ["bronze", "prata", "ouro"].indexOf(medal);
  const route = speciesRoute(state, id), odds = state.area === f.area ? areaOdds(state).find((o) => o.id === id) : null;
  const found = [["golden", "✨", "dourado", state.activities?.golden], ["albino", "🤍", "albino", state.variants?.albino], ["encantado", "🔮", "encantado", state.variants?.encantado]];
  const around = fish.filter((x) => x.area === f.area), at = around.findIndex((x) => x.id === id), go = (n) => around[(at + n + around.length) % around.length].id;
  return `<div class="spc ${r ? "" : "unk"}"><div class="spc-stage" style="background-image:url('${plateFor(f.area)}')"><i class="spc-water"></i>${[14, 34, 58, 83].map((x, i) => `<i class="cs-bub" style="left:${x}%;animation-delay:${i * 0.4}s"></i>`).join("")}${fishThumb(id, "spc-fish")}<button class="spc-nav prev" data-action="species:${go(-1)}" aria-label="Peixe anterior">‹</button><button class="spc-nav next" data-action="species:${go(1)}" aria-label="Próximo peixe">›</button></div>
<h2>${r ? f.name : "???"}</h2><p class="spc-sub"><span class="spc-rar r${f.rarity}">${"◆".repeat(f.rarity)}</span>${r ? ` <i data-raw>${f.scientific}</i>` : ""}</p>
<div class="spc-medals">${[["🥉", "1ª captura"], ["🥈", "nota 60"], ["🥇", "nota 90"]].map(([ic, n], i) => `<span class="${rank >= i ? "on" : ""}"><b>${ic}</b><small>${n}</small></span>`).join("")}${found.map(([, ic, n, list]) => `<span class="${list?.includes(id) ? "on" : ""}"><b>${ic}</b><small>${n}</small></span>`).join("")}</div>
<div class="spc-stats"><span title="Lugar">📍<b>${areas[f.area][0]}</b></span><span title="Capturas">${gi("fish", 26)}<b>${r ? r.count : 0}×</b></span><span title="Recorde de peso">⚖️<b>${r ? r.weight : "?"} / ${f.max} kg</b></span>${odds ? `<span title="Chance de capturar quando aparece">🎯<b>${pct(odds.capture)}</b></span>` : ""}</div>
${route.ok ? `<button class="primary spc-go" data-action="species-go:${id}">🎣 <span>Pescar</span></button>` : `<p class="spc-lock">${route.reasons[0].startsWith("Pause") ? "⏸" : "🔒"} <span>${route.reasons[0]}</span></p>`}${r ? `<a class="spc-src" href="${f.source}" target="_blank" rel="noreferrer">🔬 <span>Registro científico</span></a>` : ""}</div>`;
}
