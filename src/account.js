// Regras de conta compartilhadas por cliente e servidor (o servidor é quem decide).
export const MIN_AGE = 13; // abaixo disso, sem conta online (LGPD/ECA: dados de criança exigem consentimento dos pais)
export const ADULT_AGE = 18; // abaixo disso, compras ficam bloqueadas
export const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/;
export const validEmail = (e) => typeof e === "string" && e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
// Nomes reservados e ofensivos (PT/EN). Compara sem acentos, pontos, sublinhados e com troca de números por letras.
const RESERVED = ["admin", "adm", "moderador", "mod", "suporte", "support", "staff", "planetfish", "oficial", "official", "sistema", "system", "root"];
const BAD = ["porra", "caralh", "buceta", "boceta", "xoxota", "piroca", "cacete", "foder", "fode", "foda", "fuder", "puta", "putinha", "viad", "bicha", "traveco", "cuzao", "arrombad", "otario", "babaca", "vagabund", "merda", "bosta", "punheta", "crioulo", "nazi", "hitler", "estupr", "pedofil", "fuck", "shit", "bitch", "cunt", "pussy", "nigg", "faggot", "whore", "slut", "retard", "porn", "sexo", "xvideo"];
export function normName(u) {
  return String(u || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[0134578@$]/g, (c) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s" })[c])
    .replace(/[^a-z]/g, "");
}
export function blockedName(u) {
  const n = normName(u);
  return RESERVED.includes(n) || RESERVED.some((r) => r.length > 4 && n.startsWith(r)) || BAD.some((b) => n.includes(b));
}
export const validUsername = (u) => typeof u === "string" && USERNAME_RE.test(u) && !/^[._]|[._]$|\.\./.test(u) && !blockedName(u);
export function validPassword(p) {
  if (typeof p !== "string" || p.length < 8 || p.length > 200) return "senha precisa de 8 a 200 caracteres";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return "senha precisa de letras e números";
  return "";
}
// Data de nascimento "AAAA-MM-DD" → idade em anos completos (null se inválida ou no futuro).
export function ageFrom(birth, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(birth || ""));
  if (!m) return null;
  const [y, mo, d] = [+m[1], +m[2], +m[3]],
    dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d || y < 1900) return null;
  const n = new Date(now);
  let age = n.getUTCFullYear() - y;
  if (n.getUTCMonth() + 1 < mo || (n.getUTCMonth() + 1 === mo && n.getUTCDate() < d)) age--;
  return age < 0 ? null : age;
}
// Chat: troca palavrões (mesma lista dos nomes) por asteriscos; links viram texto inerte.
export function censor(text) {
  let t = String(text || "").replace(/[\u0000-\u001f<>]/g, "").slice(0, 200);
  t = t.replace(/\S+/g, (w) => (BAD.some((b) => normName(w).includes(b)) ? "*".repeat(Math.min(8, w.length)) : w));
  return t.replace(/https?:\/\//gi, "").trim();
}
