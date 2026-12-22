// Interiores dos prédios: cenário + morador + pontos clicáveis que levam à seção certa da janela.
// Arte feita no Flow; se trocar a imagem, confira os pontos.
// npc = índice em assets/art/npcs.png (Rosa 0, Bento 1, Joaquim 2, Lia 3, Caio 4, Nara 5).
export const interiors = {
  market: { npc: 0, npcX: 50, say: "Peixe fresco vira ouro aqui no balcão!", spots: [
    ["Balcão de venda", 20, 58, "shop-tab:vender", "coin"], ["Iscas e materiais", 76, 60, "shop-tab:suprimentos", "live"], ["Pérolas", 82, 17, "shop-tab:perolas", "fragment"] ] },
  workshop: { npc: 1, npcX: 58, say: "Traga madeira e metal que eu deixo tua vara afiada.", spots: [
    ["Bancada · equipamento", 32, 58, "jump:.gear-panel", "rodpix"], ["Fabricação", 86, 66, "jump:.craft-panel", "parts"], ["Melhorias", 76, 28, "jump:.improve-panel", "star"] ] },
  guild: { npc: 5, npcX: 60, say: "As encomendas da comunidade estão no quadro.", spots: [
    ["Quadro de missões", 12, 50, "activities", "quest"], ["Desafios do dia", 32, 28, "jump:.guild-panel", "trophy"], ["Copa semanal", 46, 50, "sec-tab:activities:copa", "star"] ] },
  research: { npc: 3, npcX: 30, say: "Cada espécie estudada revela um pouco mais do rio.", spots: [
    ["Aquários · catálogo", 84, 52, "catalog", "search"], ["Mesa de estudo", 52, 64, "jump:.research-panel", "researchbook"], ["Estudar espécimes", 72, 30, "bag", "lab"] ] },
  shipyard: { npc: 2, npcX: 62, say: "Um bom casco leva a gente mais longe.", spots: [
    ["Canoa em construção", 22, 66, "jump:.boat-panel", "canoe"], ["Ferramentas", 72, 42, "jump:.boat-panel", "parts"] ] },
};
// Luzes vivas de cada cenário: [x%, y%, tamanho% da largura, tipo]. "fire" tremula, "lamp" respira, "water" ondula.
const GLOW = {
  market: [[28.5, 30, 20, "lamp"], [55, 44, 26, "water"]],
  workshop: [[86, 76, 24, "fire"], [89, 56, 16, "fire"], [54.5, 17, 18, "lamp"]],
  guild: [[79, 68, 26, "fire"], [72, 29, 15, "lamp"], [51, 42, 16, "lamp"]],
  research: [[37.6, 15, 18, "lamp"], [68, 26, 14, "lamp"], [85, 51, 28, "water"]],
  shipyard: [[45, 38, 40, "water"]],
};
export const interiorLights = (tab) => `<span class="in-fx" aria-hidden="true">${(GLOW[tab] || []).map(([x, y, w, k], i) => `<i class="gl ${k}" style="left:${x}%;top:${y}%;width:${w}%;animation-delay:-${(i * 1.3).toFixed(1)}s"></i>`).join("")}${Array.from({ length: 9 }, (_, i) => `<i class="mote" style="left:${(i * 37) % 97}%;top:${20 + ((i * 53) % 70)}%;animation-delay:-${i * 1.7}s;animation-duration:${9 + (i % 4) * 2}s"></i>`).join("")}</span>`;
export function interiorScene(tab, pix) {
  const it = interiors[tab];
  if (!it) return "";
  return `<p class="interior-dialogue">${it.say}</p><section class="interior" aria-label="Interior" style="background-image:url('assets/art/interiors/${tab}.webp')">${interiorLights(tab)}<span class="npc-in" aria-hidden="true" style="left:${it.npcX}%;background-position:${it.npc * 20}% 0"></span>${it.spots
    .map(([label, x, y, act, ic]) => `<button class="hotspot ${x < 20 ? "edge-start" : x > 80 ? "edge-end" : ""}" aria-label="${label}" style="left:${x}%;top:${y}%" data-action="${act}">${pix(ic)}<span class="spot-label" aria-hidden="true">${label}</span></button>`)
    .join("")}</section>${tab === "market" ? "" : `<nav class="interior-actions" aria-label="Serviços deste local">${it.spots.map(([label,,,act,ic]) => `<button data-action="${act}">${pix(ic)}<span>${label}</span></button>`).join("")}</nav>`}`;
}
