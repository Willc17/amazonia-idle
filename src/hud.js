import { eventAt, clock } from "./events.js?v=2.0.0-97976ccc";
import { seasonAt } from "./seasons.js?v=2.0.0-97976ccc";

// Regional indicators become portable ISO-style text badges, not platform emoji.
export function countryCode(flag) {
  const points = [...String(flag)].map(c => c.codePointAt(0));
  return points.length === 2 && points.every(p => p >= 0x1f1e6 && p <= 0x1f1ff)
    ? points.map(p => String.fromCharCode(p - 0x1f1e6 + 65)).join("") : "—";
}
export function countryBadge(place) {
  return `<span class="country-code" aria-hidden="true">${countryCode(place.flag)}</span>`;
}
export function eventPresentation(now, tr = x => x) {
  const event = eventAt(now), season = seasonAt(now);
  const name = tr(event.active ? event.name : event.next.name);
  const remaining = clock((event.active ? event.endsAt : event.startsAt) - now);
  return {
    active: event.active,
    season: !!season,
    label: `${event.active ? "✦" : "◷"} ${name} · ${remaining}`,
    title: event.active ? tr("Evento em andamento") : tr("Próximo evento"),
    details: [
      event.active ? `${name} · ${tr(event.text)} · ${tr("Termina em")} ${remaining}`
        : `${tr("Próximo evento")}: ${name} · ${tr("Começa em")} ${remaining}`,
      ...(season ? [`${tr("Evento sazonal")}: ${tr(season.name)} · ${tr(season.text)}`] : []),
    ],
  };
}
