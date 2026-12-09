// Arte própria dos peixes iniciais: uma ilustração vetorial por fase (Alevino → Juvenil → Adulto → Ancestral → Mega).
// Cada fase muda a forma (tamanho, nadadeiras, padrões, ornamentos), não só a cor. Brilhante troca a paleta.
// Só desenha (SVG em texto): não mexe em estado nem em economia.

const PAL = {
  // [corpo, barriga, nadadeira, detalhe, olho]
  2: { name: "matrinxa", base: ["#b9c6cc", "#eef3f1", "#e2572f", "#2c3a44", "#f5c542"], shiny: ["#f0c6e4", "#fff4fb", "#38c6e8", "#5a2a6e", "#9bf0ff"] },
  9: { name: "traira", base: ["#5d6b3a", "#c9c08a", "#4a5530", "#2a2f1a", "#e8a33a"], shiny: ["#3a5f8a", "#bfe0ff", "#2d4a75", "#122238", "#ffe066"] },
  16: { name: "tamoata", base: ["#6b4f35", "#c7a676", "#4f3826", "#2b1d12", "#e6c35a"], shiny: ["#3f8a6a", "#c8f5dc", "#2f6b52", "#143a2b", "#ffdf6b"] },
};
const LEN = [0.62, 0.76, 0.88, 0.95, 1];

// Desenho de um inicial. id = espécie (2, 9, 16); ph = fase 0–4.
export function starterSvg(id, ph = 0, shiny = false, size = 120) {
  const P = PAL[id];
  if (!P) return "";
  ph = Math.max(0, Math.min(4, ph | 0));
  const [body, belly, fin, dark, eyeC] = shiny ? P.shiny : P.base;
  const k = LEN[ph], cx = 62, cy = 48;
  const L = 82 * k, H = (id === 9 ? 24 : id === 16 ? 28 : 30) * (0.8 + 0.2 * k) * (ph === 0 ? 1.12 : 1);
  const x0 = cx - L / 2, x1 = cx + L / 2;
  const uid = `s${id}${ph}${shiny ? "x" : ""}`;
  const parts = [];

  // Aura (Ancestral dourada, Mega cristalina).
  if (ph >= 3) parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${L * 0.68}" ry="${H * 1.25}" fill="url(#${uid}a)"/>`);

  // Cauda: cresce e se divide nas fases altas.
  const tl = (10 + ph * 4) * k + 6, th = H * (0.55 + ph * 0.07);
  if (ph === 3) parts.push(`<path d="M${x0 - tl * 0.9} ${cy - th * 0.9} q-8 -4 -14 2 M${x0 - tl * 0.9} ${cy + th * 0.9} q-8 4 -14 -2" stroke="${fin}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  parts.push(`<path d="M${x0 + 4} ${cy} L${x0 - tl} ${cy - th} Q${x0 - tl * 0.55} ${cy} ${x0 - tl} ${cy + th} Z" fill="${ph >= 4 ? `url(#${uid}k)` : fin}" stroke="${ph >= 4 ? "#5a5cff" : dark}" stroke-width="1.2"/>`);
  if (ph >= 4) parts.push(`<path d="M${x0 + 2} ${cy} L${x0 - tl * 0.95} ${cy - th * 0.5} M${x0 + 2} ${cy} L${x0 - tl * 0.7} ${cy} M${x0 + 2} ${cy} L${x0 - tl * 0.95} ${cy + th * 0.5}" stroke="#ffffff" stroke-width=".8" opacity=".7"/>`);
  if (ph >= 2) parts.push(`<path d="M${x0 - tl * 0.2} ${cy - th * 0.35} L${x0 - tl * 0.85} ${cy - th * 0.8} M${x0 - tl * 0.2} ${cy + th * 0.35} L${x0 - tl * 0.85} ${cy + th * 0.8}" stroke="${dark}" stroke-width=".8" opacity=".5"/>`);

  // Nadadeira dorsal: de um toco no alevino até uma crista alta.
  const dh = H * (0.25 + ph * 0.13), dx = cx - L * 0.12;
  if (id === 16) {
    parts.push(`<path d="M${dx - 10} ${cy - H * 0.42} L${dx - 2} ${cy - H * 0.42 - dh * 1.1} L${dx + 6} ${cy - H * 0.45} Z" fill="${fin}" stroke="${dark}" stroke-width="1.1"/>`);
  } else {
    parts.push(`<path d="M${dx - L * 0.18} ${cy - H * 0.4} Q${dx} ${cy - H * 0.42 - dh} ${dx + L * 0.16} ${cy - H * 0.44} Z" fill="${fin}" stroke="${dark}" stroke-width="1.1"/>`);
  }
  if (ph >= 3) {
    const sh = ph >= 4 ? dh * 1.45 : dh * 1.15, sx0 = dx - L * 0.24, sx1 = dx + L * 0.2, top = cy - H * 0.44 - sh;
    parts.push(`<path d="M${sx0} ${cy - H * 0.38} Q${sx0 + 4} ${top} ${dx} ${top - 2} Q${sx1 - 2} ${top + sh * 0.25} ${sx1} ${cy - H * 0.44} Z" fill="${ph >= 4 ? `url(#${uid}k)` : fin}" stroke="${ph >= 4 ? "#5a5cff" : dark}" stroke-width="1" opacity="${ph >= 4 ? 0.92 : 1}"/>`);
    for (let i = 1; i < 5; i++) { const rx = sx0 + ((sx1 - sx0) * i) / 5; parts.push(`<path d="M${rx.toFixed(1)} ${cy - H * 0.42} L${(rx + 1).toFixed(1)} ${(top + sh * 0.12 * Math.abs(i - 2.5)).toFixed(1)}" stroke="${ph >= 4 ? "#ffffff" : dark}" stroke-width=".8" opacity="${ph >= 4 ? 0.75 : 0.5}"/>`); }
  }
  if (ph >= 2) parts.push(`<path d="M${x0 + L * 0.16} ${cy - H * 0.36} q3 ${-H * 0.22} 8 -1 Z" fill="${fin}" stroke="${dark}" stroke-width=".8"/>`);

  // Barbatana anal/ventral.
  parts.push(`<path d="M${cx - L * 0.05} ${cy + H * 0.42} L${cx - L * 0.14} ${cy + H * 0.42 + H * (0.18 + ph * 0.06)} L${cx + L * 0.08} ${cy + H * 0.44} Z" fill="${fin}" stroke="${dark}" stroke-width="1"/>`);

  // Corpo.
  const bodyPath = id === 9
    ? `M${x1} ${cy - 2} Q${x1 - 6} ${cy - H * 0.5} ${cx} ${cy - H * 0.5} Q${x0 + 4} ${cy - H * 0.46} ${x0} ${cy} Q${x0 + 4} ${cy + H * 0.46} ${cx} ${cy + H * 0.5} Q${x1 - 4} ${cy + H * 0.5} ${x1} ${cy + 4} Z`
    : `M${x1} ${cy} Q${x1 - L * 0.12} ${cy - H * 0.56} ${cx} ${cy - H * 0.52} Q${x0 + L * 0.12} ${cy - H * 0.48} ${x0} ${cy} Q${x0 + L * 0.12} ${cy + H * 0.48} ${cx} ${cy + H * 0.52} Q${x1 - L * 0.12} ${cy + H * 0.56} ${x1} ${cy} Z`;
  parts.push(`<path d="${bodyPath}" fill="url(#${uid}b)" stroke="${dark}" stroke-width="1.4"/>`);
  parts.push(`<clipPath id="${uid}c"><path d="${bodyPath}"/></clipPath>`);

  // Padrões da espécie (aparecem e se intensificam com a fase).
  const pat = [];
  if (id === 2) {
    pat.push(`<ellipse cx="${cx - L * 0.2}" cy="${cy - 2}" rx="${3 + ph}" ry="${2.4 + ph * 0.6}" fill="${dark}" opacity="${0.35 + ph * 0.12}"/>`);
    if (ph >= 1) pat.push(`<path d="M${x0 + 8} ${cy + 2} Q${cx} ${cy + 5} ${x1 - 10} ${cy}" stroke="${fin}" stroke-width="${1 + ph * 0.5}" fill="none" opacity=".7"/>`);
  } else if (id === 9) {
    for (let i = 0; i < 3 + ph * 2; i++) {
      const px = x0 + 10 + ((i * 37) % 100) / 100 * (L - 22), py = cy - H * 0.25 + ((i * 53) % 100) / 100 * H * 0.45;
      pat.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.6 + (i % 3) * 0.7).toFixed(1)}" fill="${dark}" opacity=".45"/>`);
    }
  } else {
    for (let i = 0; i < 3 + ph; i++) {
      const px = x0 + 12 + i * ((L - 24) / (3 + ph));
      pat.push(`<path d="M${px.toFixed(1)} ${cy - H * 0.5} Q${(px + 4).toFixed(1)} ${cy} ${px.toFixed(1)} ${cy + H * 0.5}" stroke="${dark}" stroke-width="1.1" fill="none" opacity=".45"/>`);
    }
  }
  if (ph >= 2) pat.push(`<path d="M${x0 + 6} ${cy - H * 0.08} L${x1 - 14} ${cy - H * 0.12}" stroke="#ffffff" stroke-width="1" opacity=".35"/>`);
  if (ph >= 3) for (let i = 0; i < 3; i++) pat.push(`<path d="M${cx - 12 + i * 9} ${cy + H * 0.22} l3 -4 l3 4 l-3 4 Z" fill="#ffd86b" opacity=".85"/>`);
  parts.push(`<g clip-path="url(#${uid}c)">${pat.join("")}</g>`);

  // Escudo do tamoatá / borda dourada do ancestral.
  if (ph >= 3) parts.push(`<path d="${bodyPath}" fill="none" stroke="#ffd86b" stroke-width="${ph >= 4 ? 1.2 : 0.9}" opacity=".8"/>`);

  // Nadadeira peitoral.
  const pl = 8 + ph * 2.5;
  parts.push(`<path d="M${cx + L * 0.12} ${cy + 3} Q${cx + L * 0.02} ${cy + 6 + pl * 0.4} ${cx - L * 0.02 - pl * 0.4} ${cy + 4 + pl * 0.55} Q${cx + L * 0.06} ${cy + 4} ${cx + L * 0.12} ${cy + 3} Z" fill="${fin}" stroke="${dark}" stroke-width=".9" opacity=".95"/>`);
  if (ph >= 4) parts.push(crystal(cx - L * 0.02 - pl * 0.4, cy + 6 + pl * 0.55, 5, 2.4));

  // Cabeça: boca (dentes na traíra), bigodes no tamoatá, olho (maior no alevino).
  const ex = x1 - L * 0.16, ey = cy - H * 0.14, er = (ph === 0 ? 5.2 : 4.4 - ph * 0.15) * (0.85 + 0.15 * k);
  if (id === 9) {
    parts.push(`<path d="M${x1 - 1} ${cy} L${x1 - 11} ${cy + 1.5}" stroke="${dark}" stroke-width="1.4"/>`);
    if (ph >= 1) for (let i = 0; i < 2 + ph; i++) parts.push(`<path d="M${x1 - 3 - i * 2.4} ${cy + 0.2} l1 2.2 l1 -2.2 Z" fill="#fff"/>`);
  } else parts.push(`<path d="M${x1} ${cy + 1} q-4 2 -7 1" stroke="${dark}" stroke-width="1.2" fill="none"/>`);
  if (id === 16) {
    const bl = 6 + ph * 2.5;
    parts.push(`<path d="M${x1 - 3} ${cy + 3} q${-bl * 0.2} ${bl * 0.6} ${-bl * 0.1} ${bl}" stroke="${dark}" stroke-width="1" fill="none"/><path d="M${x1 - 6} ${cy + 3} q${-bl * 0.4} ${bl * 0.5} ${-bl * 0.6} ${bl * 0.85}" stroke="${dark}" stroke-width="1" fill="none"/>`);
  }
  parts.push(`<circle cx="${ex}" cy="${ey}" r="${er}" fill="#fff" stroke="${dark}" stroke-width="1"/><circle cx="${ex + er * 0.25}" cy="${ey}" r="${er * 0.58}" fill="${ph >= 4 ? "#ff6bd6" : eyeC}"/><circle cx="${ex + er * 0.35}" cy="${ey}" r="${er * 0.3}" fill="#111"/><circle cx="${ex + er * 0.05}" cy="${ey - er * 0.35}" r="${er * 0.22}" fill="#fff"/>`);
  // Ancestral e Mega: marca na testa / coroa de cristal.
  if (ph === 3) parts.push(`<path d="M${ex - 6} ${ey - er - 2} l3 -5 l3 5 Z" fill="#ffd86b" stroke="${dark}" stroke-width=".6"/>`);
  if (ph >= 4) parts.push(`<path d="M${ex - 9} ${ey - er + 1} q5 -6 12 -3 l-4 5 Z" fill="url(#${uid}k)" stroke="#5a5cff" stroke-width=".7"/>`);

  // Brilhante: cintilações.
  if (shiny) parts.push(`<g fill="#fff8c4">${[[cx - L * 0.3, cy - H * 0.7], [cx + L * 0.35, cy - H * 0.55], [cx + L * 0.05, cy + H * 0.75]].map(([x, y]) => `<path d="M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z"/>`).join("")}</g>`);

  const aura = ph >= 4 ? [shiny ? "#fff3a8" : "#ff7ce0", "#7c8cff"] : ["#ffd86b", "#ffb020"];
  const defs = `<defs><linearGradient id="${uid}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body}"/><stop offset=".62" stop-color="${body}"/><stop offset="1" stop-color="${belly}"/></linearGradient>
<linearGradient id="${uid}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shiny ? "#fff6b0" : "#9ff3ff"}"/><stop offset=".5" stop-color="${shiny ? "#ffb3ec" : "#b49cff"}"/><stop offset="1" stop-color="${shiny ? "#9ff3ff" : "#ff7ce0"}"/></linearGradient>
<radialGradient id="${uid}a"><stop offset="0" stop-color="${aura[0]}" stop-opacity=".55"/><stop offset=".7" stop-color="${aura[1]}" stop-opacity=".18"/><stop offset="1" stop-color="${aura[1]}" stop-opacity="0"/></radialGradient></defs>`;
  return `<svg class="starter-art ph${ph}${shiny ? " shiny-art" : ""}" viewBox="0 0 124 90" width="${size}" height="${Math.round(size * 0.73)}" role="img" aria-label="peixe inicial, fase ${ph + 1}">${defs}${parts.join("")}</svg>`;
}

// Cristal (Mega): losango alongado com brilho.
function crystal(x, y, s, rot) {
  const a = (rot * 180) / Math.PI;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><path d="M0 ${-s} L${s * 0.42} 0 L0 ${s * 0.75} L${-s * 0.42} 0 Z" fill="#9ff3ff" stroke="#5a5cff" stroke-width=".7"/><path d="M0 ${-s} L${s * 0.16} 0 L0 ${s * 0.75}" fill="#ffffff" opacity=".55"/></g>`;
}

export const hasStarterArt = (id) => !!PAL[id];
