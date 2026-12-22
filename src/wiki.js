// Fishpedia: manual do jogo com os números lidos direto do código (nada digitado à mão),
// para o dono conferir chances, níveis, raridades e taxas. Só leitura; não muda o estado.
import { areas, fish } from "./data.js?v=2.0.0-f6fa7732";
import { CATCH_BASE, CATCH_CAP, ESCAPE_XP, XP_MULT, catchChance } from "./engine.js?v=2.0.0-f6fa7732";
import * as E from "./engine.js?v=2.0.0-f6fa7732";
import * as C from "./companions.js?v=2.0.0-f6fa7732";
import * as RT from "./retention.js?v=2.0.0-f6fa7732";
import * as FT from "./features.js?v=2.0.0-f6fa7732";
import * as EV from "./events.js?v=2.0.0-f6fa7732";
import * as SE from "./seasons.js?v=2.0.0-f6fa7732";
import * as RL from "./relics.js?v=2.0.0-f6fa7732";
import * as AQ from "./aquarium.js?v=2.0.0-f6fa7732";
import * as PR from "./premium.js?v=2.0.0-f6fa7732";
import * as CT from "./content.js?v=2.0.0-f6fa7732";
import * as CU from "./cup.js?v=2.0.0-f6fa7732";
import * as BO from "./bosses.js?v=2.0.0-f6fa7732";
import * as MK from "./market.js?v=2.0.0-f6fa7732";

import { gi } from "./gameicons.js?v=2.0.0-f6fa7732";
// [ícone, capa] de cada capítulo; capítulo novo sem entrada usa o livro e a capa geral.
const LOOK = {
  passos: ["hook", "cena/pescar"], niveis: ["xp", "cena/premios"], boosts: ["potion", "loja/boosts"], atrasados: ["wave", "evento/cheia"],
  nascimento: ["egg", "aquario/chocar"], nota: ["calc", "cena/epico"], pureza: ["scale", "cena/encantado"], especial: ["pearl", "cena/albino"], raridade: ["gem", "wiki/lendario"],
  catalogo: ["book", "janela/museu"], fases: ["scale", "aquario/evoluir"], troca: ["fragment", "loja/mochila"], sacrificio: ["fish", "rio/ato-2"], config: ["target", "janela/plano"], chat: ["chat", "social/chat"],
  combate: ["sword", "batalha/duelo"], elementos: ["wave", "rio/ato-4"], eventos: ["pass", "evento/lua"], captura: ["hook", "cena/fisgada"], plano: ["bait", "janela/plano"], recordes: ["trophy", "obra/trofeus"], curar: ["potion", "aquario/loja"], auto: ["hook", "cena/puxar"],
  mapa: ["wave", "rio/ato-3"], santuario: ["leaf", "lendas/santuario"], guildas: ["guild", "social/guilda"], aquarios: ["fish", "aquario/casa"], barcos: ["wave", "obra/barco"], viveiro: ["nursery", "aquario/viveiros"], ovoesp: ["egg", "aquario/chocar"], varas: ["hook", "lendas/caixa"],
  chefes: ["crown", "batalha/duelo"], torre: ["tower", "aquario/torre"], expedicoes: ["backpack", "aquario/expedicao"], ancestral: ["crown", "aquario/trono"], arena: ["arena", "aquario/arena"], torneios: ["ticket", "social/torneio"], treino: ["target", "aquario/treino"], copa: ["trophy", "lendas/taca"], ginasios: ["arena", "rio/ato-5"], ranking: ["ranking", "social/podio"],
  loja: ["shop", "loja/suprimentos"], mercado: ["coin", "lendas/mercado"], diamantes: ["gem", "loja/pacote-5"], ganhe: ["chest", "janela/bau"], passe: ["pass", "loja/passe"], saque: ["gem", "loja/pacote-1"], taxas: ["bank", "loja/banca"],
};
const look = (id) => LOOK[id] || ["book", "wiki/capa"];
export const wikiUi = { ch: "passos", q: "" };
const pct = (x, d = 2) => (x * 100).toLocaleString("pt-BR", { maximumFractionDigits: d, minimumFractionDigits: x < 0.1 ? d : 0 }) + "%";
const n = (x) => Math.round(x).toLocaleString("pt-BR");
const R = ["", "◆", "◆◆", "◆◆◆", "◆◆◆◆", "◆◆◆◆◆"];
const RN = ["", "Comum", "Incomum", "Raro", "Épico", "Lendário"];
const table = (head, rows) => `<table class="wk-t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const note = (t) => `<div class="wk-note">${t}</div>`;
const xpTotal = (L) => 35 * (L - 1) ** 2;

function bySpecies() {
  const c = [0, 0, 0, 0, 0, 0];
  for (const f of fish) if (f) c[f.rarity]++;
  return c;
}

const H = (ms) => ms >= 3600000 ? n(ms / 3600000) + " h" : n(ms / 60000) + " min";
const nope = (t) => note("<b>Ainda não existe no PlanetFish.</b> " + t);
const items = (o) => Object.entries(o || {}).map(([k, v]) => `${v}× ${AQ.ITEM_NAMES?.[k] || k}`).join(", ");
const rew = (r) => [r.coins || r.gold ? n(r.coins || r.gold) + " ouro" : "", r.gems ? r.gems + " gemas" : "", r.bait ? r.bait + " iscas" : "", r.mat ? r.mat + " materiais" : "", r.items ? items(r.items) : ""].filter(Boolean).join(" + ") || "—";

const CH = [
  ["O básico", [
    ["passos", "Primeiros passos", () => `<p>PlanetFish é um <b>idle</b>: o pescador tenta sozinho, a cada ciclo, no ponto escolhido no <b>Mapa</b>. Cada tentativa sorteia <b>uma espécie do ponto</b> (encontro) e depois <b>se ela fica no anzol</b> (captura).</p>
      <ul><li>Capturou: o peixe vai para a <b>Mochila</b> com peso, porte e nota.</li><li>Escapou: você ganha <b>${pct(ESCAPE_XP, 0)} do XP</b> e o <b>ouro da briga</b> do mesmo jeito.</li><li>Peixes da mochila podem entrar na <b>Equipe</b> (até ${AQ.TEAM_SIZE || 5}), ser vendidos, soltos ou guardados.</li><li>O aquário começa com ${AQ.AQUA_BASE} vagas e vai até ${AQ.AQUA_MAX || 120}.</li></ul>`],
    ["niveis", "Níveis e XP", () => `<p>Há dois níveis: o do <b>pescador</b> (abre pontos do Mapa) e o de cada <b>companheiro</b> da equipe.</p>
      <pre class="wk-f">nível = 1 + piso( √(XP ÷ 35) )      XP total(L) = 35 × (L − 1)²</pre>
      ${table(["Nível", "XP total", "Só deste nível"], [10, 25, 50, 100, 200, 500, 1000, 1500, 3000].map((L) => [n(L), n(xpTotal(L)), n(xpTotal(L) - xpTotal(L - 1))]))}
      <p><b>XP por captura</b> = (12 + 5 × raridade) × ${XP_MULT} × bônus.</p>
      ${table(["Raridade", "XP base capturando", "XP base escapando"], [1, 2, 3, 4, 5].map((r) => [R[r] + " " + RN[r], n((12 + 5 * r) * XP_MULT), n((12 + 5 * r) * XP_MULT * ESCAPE_XP)]))}`],
    ["boosts", "Bônus de XP e boosts", () => `<p>Os bônus <b>multiplicam</b> entre si.</p>
      ${table(["Fonte", "Efeito", "Duração"], [
        ...PR.shopItems.filter((i) => i.ms).map((i) => [i.name + " (loja)", i.text, H(i.ms)]),
        ["VIP", PR.vipPerks.join(" · "), "enquanto ativo"],
        ["Fim de semana", "XP ×" + EV.WEEKEND_XP, "sábado e domingo"],
        ...SE.pets.map((p) => ["Pet " + p.name, p.text, "permanente, até nível " + SE.PET_MAX]),
      ])}
      ${note("Bônus de live (Twitch/Kick): ainda não existe no PlanetFish.")}`],
    ["atrasados", "Boost dos Atrasados", () => nope("Não há boost pago para alcançar o ranking. Quem chega depois progride pelos mesmos caminhos (diárias, semanais, passe).")],
    ["nascimento", "Pureza, Qualidade e Genes", () => `<p>Ao entrar na equipe o peixe recebe três sorteios <b>independentes</b> que nunca mudam: <b>pureza</b>, <b>qualidade</b> e <b>genes</b>.</p>
      <pre class="wk-f">status = ((base × 2 + gene + refino × 2) × nível/100 + fixo) × fase × (1 + bônus da pureza) × (1 + 0,08 × qualidade) × (Especial ? 1,15 : 1)</pre>
      <h4>Qualidade (por faixas)</h4>${table(["Qualidade", "Chance", "Rótulo"], C.QUALITY_BANDS.map(([w, lo, hi], i) => [lo === hi ? pct(lo, 0) + " cravado" : `${pct(lo, 0)} – ${pct(hi, 0)}`, pct(w, 2), ["Fraca", "Fraca", "Comum", "Incomum", "Incomum", "Rara", "Rara", "Épica", "Lendária", "Lendária"][i]]))}
      ${note("A faixa 80–90% é um buraco intencional: nenhum peixe nasce nela.")}
      <h4>Genes</h4><p>Seis sorteios de <b>1 a ${C.GENE_MAX}</b> (${C.STATS.join(", ")}), soma máxima ${C.GENE_MAX * 6}. Isca genética sorteia duas vezes e fica com o maior.</p>
      ${note("Peixes adotados antes de 08/12/2026 mantêm a curva antiga (qualidade = porte).")}`],
    ["nota", "Nota, Poder e Calculadora", () => `<pre class="wk-f">nota = 5 × genes/máx + 3 × peso da pureza + 1,5 × qualidade + 0,5 se Especial   (0–10)</pre>
      <p>Peso da pureza: Comum 0 · Fina 0,35 · Rara 0,65 · Épica 0,85 · Mítica 1. Na captura a nota vai até ${C.DROP_CAP}; cada refino soma ${C.REFINE_NOTA.toFixed(3)}. A <b>Calculadora</b> fica na Equipe.</p>
      ${table(["Nota", "Faixa", "Chance ao nascer"], C.NOTA_TIERS.map((t, i) => [`${t.min}–${t.min + 1}`, `<b style="color:${t.color}">${t.name}</b>`, ["95,9% (típico 0,2–0,5)", "3,97% (1 em 25)", "0,12% (1 em 800)", "0,009% (1 em 11 mil)", "0,009% (1 em 11 mil)", "0,002% (1 em 46 mil)", "0,0002% (1 em 670 mil)", "0,00002% (1 em 4 milhões)", "só refinando", "só refinando"][i]]))}<p>Medido com 4 milhões de nascimentos (peixes novos). A nota é sorteada primeiro numa escada (70% entre 0,16 e 0,45; acima de 1,5 só ~0,2%) e pureza, qualidade e genes são montados para bater com ela.</p>
      <p>Regra do mercado de diamantes: nota ${C.MARKET_RULE.grade}+, ou pureza ${C.PURITY[C.MARKET_RULE.purity].name}+, ou Especial; nível ${C.MARKET_RULE.level}+.</p>`],
    ["pureza", "Pureza (I a V)", () => table(["Pureza", "Chance", "Bônus nos status"], C.PURITY.map((p, i) => [p.name, pct(C.PURITY_V2[i], 3), p.bonus ? "+" + pct(p.bonus, 0) : "—"])) + `<p>Isca pura dobra a chance de Fina para cima.</p>`],
    ["especial", "Especial ✦", () => `<p>Chance de <b>1 em ${n(C.SPECIAL_ODDS_V2)}</b> por peixe (isca reluzente: ×3). Dá <b>atributos ×4 e nota ×1,5</b>, brilho ✦ e entra sempre no mercado de diamantes.</p>`],
    ["raridade", "Raridade das espécies", () => { const c = bySpecies(); return `<p>Cada espécie tem uma <b>raridade fixa</b> de 1 a 5 diamantes. Ela decide a <b>chance de captura</b>, o XP e o valor — <b>não</b> decide a chance de aparecer.</p>
      ${table(["Raridade", "Nome", "Espécies no jogo"], [1, 2, 3, 4, 5].map((r) => [R[r], RN[r], n(c[r])]))}
      <p>Espécie <b>dourada</b>: ${pct(SE.GOLDEN_CHANCE)} por captura.</p>`; }],
    ["catalogo", "Catálogo", () => `<p>O <b>Catálogo</b> registra cada espécie vista e capturada, com recorde de peso. São ${n(fish.filter(Boolean).length)} espécies em ${areas.length} pontos.</p>`],
    ["fases", "Fases e escamas (evolução)", () => table(["Fase", "Nível", "Multiplicador", "Custo"], C.PHASES.map((p) => [p.name, n(p.level), "×" + p.mult, p.cost || "—"])) + `<p>Nível máximo do companheiro: ${C.LEVEL_MAX}.</p>`],
    ["troca", "Troca por fragmentos", () => `<p>Na Mochila, peixes repetidos podem ser trocados por <b>fragmentos</b>: ${MK.TRADE_COST} peixes → 1 fragmento. A caixa de varas custa ${RL.BOX_COST} fragmentos.</p>`],
    ["sacrificio", "Sacrifício", () => nope("Não há altar de sacrifício. Peixes que você não quer podem ser vendidos, soltos (XP e ouro) ou trocados por fragmentos.")],
    ["config", "Configurações e modos de tela", () => `<p>Na engrenagem: idioma PT/EN, som, movimento reduzido e tutorial. A tela se adapta a computador e celular.</p>`],
    ["chat", "Chat, amigos e Comércio", () => `<p>Em <b>Comunidade</b>: chat global e de guilda, amigos, perfil com vitrine, ranking e mercado de itens entre jogadores.</p>`],
  ]],
  ["Luta e captura", [
    ["combate", "Combate e caça", () => `<p>A equipe caça sozinha nas <b>zonas de caça</b>. Rende XP e ouro por abate e drops; ${pct(AQ.TEAM_HUNT_SHARE, 0)} do XP vai para o resto da equipe.</p>
      ${table(["Zona", "Nível rec.", "XP/abate", "Ouro/abate", "Drops (1 em X)"], C.huntZones.slice(0, 40).map((z) => [z.name, n(z.rec), n(z.xpKill), n(z.goldKill), (z.drops || []).map((d) => d.item + " " + n(d.odds)).join(" · ")]))}`],
    ["elementos", "Elementos: forças e fraquezas", () => `<p>Cada elemento vence o seguinte: ×${C.ADV} a favor, ×${C.DISADV} contra.</p>
      ${table(["Elemento", "Forte contra", "Fraco contra"], C.ELEMENTS.map((e, i) => [e.icon + " " + e.name, C.ELEMENTS[(i + 1) % C.ELEMENTS.length].name, C.ELEMENTS[(i + C.ELEMENTS.length - 1) % C.ELEMENTS.length].name]))}`],
    ["eventos", "Eventos e ambiente", () => `<p>Um evento a cada ${H(EV.EVENT_CYCLE)}, durando ${H(EV.EVENT_LENGTH)}, em rodízio.</p>
      ${table(["Evento", "Efeito"], EV.worldEvents.map((e) => [e.name, e.text]))}`],
    ["captura", "Captura", () => { const B = [0, 0.25, 0.5, 1, 2, 4]; return `<p>Cada tentativa: 1) sorteia a espécie (todas do ponto com o <b>mesmo peso</b>, salvo técnica, alvo ou isca do plano); 2) sorteia a captura pela <b>raridade</b>; 3) <b>sem VIP</b>, o peixe fisgado fica na linha por ${E.PULL_MS / 1000}s e só entra se você clicar em <b>🎣 PUXAR!</b> com o marcador na faixa verde (com VIP é automático). Enquanto um peixe espera na linha, outro que fisgar escapa. A briga sempre paga ouro e XP. <b>Ponto de pesca:</b> toque num dos ${E.SPOTS} pontos da água; o que tem cardume (troca a cada ${E.SHOAL_MS / 60000} min) soma +${(E.SHOAL_BONUS * 100).toFixed(2).replace(".", ",")} ponto percentual na captura.</p>
      <pre class="wk-f">chance = base(raridade) × (1 + 2,5 × bônus)   limitada entre ${pct(0.0005)} e o teto da raridade</pre>
      ${table(["Raridade", "Base (sem bônus)", "Teto"], [1, 2, 3, 4, 5].map((r) => [R[r] + " " + RN[r], pct(CATCH_BASE[r]), pct(CATCH_CAP[r])]))}
      <h4>Chance por bônus</h4>${table(["Raridade", ...B.map((b) => "bônus " + b.toLocaleString("pt-BR"))], [1, 2, 3, 4, 5].map((r) => [R[r], ...B.map((b) => pct(catchChance(r, b)))]))}
      <p><b>De onde vem o bônus:</b> poder do equipamento × 0,055 · isca · vara · evento · pet · técnica · ambiente · pesquisa do ponto (+0,005 por grau).</p>
      ${note("Ex.: equipamento todo no nível 5 dá bônus 0,275 → ◆ " + pct(catchChance(1, 0.275)) + ". No nível 10 (0,55) → ◆ " + pct(catchChance(1, 0.55)) + ".")}
      <h4>Quando escapa</h4><p>${pct(ESCAPE_XP, 0)} do XP + ouro da briga = (peso máximo × 1,8 + raridade × 4) × bônus.</p>`; }],
    ["plano", "Técnicas e iscas (plano)", () => table(["Técnica", "Nível", "Efeito"], CT.techniques.map((t) => [t.name, n(t.level), t.description])) + table(["Isca", "Custo", "Efeito"], CT.baitTypes.map((b) => [b.name, b.cost ? n(b.cost) : "grátis", b.description]))],
    ["recordes", "Recordes e troféus", () => `<p>Cada espécie guarda o <b>recorde de peso</b>. Troféus pendurados na casa mostram seus melhores peixes; os de recorde ganham estrela.</p>`],
    ["curar", "Desmaiar e curar", () => table(["Item", "Efeito", "Preço"], [["Poção", "cura 30%", n(AQ.ITEM_PRICES.pocao)], ["Poção forte", "cura 70%", n(AQ.ITEM_PRICES["pocao-forte"])], ["Reanimação", "levanta com 50%", n(AQ.ITEM_PRICES.reanimar)]])],
    ["auto", "Automações", () => `<p><b>Pesca automática</b> (continua com o jogo fechado, dentro do limite de ausência), <b>plano</b> com venda/soltura/proteção automática, compra automática de isca com limite de gasto e parada por mochila cheia.</p>`],
  ]],
  ["O mundo", [
    ["mapa", "Mapa e pontos", () => `<p>${areas.length} pontos. O nível do <b>pescador</b> abre cada ponto; o ouro é pago uma vez para liberar.</p>
      ${table(["#", "Ponto", "Nível", "Custo (ouro)"], areas.map((a, i) => [i + 1, a[0], n(a[1]), n(a[2])]))}`],
    ["santuario", "Santuário", () => `<p>Área especial: custa ${n(RL.SANCTUARY.coins)} ouro, ${RL.SANCTUARY.kits} kit e ${RL.SANCTUARY.research} de pesquisa; nível ${RL.SANCTUARY.level}+. Dura ${RL.SANCTUARY.attempts} tentativas, com peixes ×${RL.SANCTUARY.size} maiores. Fragmentos caem em ${pct(RL.FRAGMENT_CHANCE)} das capturas.</p>`],
    ["guildas", "Guildas", () => `<p>Em <b>Comunidade → Guilda</b>: criar, entrar, chat próprio e ranking.</p>`],
    ["aquarios", "Aquários e XP compartilhado", () => `<p>Cada aquário em uso dá XP compartilhado para os peixes dele. ${TF = AQ.TANK_FRAGS} fragmentos fabricam um aquário de raridade sorteada.</p>${table(["Aquário", "XP compartilhado", "Vagas", "Chance"], AQ.TANKS.map((t) => [t.name, pct(t.share, 0), t.slots, pct(t.chance, 3)]))}<p><b>Concha do Saber</b> (item): +${pct(AQ.XSHARE, 0)} do XP do peixe ativo.</p>`],
    ["barcos", "Barcos", () => table(["Barco", "Nível mín.", "Ouro", "Peças", "Madeira", "Metal", "Pesquisa"], CT.boats.map((b) => [b.name, b.minLevel, n(b.cost), b.parts, b.wood, b.metal, b.research]))],
    ["viveiro", "Viveiro e ovos", () => `<p>Ovos de cardume caem na caça e chocam um peixe do ponto. O viveiro vai até o nível ${AQ.NURSERY_MAX}.</p>${table(["Nível", "Custo"], [1, 2, 3].map((l) => { const c = AQ.nurseryUpCost(l); return [l + " → " + (l + 1), `${n(c.gold)} ouro, ${c.madeira} madeira, ${c.metal} metal, ${c.fibra} fibra`]; }))}`],
    ["ovoesp", "Ovo Especial", () => nope("Não há ovo que garante Especial.")],
    ["varas", "Varas lendárias", () => table(["Vara", "Chance na caixa", "Captura", "Porte"], (() => { const t = RL.rodTypes.reduce((a, r) => a + r.weight, 0); return RL.rodTypes.map((r) => [r.name, pct(r.weight / t, 1), "+" + pct(r.chance, 1), "×" + r.size]); })())],
    ["chefes", "Chefes", () => `<p>Chefão lendário = <b>duelo da sua equipe</b> contra o chefão, numa arena própria (não é pela pesca). Precisa de equipe montada e de ${BO.BOSS_OPEN} pontos abertos na região. Vence quem for mais forte; ao perder, espere 10 min. Ao vencer: pérolas, ouro e placa; o chefão sobe de estágio.</p>` + table(["Chefe", "Ponto", "Raridade"], BO.bossSpecies.map((b) => [b.name, areas[b.area]?.[0] || b.area, R[b.rarity]]))],
    ["torre", "Torre", () => `<p>${AQ.TOWER_FLOORS} andares; uma subida por dia (renova à meia-noite UTC), em degraus de 10.</p>`],
    ["expedicoes", "Expedições", () => table(["Expedição", "Nível", "Meta", "Limite", "Prêmio"], CT.expeditions.map((e) => [e.name, e.level, e.goal + " (" + e.kind + ")", n(e.limit), n(e.reward) + " ouro + " + e.research + " pesquisa"]))],
    ["ancestral", "Fase Ancestral", () => `<p>Última fase do companheiro (×${C.PHASES.at(-1).mult}), nível ${C.PHASES.at(-1).level}: ${C.PHASES.at(-1).cost}.</p>`],
    ["arena", "Arena (PvP)", () => `<p>Em <b>Equipe → Arena</b>: lutas automáticas com a equipe contra times de outros jogadores e da arena.</p>`],
    ["torneios", "Torneios", () => table(["Torneio", "Inscrição", "Nível máx. do peixe", "Especiais"], [["Showdown semanal", "5.000 ouro", 150, "proibidos"], ["Amador mensal", "50.000 ouro", 300, "proibidos"], ["Mundial mensal", "250.000 ouro", 500, "liberados"]])],
    ["treino", "Área de Treinamento", () => `<p>Em <b>Equipe → Treino</b>: simulação sem nada em jogo.</p>`],
    ["copa", "Copa semanal", () => `<p>${CU.CUP_ATTEMPTS} tentativas por semana, regra que muda toda semana.</p>${table(["Faixa", "Prêmio"], CU.cupRewards.map((r) => [r.label, `${n(r.coins)} ouro + ${r.research} pesquisa + ${r.parts} peças`]))}`],
    ["ginasios", "Ginásios", () => nope("Não há ginásios por elemento.")],
    ["ranking", "Ranking", () => `<p>Em <b>Comunidade → Ranking</b>: nível, capturas, espécies e peso.</p>`],
  ]],
  ["Economia e dinheiro", [
    ["loja", "Loja da vila (NPC)", () => table(["Item", "Preço (ouro)"], Object.entries(AQ.ITEM_PRICES).map(([k, v]) => [AQ.ITEM_NAMES?.[k] || k, n(v)])) + `<pre class="wk-f">venda de peixe = arred.p/cima( (peso × 6 + raridade × 4) × classe × temporada × pet × VIP )</pre><p>Soltar: 10 XP e 8 ouro por peixe.</p>`],
    ["mercado", "Mercado da Comunidade", () => `<p>Peixes e itens entre jogadores, em diamantes. Taxa de <b>10%</b> sai do vendedor e sai de circulação.</p>`],
    ["diamantes", "Loja de Diamantes", () => table(["Pacote", "Diamantes", "Bônus", "Preço"], PR.diamondPacks.map((p) => [p.label, n(p.diamonds), "+" + n(p.bonus), PR.brl(p.cents)])) + table(["Item", "Efeito", "Preço"], PR.shopItems.map((i) => [i.name, i.text, n(i.price) + " 💎"])) + `<h4>VIP</h4><ul>${PR.vipPerks.map((v) => `<li>${v}</li>`).join("")}</ul>`],
    ["ganhe", "Ganhe gemas: diárias e semanais", () => `<h4>Prêmio de login (7 dias)</h4>${table(["Dia", "Prêmio"], RT.LOGIN_REWARDS.map((r, i) => [i + 1, rew(r)]))}<h4>Metas semanais</h4>${table(["Meta", "Prêmio"], RT.WEEKLY.map((w) => [w.text, rew(w)]))}<p>Baú semanal: ${rew(RT.WEEKLY_CHEST)}.</p><h4>Loja de gemas</h4>${table(["Item", "Gemas"], MK.gemShop.map((g) => [g.label, g.gems]))}`],
    ["passe", "Passe de Batalha", () => `<p>${FT.PASS_DAYS} dias. Trilha da temporada: ${RT.TRACK_LEVELS} níveis; títulos ${Object.entries(RT.TITLES).map(([l, t]) => `nv ${l} "${t}"`).join(", ")}.</p>${table(["Dia", "Grátis", "Premium"], FT.PASS_REWARDS.map((d) => [d.day + (d.big ? " ⭐" : ""), rew(d.free), rew(d.premium)]))}`],
    ["saque", "Saque", () => nope("Diamantes e gemas não se sacam. Não há dinheiro real, cripto, RMT nem apostas no jogo.")],
    ["taxas", "Todas as taxas", () => table(["Taxa", "Quanto", "Quem paga"], [
      ["Mercado entre jogadores (diamantes)", "10% da venda", "vendedor"],
      ["Enviar ouro (Banco)", "2% por cima, mínimo 100; conta com 3+ dias", "quem envia"],
      ["Venda à Vila (NPC)", "nenhuma", "—"],
      ["Troca por fragmento", MK.TRADE_COST + " peixes = 1 fragmento", "quem troca"],
      ["Torneio Showdown / Amador / Mundial", "5.000 / 50.000 / 250.000 ouro", "inscrito"],
    ])],
  ]],
];
let TF;
export function wikiScreen() {
  const q = wikiUi.q.trim().toLowerCase();
  const all = CH.flatMap(([, list]) => list);
  const cur = all.find((c) => c[0] === wikiUi.ch) || all[0];
  const side = CH.map(([g, list]) => {
    const items = list.filter((c) => !q || c[1].toLowerCase().includes(q));
    return items.length ? `<small class="wk-g">${g}</small>${items.map((c) => `<button class="wk-ch${c === cur ? " on" : ""}" data-action="wiki:${c[0]}">${gi(look(c[0])[0], 22) || gi("book", 22)}<span>${c[1]}</span></button>`).join("")}` : "";
  }).join("");
  return `<section class="wiki"><div class="wk-body"><nav class="wk-side"><input id="wiki-q" class="wk-q" placeholder="buscar capítulo..." value="${wikiUi.q.replace(/"/g, "&quot;")}">${side}</nav><article class="wk-main"><div class="shop-hero painted" style="background-image:url('assets/art/${look(cur[0])[1]}.webp')"><h3>${cur[1]}</h3></div>${(() => { try { return cur[2](); } catch (e) { return note("Capítulo indisponível: " + e.message); } })()}</article></div></section>`;
}
