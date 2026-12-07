// Fishpedia: manual do jogo com os números lidos direto do código (nada digitado à mão),
// para o dono conferir chances, níveis, raridades e taxas. Só leitura; não muda o estado.
import { areas, fish } from "./data.js";
import { CATCH_BASE, CATCH_CAP, ESCAPE_XP, XP_MULT, catchChance } from "./engine.js";
import * as C from "./companions.js";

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

const CH = [
  ["O básico", [
    ["passos", "Primeiros passos", () => `<p>PlanetFish é um <b>idle</b>: o pescador tenta sozinho, a cada ciclo, no ponto escolhido no <b>Mapa</b>. Cada tentativa sorteia <b>uma espécie do ponto</b> (encontro) e depois <b>se ela fica no anzol</b> (captura).</p>
      <ul><li>Capturou: o peixe vai para a <b>Mochila</b> com peso, porte e nota.</li><li>Escapou: você ganha <b>${pct(ESCAPE_XP, 0)} do XP</b> e o <b>ouro da briga</b> do mesmo jeito.</li><li>Peixes da mochila podem entrar na <b>Equipe</b> (companheiros), ser vendidos, soltos ou guardados.</li></ul>`],
    ["niveis", "Níveis e XP", () => `<p>Há dois níveis: o do <b>pescador</b> (abre pontos do Mapa) e o de cada <b>companheiro</b> da equipe.</p>
      <pre class="wk-f">nível = 1 + piso( √(XP ÷ 35) )      XP total(L) = 35 × (L − 1)²</pre>
      ${table(["Nível", "XP total", "Só deste nível"], [10, 25, 50, 100, 200, 500, 1000, 1500, 3000].map((L) => [n(L), n(xpTotal(L)), n(xpTotal(L) - xpTotal(L - 1))]))}
      <p><b>XP por captura</b> = (12 + 5 × raridade) × ${XP_MULT} × bônus (evento, temporada, pet, VIP, laboratório, pesquisa).</p>
      ${table(["Raridade", "XP base capturando", "XP base escapando"], [1, 2, 3, 4, 5].map((r) => [R[r] + " " + RN[r], n((12 + 5 * r) * XP_MULT), n((12 + 5 * r) * XP_MULT * ESCAPE_XP)]))}`],
    ["raridade", "Raridade das espécies", () => { const c = bySpecies(); return `<p>Cada espécie tem uma <b>raridade fixa</b> de 1 a 5 diamantes. Ela decide a <b>chance de captura</b> (ver Captura), o XP e o valor — <b>não</b> decide a chance de aparecer.</p>
      ${table(["Raridade", "Nome", "Espécies no jogo"], [1, 2, 3, 4, 5].map((r) => [R[r], RN[r], n(c[r])]))}`; }],
    ["nascimento", "Pureza, Qualidade e Genes", () => `<p>Ao entrar na equipe o peixe recebe três sorteios <b>independentes</b> que nunca mudam: <b>pureza</b>, <b>qualidade</b> e <b>genes</b>.</p>
      <h4>Pureza</h4>${table(["Pureza", "Chance", "Bônus nos status"], C.PURITY.map((p, i) => [p.name, pct(C.PURITY_V2[i], 3), p.bonus ? "+" + pct(p.bonus, 0) : "—"]))}
      <h4>Qualidade (por faixas)</h4>${table(["Faixa", "Chance"], C.QUALITY_BANDS.map(([w, lo, hi]) => [lo === hi ? pct(lo, 0) + " cravado" : `${pct(lo, 0)} – ${pct(hi, 0)}`, pct(w, 2)]))}
      ${note("A faixa 80–90% é um buraco intencional: nenhum peixe nasce nela.")}
      <h4>Genes</h4><p>Seis sorteios de <b>1 a ${C.GENE_MAX}</b> (${C.STATS.join(", ")}), soma máxima ${C.GENE_MAX * 6}.</p>
      <h4>Especial</h4><p>Chance de <b>1 em ${n(C.SPECIAL_ODDS_V2)}</b> por peixe (+15% nos status, brilho ✦).</p>
      ${note("Peixes adotados antes de 08/12/2026 mantêm a curva antiga (pureza 85,8/12/2/0,2/0,005%, qualidade = porte, Especial 1 em 4.096).")}`],
    ["nota", "Nota e Poder", () => `<pre class="wk-f">nota = 5 × genes/máx + 3 × peso da pureza + 1,5 × qualidade + 0,5 se Especial   (0–10)</pre>
      <p>Peso da pureza: Comum 0 · Fina 0,35 · Rara 0,65 · Épica 0,85 · Mítica 1. Na captura a nota vai até ${C.DROP_CAP}; cada refino soma ${C.REFINE_NOTA.toFixed(3)}.</p>
      ${table(["Nota", "Faixa"], C.NOTA_TIERS.map((t, i) => [`${t.min}–${t.min + 1}`, `<b style="color:${t.color}">${t.name}</b>`]))}`],
    ["fases", "Fases (evolução)", () => table(["Fase", "Nível", "Multiplicador", "Custo"], C.PHASES.map((p) => [p.name, n(p.level), "×" + p.mult, p.cost || "—"])) + `<p>Nível máximo do companheiro: ${C.LEVEL_MAX}.</p>`],
  ]],
  ["Luta e captura", [
    ["captura", "Captura", () => { const B = [0, 0.25, 0.5, 1, 2, 4]; return `<p>Cada tentativa: 1) sorteia a espécie (todas do ponto com o <b>mesmo peso</b>, salvo técnica, alvo ou isca do plano); 2) sorteia a captura pela <b>raridade</b>:</p>
      <pre class="wk-f">chance = base(raridade) × (1 + 2,5 × bônus)   limitada entre ${pct(0.0005)} e o teto da raridade</pre>
      ${table(["Raridade", "Base (sem bônus)", "Teto"], [1, 2, 3, 4, 5].map((r) => [R[r] + " " + RN[r], pct(CATCH_BASE[r]), pct(CATCH_CAP[r])]))}
      <h4>Chance por bônus</h4>${table(["Raridade", ...B.map((b) => "bônus " + b.toLocaleString("pt-BR"))], [1, 2, 3, 4, 5].map((r) => [R[r], ...B.map((b) => pct(catchChance(r, b)))]))}
      <p><b>De onde vem o bônus:</b> poder do equipamento × 0,055 (poder = média dos 5 itens da oficina) · isca · vara · evento · pet · perfil · ambiente · pesquisa do ponto (+0,005 por grau).</p>
      ${note("Ex.: equipamento todo no nível 5 dá bônus 0,275 → ◆ " + pct(catchChance(1, 0.275)) + ". No nível 10 (0,55) → ◆ " + pct(catchChance(1, 0.55)) + ".")}
      <p>A tela de pesca mostra, em cada espécie, 👁 a chance de aparecer e 🎯 a de capturar com o seu bônus atual.</p>`; }],
    ["fuga", "Quando o peixe escapa", () => `<ul><li><b>XP:</b> ${pct(ESCAPE_XP, 0)} do XP que o peixe daria.</li><li><b>Ouro da briga:</b> (peso máximo da espécie × 1,8 + raridade × 4) × bônus de pet, VIP e temporada.</li><li>Raros (◆◆◆+) podem pedir <b>fisgada manual</b>: o peixe fica preso por alguns segundos e é preciso puxar.</li></ul>`],
  ]],
  ["O mundo", [
    ["mapa", "Mapa e pontos", () => `<p>${areas.length} pontos. O nível do <b>pescador</b> abre cada ponto; o ouro é pago uma vez para liberar.</p>
      ${table(["#", "Ponto", "Nível", "Custo (ouro)"], areas.map((a, i) => [i + 1, a[0], n(a[1]), n(a[2])]))}`],
    ["expedicoes", "Expedições", () => `<p>Metas de captura num ponto, com <b>limite de tentativas</b> (2.400 a 4.800) e kits. Passou do limite sem bater a meta, a expedição termina sem prêmio.</p>`],
  ]],
  ["Economia e dinheiro", [
    ["venda", "Venda de peixes", () => `<pre class="wk-f">valor = arred.p/cima( (peso × 6 + raridade × 4) × classe de tamanho × temporada × pet × VIP )</pre><p>Vender na Vila não tem taxa. Soltar dá 10 XP e 8 de ouro por peixe (Guardião: 15 XP e 10 de ouro).</p>`],
    ["taxas", "Todas as taxas", () => table(["Taxa", "Quanto", "Quem paga"], [
      ["Mercado entre jogadores (diamantes)", "10% da venda", "vendedor"],
      ["Enviar ouro (Banco)", "2% por cima, mínimo 100; conta com 3+ dias", "quem envia"],
      ["Venda à Vila (NPC)", "nenhuma", "—"],
      ["Torneio Showdown semanal", "5.000 de ouro", "inscrito"],
      ["Torneio Amador mensal", "50.000 de ouro", "inscrito"],
      ["Torneio Mundial mensal", "250.000 de ouro", "inscrito"],
    ]) + note("Diamantes não se sacam; não há dinheiro real, cripto ou apostas no jogo.")],
  ]],
];

export function wikiScreen() {
  const q = wikiUi.q.trim().toLowerCase();
  const all = CH.flatMap(([, list]) => list);
  const cur = all.find((c) => c[0] === wikiUi.ch) || all[0];
  const side = CH.map(([g, list]) => {
    const items = list.filter((c) => !q || c[1].toLowerCase().includes(q));
    return items.length ? `<small class="wk-g">${g}</small>${items.map((c) => `<button class="wk-ch${c === cur ? " on" : ""}" data-action="wiki:${c[0]}">${c[1]}</button>`).join("")}` : "";
  }).join("");
  return `<section class="wiki"><div class="wk-top"><h2>🐟 FISHPEDIA</h2></div><div class="wk-body"><nav class="wk-side"><input id="wiki-q" class="wk-q" placeholder="buscar capítulo..." value="${wikiUi.q.replace(/"/g, "&quot;")}">${side}</nav><article class="wk-main"><h3>${cur[1].toUpperCase()}</h3>${cur[2]()}</article></div></section>`;
}
