// Profissões ribeirinhas: uma ativa por vez, sobe de nível só com capturas feitas com o jogo aberto.
export const JOBS = [
  { id: "redeiro", name: "Redeiro", icon: "🕸️", text: "Tece redes: ganha fibra extra." , mat: "fibra" },
  { id: "canoeiro", name: "Construtor de canoa", icon: "🛶", text: "Trabalha a madeira: ganha madeira extra.", mat: "madeira" },
  { id: "defumador", name: "Defumador", icon: "🔥", text: "Peixe defumado vale mais: +1% de valor por nível." },
  { id: "isqueiro", name: "Isqueiro", icon: "🪱", text: "Prepara iscas: ganha iscas extras." },
];
export const JOB_MAX = 10;
export const jobLevel = (xp) => Math.min(JOB_MAX, Math.floor(Math.sqrt((xp || 0) / 20)));
export const jobXpFor = (lv) => 20 * lv * lv;
export function setJob(s, id) {
  if (!JOBS.some((j) => j.id === id)) return { ok: false, msg: "Profissão inválida." };
  s.job = id; s.jobs ||= {};
  return { ok: true, msg: "Profissão escolhida: " + JOBS.find((j) => j.id === id).name + "." };
}
export const valueBonus = (s) => (s.job === "defumador" ? 1 + 0.01 * jobLevel(s.jobs?.defumador) : 1);
// Chamado a cada captura com o jogo aberto. Recompensa a cada N capturas (N cai com o nível), sem usar RNG.
export function workJob(s) {
  const j = JOBS.find((x) => x.id === s.job);
  if (!j) return null;
  s.jobs ||= {};
  const xp = (s.jobs[j.id] = (s.jobs[j.id] || 0) + 1), lv = jobLevel(xp), every = Math.max(4, 20 - lv * 1.5 | 0);
  if (lv < 1 || xp % every) return null;
  if (j.mat && s.materials) { s.materials[j.mat] = (s.materials[j.mat] || 0) + 1; return j.mat; }
  if (j.id === "isqueiro") { s.baitStock = (s.baitStock || 0) + 1; return "isca"; }
  return null;
}
export function validateJobs(o, s) {
  if (o.job !== undefined && o.job !== null && o.job !== "") { if (!JOBS.some((j) => j.id === o.job)) throw Error("Save inválido: profissão"); s.job = o.job; }
  if (o.jobs !== undefined) {
    if (!o.jobs || typeof o.jobs !== "object") throw Error("Save inválido: profissões");
    s.jobs = {};
    for (const [k, v] of Object.entries(o.jobs)) { if (!JOBS.some((j) => j.id === k) || !Number.isSafeInteger(v) || v < 0 || v > 1e9) throw Error("Save inválido: profissões"); s.jobs[k] = v; }
  }
}
