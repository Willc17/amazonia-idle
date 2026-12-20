// Figurinhas do chat: viajam como texto ":oi:" (nada muda no servidor) e viram imagem só quando são a mensagem inteira.
export const STICKERS = { oi: "Oi", rindo: "Rindo", amei: "Amei", top: "Top", uau: "Uau", festa: "Festa", triste: "Triste", bravo: "Bravo" };
const img = (k) => `<img class="stk" src="assets/art/figurinha/${k}.webp" alt="${STICKERS[k]}" width="72" height="72" loading="lazy">`;
export function stickerOf(text) {
  const k = /^:([a-z]+):$/.exec(String(text ?? "").trim())?.[1];
  return k && Object.hasOwn(STICKERS, k) ? k : "";
}
export const stickerOr = (text, html) => { const k = stickerOf(text); return k ? img(k) : html; };
export const stickerBar = (attr) => `<div class="stk-bar">${Object.entries(STICKERS).map(([k, n]) => `<button type="button" ${attr}${k}" title="${n}" aria-label="Figurinha: ${n}"><img src="assets/art/figurinha/${k}.webp" alt="" width="40" height="40" loading="lazy"></button>`).join("")}</div>`;
