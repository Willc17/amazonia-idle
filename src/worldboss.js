// Chefe do servidor: a Piraíba Ancestral aparece 3× ao dia (12h, 18h e 21h de Manaus) por 30 minutos.
// Todos atacam juntos; ao fim, os 3 que mais causaram dano levam o baú e quem participou ganha um prêmio.
export const WB_HOURS = [12, 18, 21], WB_MS = 30 * 60000, WB_HP = 400_000, WB_CD = 60000;
export const WB_TOP = [{ coins: 300000, gems: 100 }, { coins: 200000, gems: 60 }, { coins: 100000, gems: 30 }], WB_ALL = { coins: 20000, gems: 5 };
const OFF = 4 * 3600000;
export function wbWindow(t) {
  const d = new Date(t - OFF), base = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + OFF;
  for (const h of WB_HOURS) { const st = base + h * 3600000; if (t >= st && t < st + WB_MS) return { key: st, start: st, end: st + WB_MS, live: true }; }
  const next = [...WB_HOURS.map((h) => base + h * 3600000), base + 864e5 + WB_HOURS[0] * 3600000].find((x) => x > t);
  return { key: null, start: next, end: next + WB_MS, live: false };
}
