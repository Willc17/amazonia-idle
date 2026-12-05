// Eventos com cronômetro, derivados só do relógio: iguais para jogo aberto e ausência.
// Ciclo de 3h: 1h de evento ativo, 2h de intervalo. Quatro eventos em rodízio.
const HOUR = 3600000;
export const EVENT_CYCLE = 3 * HOUR;
export const EVENT_LENGTH = HOUR;
export const worldEvents = [
  { id: "piracema", name: "Maré de XP", text: "+50% XP de captura", xp: 1.5, fragments: 1, size: 1, chance: 0 },
  { id: "cheia", name: "Cheia dos Gigantes", text: "Exemplares 15% maiores", xp: 1, fragments: 1, size: 1.15, chance: 0 },
  { id: "lua", name: "Lua de Fragmentos", text: "Fragmentos ×2", xp: 1, fragments: 2, size: 1, chance: 0 },
  { id: "cardume", name: "Cardume em festa", text: "+6 pontos de chance de captura", xp: 1, fragments: 1, size: 1, chance: 0.06 },
];
const NONE = { id: "", name: "", text: "", xp: 1, fragments: 1, size: 1, chance: 0 };
export function eventAt(now = Date.now()) {
  const slot = Math.floor(now / EVENT_CYCLE),
    start = slot * EVENT_CYCLE,
    active = now - start < EVENT_LENGTH,
    ev = worldEvents[slot % worldEvents.length],
    next = worldEvents[(slot + 1) % worldEvents.length];
  return active
    ? { ...ev, active: true, endsAt: start + EVENT_LENGTH }
    : { ...NONE, active: false, next, startsAt: start + EVENT_CYCLE };
}
export const clock = (ms) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
};
