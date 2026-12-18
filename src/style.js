// Cores grátis da casa e do barco, e bandeira do barco (só aparência).
export const ROOF = [["Telha", "#b4552f"], ["Palha", "#c9a35a"], ["Azul-rio", "#2f6fb3"], ["Verde-mata", "#2f7a4a"], ["Rosa-boto", "#d86a98"], ["Roxo-açaí", "#5b2a6e"]];
export const BOAT = [["Madeira", 0], ["Azul", 190], ["Verde", 90], ["Vermelho", 330], ["Amarelo", 40], ["Roxo", 260]];
export const FLAGS = ["🚩", "🐟", "🌿", "⭐", "🦜"];
const LIM = { roof: ROOF.length, boat: BOAT.length, flag: FLAGS.length };
export const styleOf = (s) => ({ roof: 0, boat: 0, flag: 0, ...(s.style || {}) });
export function setStyle(s, id) {
  const [k, v] = String(id).split("-"), n = Number(v);
  if (!(k in LIM) || !Number.isInteger(n) || n < 0 || n >= LIM[k]) return { ok: false, msg: "Opção inválida." };
  s.style = { ...styleOf(s), [k]: n };
  return { ok: true, msg: "Visual salvo." };
}
export function validateStyle(o) {
  if (!o || typeof o !== "object") return undefined;
  const out = {};
  for (const k of Object.keys(LIM)) { const n = o[k] ?? 0; if (!Number.isInteger(n) || n < 0 || n >= LIM[k]) throw Error("Save inválido: estilo"); out[k] = n; }
  return out;
}
export const pickerHtml = (s, key, list, label) => `<div class="style-pick" role="group" aria-label="${label}"><small>${label}:</small>${list.map((x, i) => `<button class="sw ${styleOf(s)[key] === i ? "on" : ""}" data-action="style:${key}-${i}" title="${Array.isArray(x) ? x[0] : x}" aria-label="${Array.isArray(x) ? x[0] : x}" ${key === "roof" ? `style="background:${x[1]}"` : key === "boat" ? `style="background:hsl(${x[1] || 28},${x[1] ? 60 : 45}%,45%)"` : ""}>${key === "flag" ? x : ""}</button>`).join("")}</div>`;
