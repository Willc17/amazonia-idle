// Botão PT/EN da wiki pública. Usa o mesmo idioma salvo e o mesmo dicionário do jogo.
import { lang, setLang, translateTree, setFishNames, t } from "./i18n.js?v=2.0.0-03a89e73";
import { fishEn } from "./fish-names.js?v=2.0.0-03a89e73";
// Sem escolha salva, fica em português (é a versão que os buscadores indexam).
let saved = null;
try { saved = localStorage.getItem("amazonia-idle-lang"); } catch {}
const en = lang === "en" && saved === "en";
const b = document.createElement("button");
b.className = "lang";
b.type = "button";
b.setAttribute("data-raw", "");
b.textContent = en ? "🌐 PT" : "🌐 EN";
b.setAttribute("aria-label", en ? "Ver em português" : "View in English");
b.onclick = () => { setLang(en ? "pt" : "en"); location.reload(); };
document.querySelector("header .cta")?.before(b);
if (en) {
  document.documentElement.lang = "en";
  setFishNames(new Map(Object.entries(fishEn)));
  translateTree(document.body);
  document.title = document.title.split(" · ").map((x) => fishEn[x] || t(x)).join(" · ");
}
