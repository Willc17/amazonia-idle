// Interiores dos prédios: cenário + morador + pontos clicáveis que levam à seção certa da janela.
// npc = índice em assets/art/npcs.png (Rosa 0, Bento 1, Joaquim 2, Lia 3, Caio 4, Nara 5).
export const interiors = {
  market: { npc: 0, npcX: 50, say: "Peixe fresco vira ouro aqui no balcão!", spots: [
    ["Balcão de venda", 20, 58, "shop-tab:vender", "coin"], ["Iscas e materiais", 76, 60, "shop-tab:suprimentos", "live"], ["Pérolas", 47, 18, "shop-tab:perolas", "fragment"] ] },
  workshop: { npc: 1, npcX: 58, say: "Traga madeira e metal que eu deixo tua vara afiada.", spots: [
    ["Bancada · equipamento", 32, 58, "jump:.gear-panel", "rodpix"], ["Fabricação", 86, 66, "jump:.craft-panel", "parts"], ["Melhorias", 76, 28, "jump:.improve-panel", "star"] ] },
  guild: { npc: 5, npcX: 60, say: "As encomendas da comunidade estão no quadro.", spots: [
    ["Quadro de missões", 12, 50, "activities", "quest"], ["Desafios do dia", 34, 30, "jump:.guild-panel", "trophy"], ["Copa semanal", 46, 50, "sec-tab:activities:copa", "star"] ] },
  research: { npc: 3, npcX: 30, say: "Cada espécie estudada revela um pouco mais do rio.", spots: [
    ["Aquários · catálogo", 84, 52, "catalog", "search"], ["Mesa de estudo", 52, 64, "jump:.research-panel", "researchbook"], ["Estudar espécimes", 72, 30, "bag", "lab"] ] },
  shipyard: { npc: 2, npcX: 62, say: "Um bom casco leva a gente mais longe.", spots: [
    ["Canoa em construção", 22, 66, "jump:.boat-panel", "canoe"], ["Ferramentas", 72, 42, "jump:.boat-panel", "parts"] ] },
};
export function interiorScene(tab, pix) {
  const it = interiors[tab];
  if (!it) return "";
  return `<p class="interior-dialogue">${it.say}</p><section class="interior" aria-label="Interior" style="background-image:url('assets/art/interiors/${tab}.jpg')"><span class="npc-in" aria-hidden="true" style="left:${it.npcX}%;background-position:${it.npc * 20}% 0"></span>${it.spots
    .map(([label, x, y, act, ic]) => `<button class="hotspot ${x < 20 ? "edge-start" : x > 80 ? "edge-end" : ""}" aria-label="${label}" style="left:${x}%;top:${y}%" data-action="${act}">${pix(ic)}<span class="spot-label" aria-hidden="true">${label}</span></button>`)
    .join("")}</section>${tab === "market" ? "" : `<nav class="interior-actions" aria-label="Serviços deste local">${it.spots.map(([label,,,act,ic]) => `<button data-action="${act}">${pix(ic)}<span>${label}</span></button>`).join("")}</nav>`}`;
}
