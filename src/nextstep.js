// Próxima ação do novato: uma só, sempre à vista, com figura e botão. Só lê o estado; quem age é o comando normal.
import { areas } from "./data.js?v=2.0.0-97976ccc";
import { gi } from "./gameicons.js?v=2.0.0-97976ccc";
import { level, capacity } from "./engine.js?v=2.0.0-97976ccc";
import { syncQuests, questView } from "./progress.js?v=2.0.0-97976ccc";
import { loginStatus } from "./retention.js?v=2.0.0-97976ccc";

export const NEXT_MAX = 15; // a partir daqui o jogador já conhece o caminho
export function nextStep(s, now = Date.now(), online = false) {
  const lv = level(s);
  if (lv >= NEXT_MAX) return null;
  if (online && !s.aqua?.starter) return { id: "starter", icon: "team", art: "janela/inicial", text: "Escolha seu peixe", tab: "aqua" };
  if (s.bag.length >= capacity(s) * 0.9) return { id: "bag", icon: "coin", art: "loja/banca", text: "Venda seus peixes", tab: "bag" };
  if (!s.auto) return { id: "fish", icon: "hook", art: "cena/pescar", text: "Comece a pescar", action: "toggle" };
  const qi = syncQuests(structuredClone(s), now).items.findIndex((it) => !it.claimed && questView(s, it).done);
  if (qi >= 0) return { id: "quest", icon: "chest", art: "janela/bau", text: "Pegue seu prêmio", action: "quest:" + qi };
  if (!loginStatus(s, now).claimed) return { id: "login", icon: "chest", art: "janela/bau", text: "Prêmio diário", action: "login" };
  const i = areas.findIndex((a, k) => !s.unlocked.includes(k) && (k < 3 || s.boat));
  if (i < 0) return null;
  const a = areas[i], okLv = lv >= a[1], okGold = s.coins >= a[2];
  const pct = Math.round(Math.min(1, okLv ? s.coins / Math.max(1, a[2]) : s.xp / (35 * (a[1] - 1) ** 2)) * 100);
  return { id: "map", icon: "wave", art: "rio/ato-3", text: okLv && okGold ? "Abra um novo rio" : "Próximo rio", place: a[0], need: okLv ? (okGold ? "" : `🪙 ${Math.floor(s.coins).toLocaleString("pt-BR")}/${a[2].toLocaleString("pt-BR")}`) : `⭐ ${lv}/${a[1]}`, pct, ready: okLv && okGold, tab: "map" };
}
export const nextStepHtml = (n) => `<span class="ns-art" style="background-image:url('assets/art/${n.art}.webp')"></span><span class="ns-txt"><b>${gi(n.icon, 20)} <span>${n.text}</span></b>${n.place ? `<small><span>${n.place}</span>${n.need ? ` · <span>${n.need}</span>` : ""}</small>` : ""}${n.pct < 100 ? `<span class="q-bar"><i style="width:${n.pct}%"></i></span>` : ""}</span><span class="ns-go" aria-hidden="true">➜</span>`;
