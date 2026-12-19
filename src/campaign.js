// Campanha "Rio Abaixo": 8 atos da nascente à foz. Cada ato tem história curta, uma meta
// medida no próprio save e um prêmio resgatado uma vez, em ordem. O último ato fecha a história contra a mancha de óleo.
const lvl = (s) => 1 + Math.floor(Math.sqrt((s.xp || 0) / 35));
const bossTiers = (s) => Object.values(s.activities?.bosses || {}).reduce((n, b) => n + (b?.tier || 0), 0);
export const ACTS = [
  { id: 1, title: "A nascente", who: "Dona Iracema, rezadeira", story: "Na nascente a água é limpa e conta segredos. Aprenda a ouvir: pesque os primeiros peixes.", goal: "Pegue 25 peixes", need: 25, value: (s) => s.caught || 0, reward: { coins: 2000, gems: 10 } },
  { id: 2, title: "O igarapé", who: "Seu Raimundo, canoeiro", story: "O igarapé é estreito e cheio de vida. Conheça quem mora nele.", goal: "Registre 15 espécies", need: 15, value: (s) => Object.keys(s.records || {}).length, reward: { coins: 5000, gems: 15 } },
  { id: 3, title: "A primeira viagem", who: "Seu Raimundo, canoeiro", story: "Rio abaixo há outras águas. Abra caminhos novos.", goal: "Desbloqueie 4 pontos", need: 4, value: (s) => (s.unlocked || []).length, reward: { coins: 12000, gems: 20 } },
  { id: 4, title: "A vila flutuante", who: "Dona Socorro, peixeira", story: "Na vila flutuante todo mundo conhece um bom pescador pelo nome. Ganhe o seu.", goal: "Chegue ao nível 20", need: 20, value: lvl, reward: { coins: 25000, gems: 30 } },
  { id: 5, title: "O brilho do fundo", who: "Professor Tomé, biólogo", story: "Dizem que no fundo do rio alguns peixes brilham como ouro. Prove que é verdade.", goal: "Pegue 3 peixes dourados", need: 3, value: (s) => (s.activities?.golden || []).length, reward: { coins: 40000, gems: 40 } },
  { id: 6, title: "O guardião do encontro das águas", who: "Dona Iracema, rezadeira", story: "Onde a água preta encontra a barrenta mora um gigante. Ele só respeita quem o enfrenta.", goal: "Vença 1 chefe de região", need: 1, value: bossTiers, reward: { coins: 70000, gems: 60 } },
  { id: 7, title: "A cheia grande", who: "Professor Tomé, biólogo", story: "A cheia espalhou os peixes pela mata. Registre o máximo que puder antes que a água baixe.", goal: "Registre 120 espécies", need: 120, value: (s) => Object.keys(s.records || {}).length, reward: { coins: 120000, gems: 90 } },
  { id: 8, title: "A foz e a mancha de óleo", who: "Todos da vila", story: "Uma mancha de óleo desce o rio. A vila inteira vai à luta: limpe a água pescando e vencendo os guardiões.", goal: "Vença 4 chefes de região", need: 4, value: bossTiers, reward: { coins: 250000, gems: 200, title: "Guardião do Rio Abaixo" } },
];
export const FACES = { "Dona Iracema": "iracema", "Seu Raimundo": "raimundo", "Dona Socorro": "socorro", "Professor Tomé": "tome" };
export const faceOf = (who) => FACES[String(who).split(",")[0]] || "";
export const campaignDone = (s) => Math.max(0, Math.min(ACTS.length, s.campaign | 0));
export function campaignView(s) {
  const done = campaignDone(s), cur = ACTS[done] || null;
  return { done, total: ACTS.length, cur, have: cur ? Math.min(cur.need, cur.value(s)) : 0, ready: !!cur && cur.value(s) >= cur.need };
}
export function claimAct(s) {
  const v = campaignView(s);
  if (!v.cur) return { ok: false, msg: "Você já chegou à foz. Campanha completa!" };
  if (!v.ready) return { ok: false, msg: `Falta: ${v.cur.goal} (${v.have}/${v.cur.need}).` };
  s.coins += v.cur.reward.coins;
  if (s.wallet) s.wallet.gems += v.cur.reward.gems;
  s.campaign = v.done + 1;
  return { ok: true, msg: `Ato ${v.cur.id} concluído: +${v.cur.reward.coins.toLocaleString("pt-BR")} ouro, +${v.cur.reward.gems} pérolas${v.cur.reward.title ? ` e o título "${v.cur.reward.title}"` : ""}!` };
}
