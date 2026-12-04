const paths = {
  leaf: "M20 3C11 2 3 7 4 14c1 7 11 9 15 2 2-4 1-8 1-13ZM5 20 17 7M10 15l-1-5m5 2 4 1",
  town: "m3 11 9-8 9 8M5 10v11h14V10M9 21v-8h6v8",
  rod: "M4 21 17 3M16 4l4 3-2 8c-1 5-6 4-6 0v-2m0 0-2 2",
  map: "m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2Zm6-2v15m6-12v15",
  bag: "M6 8h12l2 13H4ZM9 8V5a3 3 0 0 1 6 0v3M8 13h8v5H8Z",
  book: "M12 5C8 2 3 3 3 3v16s5-1 9 2c4-3 9-2 9-2V3s-5-1-9 2Zm0 0v16",
  reel: "M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  line: "M3 7c5-7 13 7 18 0M3 12c5-7 13 7 18 0M3 17c5-7 13 7 18 0",
  hook: "M14 3v12a5 5 0 0 1-10 0v-4l4 4M11 3h6",
  bait: "M4 18c4 4 8-1 4-4s-2-7 2-5 7 0 5-3 2-5 5-2",
  market: "M3 9h18l-2-6H5ZM4 9v12h16V9M8 21v-7h8v7",
  workshop: "m5 3 4 4-2 3-4-4c-1 5 2 8 6 7l8 8 4-4-8-8c1-4-2-7-7-6Z",
  guild: "M4 4h16v8c0 6-8 10-8 10S4 18 4 12Zm4 5 4 7 4-7",
  research: "M9 3v7l-6 10h18l-6-10V3M7 3h10M7 15h10",
  shipyard: "M3 15h18l-4 6H7Zm9-12v12m0-12 8 9h-8",
  home: "m3 11 9-8 9 8M5 10v11h14V10M9 21v-8h6v8",
  coin: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 7v10m3-8c-5-3-8 3-3 3s2 6-3 3",
};
// 1.0: atlas de ícones pintados (assets/art/icons.png, base Grok, grade 6×6).
const ATLAS = ["coin","wood","metal","fiber","researchbook","parts","kit","fruit","live","racao","fragment","rodpix",
  "reelpix","linepix","hookpix","house","dock","canoe","speedboat","launch","chest","lab","compass","hull",
  "trophy","star","mappix","bagpix","heart","energy","time","search","bones","quest","anchor","net"];
const ALIAS = { town: "house", rod: "rodpix", map: "mappix", bag: "bagpix", book: "researchbook", reel: "reelpix",
  line: "linepix", hook: "hookpix", bait: "live", market: "chest", workshop: "parts", guild: "trophy", research: "lab",
  shipyard: "canoe", home: "house", catalog: "search", activities: "quest", afk: "time", madeira: "wood", metal: "metal",
  fibra: "fiber", pesquisa: "researchbook", pecas: "parts", ouro: "coin", ceva: "racao", fragments: "fragment",
  hold: "chest", hull: "hull", compass: "compass", lab: "lab", dock: "dock", boat: "canoe" };
export function pix(name, extra = "") {
  const i = ATLAS.indexOf(ALIAS[name] || name);
  if (i < 0) return "";
  return `<span class="icon pi ${extra}" style="background-position:${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%" aria-hidden="true"></span>`;
}
const RES = { coins: ["coin", "ouro"], madeira: ["wood", "madeira"], metal: ["metal", "metal"], fibra: ["fiber", "fibra"],
  parts: ["parts", "peças"], research: ["researchbook", "pesquisa"], kit: ["kit", "kits"], fragments: ["fragment", "fragmentos"] };
const have = (s, k) => (k === "coins" ? s.coins : k === "research" ? s.research.points : ["parts", "kit", "fragments"].includes(k) ? s.supplies[k] || 0 : s.materials?.[k] || 0);
// Etiquetas de custo com ícone; ficam vermelhas quando falta recurso.
export function costChips(cost, s) {
  return `<span class="chips">${Object.entries(cost)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="chip ${s && have(s, k) < v ? "short" : ""}" title="${RES[k]?.[1] || k}">${pix(RES[k]?.[0] || k)}${Math.round(v).toLocaleString("pt-BR")}</span>`)
    .join("")}</span>`;
}
export function icon(name) {
  const p = pix(name);
  if (p) return p;
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.leaf}"/></svg>`;
}
