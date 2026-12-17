// Guerra de território: aos sábados (horário de Manaus) as capturas dos membros contam pontos para a guilda
// no mapa onde pescam. No domingo, a guilda com mais pontos em cada mapa vira dona por uma semana: +10% de ouro ali.
export const TERR_BONUS = 0.1;
const local = (t) => new Date(t - 4 * 3600000);
export const isWarDay = (t) => local(t).getUTCDay() === 6;
export const terrWeek = (t) => { const d = local(t); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - d.getUTCDay())).toISOString().slice(0, 10); };
export function settleTerritory(T, t) {
  const wk = terrWeek(t);
  if (T.week === wk) return false;
  if (T.week) {
    const owners = {};
    for (const [area, by] of Object.entries(T.scores || {})) {
      const best = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
      if (best && best[1] > 0) owners[area] = { guild: best[0], pts: best[1] };
    }
    T.owners = owners;
  }
  T.week = wk;
  T.scores = {};
  return true;
}
export function addTerritory(T, t, guild, area, n) {
  settleTerritory(T, t);
  if (!guild || !(n > 0) || !isWarDay(t) || !Number.isInteger(area)) return 0;
  const a = (T.scores[area] ||= {});
  a[guild] = (a[guild] || 0) + n;
  return n;
}
export const ownsArea = (T, guild, area) => !!guild && T?.owners?.[area]?.guild === guild;
