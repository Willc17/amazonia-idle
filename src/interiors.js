// Interiores dos prédios: cenário + morador + pontos clicáveis que levam à seção certa da janela.
// npc = índice em assets/art/npcs.png (Rosa 0, Bento 1, Joaquim 2, Lia 3, Caio 4, Nara 5).
export const interiors = {
  market: { npc: 0, npcX: 50, say: "Peixe fresco vira ouro aqui no balcão!", spots: [
    ["Balcão de venda", 20, 58, "jump:.sell-counter"], ["Iscas e materiais", 76, 60, "jump:.shop-panel"], ["Pérolas", 47, 18, "jump:.gem-shop"] ] },
  workshop: { npc: 1, npcX: 58, say: "Traga madeira e metal que eu deixo tua vara afiada.", spots: [
    ["Bancada · equipamento", 32, 58, "jump:.gear-panel"], ["Fabricação", 88, 66, "jump:.craft-panel"], ["Melhorias", 76, 28, "jump:.improve-panel"] ] },
  guild: { npc: 5, npcX: 60, say: "As encomendas da comunidade estão no quadro.", spots: [
    ["Quadro de missões", 8, 42, "activities"], ["Desafios do dia", 30, 38, "jump:.guild-panel"], ["Copa semanal", 46, 50, "activities"] ] },
  research: { npc: 3, npcX: 30, say: "Cada espécie estudada revela um pouco mais do rio.", spots: [
    ["Aquários · catálogo", 85, 52, "catalog"], ["Mesa de estudo", 52, 64, "jump:.research-panel"], ["Estudar espécimes", 72, 30, "bag"] ] },
  shipyard: { npc: 2, npcX: 62, say: "Um bom casco leva a gente mais longe.", spots: [
    ["Canoa em construção", 20, 66, "jump:.boat-panel"], ["Ferramentas", 72, 42, "jump:.boat-panel"] ] },
};
export function interiorScene(tab, pix) {
  const it = interiors[tab];
  if (!it) return "";
  return `<section class="interior" style="background-image:url('assets/art/interiors/${tab}.jpg')"><span class="npc-in" style="left:${it.npcX}%;background-position:${it.npc * 20}% 0"></span><span class="say" style="left:${it.npcX}%">${it.say}</span>${it.spots
    .map(([label, x, y, act]) => `<button class="hotspot" style="left:${x}%;top:${y}%" data-action="${act}"><i></i><span>${label}</span></button>`)
    .join("")}</section>`;
}
