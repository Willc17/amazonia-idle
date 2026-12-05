// Regras de conta compartilhadas por cliente e servidor (o servidor é quem decide).
export const MIN_AGE = 13; // abaixo disso, sem conta online (LGPD/ECA: dados de criança exigem consentimento dos pais)
export const ADULT_AGE = 18; // abaixo disso, compras ficam bloqueadas
export const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/;
export const validEmail = (e) => typeof e === "string" && e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
export const validUsername = (u) => typeof u === "string" && USERNAME_RE.test(u) && !/^[._]|[._]$|\.\./.test(u);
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
