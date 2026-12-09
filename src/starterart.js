// Arte de evolução dos peixes companheiros: uma ilustração vetorial por espécie e por fase
// (Alevino → Juvenil → Adulto → Ancestral → Mega), mais a versão brilhante.
// A forma vem da família do peixe (bagre, enguia, arraia, disco, piranha, tubarão, baiacu, linguado, comum);
// as cores vêm do elemento + a própria espécie. Determinístico: a mesma espécie sempre sai igual.
// Só desenha (SVG em texto): não mexe em estado nem em economia.
import { fish } from "./data.js";
import { fishElement } from "./companions.js";

// Paletas fixas dos 3 iniciais: [corpo, barriga, nadadeira, detalhe, olho]
const STARTER = {
  2: { fam: "fusi", base: ["#b9c6cc", "#eef3f1", "#e2572f", "#2c3a44", "#f5c542"], shiny: ["#f0c6e4", "#fff4fb", "#38c6e8", "#5a2a6e", "#9bf0ff"], pat: "spot1" },
  9: { fam: "pike", base: ["#5d6b3a", "#c9c08a", "#4a5530", "#2a2f1a", "#e8a33a"], shiny: ["#3a5f8a", "#bfe0ff", "#2d4a75", "#122238", "#ffe066"], pat: "spots" },
  16: { fam: "cat", armor: true, base: ["#6b4f35", "#c7a676", "#4f3826", "#2b1d12", "#e6c35a"], shiny: ["#3f8a6a", "#c8f5dc", "#2f6b52", "#143a2b", "#ffdf6b"], pat: "bars" },
};
const FAMILIES = [
  ["ray", /arraia|\braia\b|raia-|stingray|\bray\b|skate|manta/i],
  ["eel", /mu[cç]um|enguia|poraqu|sarap[oó]|tuvira|peixe-faca|knifefish|gymnot|lampre|moray|moreia|\beel\b|peixe-agulha|needlefish|pipefish/i],
  ["shark", /tubar|ca[cç][aã]o\b|shark|dogfish/i],
  ["puffer", /baiacu|puffer|cangulo|peixe-porco|trunkfish|boxfish|peixe-cofre|porcupine|triggerfish/i],
  ["flat", /linguado|solha|flounder|\bsole\b|halibut|turbot/i],
  ["cat", /bagre|mandi|cascudo|pintado|surubim|sorubim|\bja[uú]\b|pira[ií]ba|catfish|tamoat|cachara|dourada\b|piramutaba|corydora|acari|pleco|loricar|barbado|jundi[aá]|cuiu|siluro|bagrinho|candiru/i],
  ["pira", /piranha|pacu|tambaqui|pirapitinga|pirambeba|serrasalm/i],
  ["deep", /acar[aá]|disco\b|discus|bandeira|angel|anjo|borboleta|butterfly|cichl|ci[cç]l[ií]|oscar|tucunar|pomfret|enxada|spadefish|peixe-lua|sunfish|paru\b|frade/i],
  ["pike", /tra[ií]ra|barracuda|bicuda|pike|peixe-espada|\bgar\b|agulh[aã]o/i],
];
const ARMORED = /cascudo|acari|pleco|loricar|corydora|tamoat|caborja/i;
const TOOTHY = /piranha|tra[ií]ra|barracuda|bicuda|cachorra|peixe-cachorro|tubar|shark|moreia|moray|pirambeba|dentu/i;
// Matiz de cada elemento (Correnteza, Lama, Coral, Abissal, Gelo, Tropical).
const ELEMENT_HUE = [205, 68, 14, 268, 188, 115];
const LEN = [0.62, 0.76, 0.88, 0.95, 1];

const hash = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const hsl = (h, s, l) => `hsl(${(((h % 360) + 360) % 360).toFixed(0)} ${Math.max(0, Math.min(100, s)).toFixed(0)}% ${Math.max(0, Math.min(100, l)).toFixed(0)}%)`;

const specCache = new Map();
export function specOf(id) {
  if (specCache.has(id)) return specCache.get(id);
  const f = fish[id];
  let spec = null;
  if (STARTER[id]) spec = { ...STARTER[id], teeth: id === 9 };
  else if (f) {
    const name = f.name || "", h = hash("arte|" + id + "|" + name);
    const fam = (FAMILIES.find(([, r]) => r.test(name)) || ["fusi"])[0];
    const el = fishElement(id), rar = f.rarity || 1;
    const hue = ELEMENT_HUE[el] + ((h % 51) - 25), sat = 28 + rar * 8 + ((h >>> 6) % 14);
    const lit = el === 3 ? 36 : el === 4 ? 64 : 48 + ((h >>> 10) % 12) - 6;
    const fh = hue + [0, 180, 30, -40, 150][(h >>> 14) % 5];
    const mk = (H, S) => [hsl(H, S, lit), hsl(H + 8, S * 0.45, Math.min(92, lit + 30)), hsl(fh + (H - hue), S + 15, Math.max(40, lit - 4)), hsl(H, S * 0.7, Math.max(10, lit - 30)), hsl(45 + (h % 30), 85, 60)];
    spec = {
      fam, armor: ARMORED.test(name), teeth: TOOTHY.test(name),
      base: mk(hue, sat), shiny: mk(hue + 150, Math.min(85, sat + 25)),
      pat: ["plain", "spots", "stripes", "bars", "saddle", "spot1"][(h >>> 18) % 6],
      hj: 0.9 + ((h >>> 21) % 21) / 100,
    };
  }
  specCache.set(id, spec);
  return spec;
}
export const hasStarterArt = (id) => !!specOf(id);

// Desenho de um peixe na fase ph (0–4). Mantém o nome antigo por compatibilidade.
export function starterSvg(id, ph = 0, shiny = false, size = 120) {
  const S = specOf(id);
  if (!S) return "";
  ph = Math.max(0, Math.min(4, ph | 0));
  const [body, belly, fin, dark, eyeC] = shiny ? S.shiny : S.base;
  const fam = S.fam, k = LEN[ph], cx = 62, cy = 48, uid = `f${id}p${ph}${shiny ? "x" : ""}`;
  const parts = [], defs = [];
  const aura = ph >= 4 ? [shiny ? "#fff3a8" : "#ff7ce0", "#7c8cff"] : ["#ffd86b", "#ffb020"];
  defs.push(`<linearGradient id="${uid}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body}"/><stop offset=".62" stop-color="${body}"/><stop offset="1" stop-color="${belly}"/></linearGradient>`,
    `<linearGradient id="${uid}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shiny ? "#fff6b0" : "#9ff3ff"}"/><stop offset=".5" stop-color="${shiny ? "#ffb3ec" : "#b49cff"}"/><stop offset="1" stop-color="${shiny ? "#9ff3ff" : "#ff7ce0"}"/></linearGradient>`,
    `<radialGradient id="${uid}a"><stop offset="0" stop-color="${aura[0]}" stop-opacity=".55"/><stop offset=".7" stop-color="${aura[1]}" stop-opacity=".18"/><stop offset="1" stop-color="${aura[1]}" stop-opacity="0"/></radialGradient>`);
  const crystalFill = `url(#${uid}k)`, megaStroke = "#5a5cff";
  const finFill = (mega) => (mega ? crystalFill : fin), finStroke = (mega) => (mega ? megaStroke : dark);
  const wrap = (inner) => `<svg class="starter-art ph${ph}${shiny ? " shiny-art" : ""}" viewBox="0 0 124 90" width="${size}" height="${Math.round(size * 0.73)}" role="img" aria-label="${String(fish[id]?.name || "peixe").replace(/[<>"&]/g, "")}, fase ${ph + 1}"><defs>${defs.join("")}</defs>${inner}</svg>`;

  // Arraia: vista de cima (disco + cauda chicote).
  if (fam === "ray") {
    const R = 30 * k + 6, out = [], tail = 22 + ph * 6;
    if (ph >= 3) out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${R * 1.6}" ry="${R * 1.2}" fill="url(#${uid}a)"/>`);
    out.push(`<path d="M${cx - R * 0.7} ${cy} Q${cx - R - tail * 0.5} ${cy + 4} ${cx - R - tail} ${cy - 2}" stroke="${ph >= 4 ? megaStroke : dark}" stroke-width="${2 + ph * 0.4}" fill="none" stroke-linecap="round"/>`);
    if (ph >= 2) out.push(`<path d="M${cx - R - tail * 0.55} ${cy + 1} l-4 -4 l1 5 Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width=".7"/>`);
    const disc = `M${cx + R * 0.95} ${cy} Q${cx + R * 0.6} ${cy - R * 0.95} ${cx - R * 0.1} ${cy - R * 1.05} Q${cx - R * 0.85} ${cy - R * 0.7} ${cx - R * 0.8} ${cy} Q${cx - R * 0.85} ${cy + R * 0.7} ${cx - R * 0.1} ${cy + R * 1.05} Q${cx + R * 0.6} ${cy + R * 0.95} ${cx + R * 0.95} ${cy} Z`;
    out.push(`<path d="${disc}" fill="url(#${uid}b)" stroke="${ph >= 3 ? "#ffd86b" : dark}" stroke-width="1.4"/>`);
    defs.push(`<clipPath id="${uid}c"><path d="${disc}"/></clipPath>`);
    const sp = [];
    for (let i = 0; i < 4 + ph * 3; i++) sp.push(`<circle cx="${(cx - R * 0.6 + (((i * 41) % 100) / 100) * R * 1.4).toFixed(1)}" cy="${(cy - R * 0.8 + (((i * 67) % 100) / 100) * R * 1.6).toFixed(1)}" r="${(1.4 + (i % 3) * 0.7).toFixed(1)}" fill="${ph >= 4 ? "#9ff3ff" : dark}" opacity=".5"/>`);
    if (ph >= 4) sp.push(`<path d="M${cx - R * 0.6} ${cy - R * 0.9} Q${cx} ${cy} ${cx - R * 0.6} ${cy + R * 0.9}" stroke="${crystalFill}" stroke-width="3" fill="none" opacity=".8"/>`);
    out.push(`<g clip-path="url(#${uid}c)">${sp.join("")}</g>`);
    const er = 3 + (ph === 0 ? 1 : 0);
    for (const s of [-1, 1]) out.push(`<circle cx="${cx + R * 0.35}" cy="${cy + s * R * 0.22}" r="${er}" fill="#fff" stroke="${dark}"/><circle cx="${cx + R * 0.38}" cy="${cy + s * R * 0.22}" r="1.6" fill="${ph >= 4 ? "#ff6bd6" : "#111"}"/>`);
    if (shiny) out.push(sparkles(cx, cy, R * 2, R * 1.4));
    return wrap(out.join(""));
  }

  // Proporções por família.
  const ratio = { fusi: 0.36, pike: 0.27, cat: 0.3, pira: 0.58, deep: 0.66, eel: 0.15, shark: 0.3, puffer: 0.72, flat: 0.5 }[fam] * (S.hj || 1);
  const L = (fam === "eel" ? 100 : fam === "puffer" ? 66 : 84) * k;
  // A altura cresce pouco; o comprimento é que mais cresce entre as fases (como nos iniciais).
  const H = (fam === "eel" ? L : 84) * ratio * (fam === "eel" ? 1 : 0.8 + 0.2 * k) * (ph === 0 ? 1.12 : 1), Hm = Math.max(H, 14);
  const x0 = cx - L / 2, x1 = cx + L / 2;

  if (ph >= 3) parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${L * 0.68}" ry="${Math.max(H, 20) * 1.25}" fill="url(#${uid}a)"/>`);

  // ---- Cauda ----
  const tl = (10 + ph * 4) * k + 6, th = Hm * (fam === "deep" || fam === "pira" ? 0.42 : 0.55) + ph * 1.6;
  if (fam === "eel") {
    parts.push(`<path d="M${x0 + 6} ${cy - H * 0.3} Q${x0 - 6} ${cy} ${x0 - 10 - ph * 2} ${cy + 2} Q${x0 - 4} ${cy + 4} ${x0 + 6} ${cy + H * 0.3} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1"/>`);
  } else if (fam === "shark") {
    parts.push(`<path d="M${x0 + 4} ${cy - 2} L${x0 - tl} ${cy - th * 1.3} L${x0 - tl * 0.55} ${cy} L${x0 - tl * 0.8} ${cy + th * 0.7} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1.2"/>`);
  } else {
    if (ph === 3) parts.push(`<path d="M${x0 - tl * 0.9} ${cy - th * 0.9} q-8 -4 -14 2 M${x0 - tl * 0.9} ${cy + th * 0.9} q-8 4 -14 -2" stroke="${fin}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
    const fork = fam === "cat" || fam === "puffer" || fam === "flat" ? 0.85 : 0.55;
    parts.push(`<path d="M${x0 + 4} ${cy} L${x0 - tl} ${cy - th} Q${x0 - tl * fork} ${cy} ${x0 - tl} ${cy + th} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1.2"/>`);
    if (ph >= 2) parts.push(`<path d="M${x0 + 2} ${cy} L${x0 - tl * 0.9} ${cy - th * 0.55} M${x0 + 2} ${cy} L${x0 - tl * 0.9} ${cy + th * 0.55}" stroke="${ph >= 4 ? "#fff" : dark}" stroke-width=".8" opacity="${ph >= 4 ? 0.7 : 0.45}"/>`);
  }

  // ---- Dorsal e anal ----
  const dh = Hm * (0.25 + ph * 0.13), dx = cx - L * 0.12;
  if (fam === "eel" || fam === "flat") {
    const fh = 3 + ph * 1.6;
    parts.push(`<path d="M${x0 + 4} ${cy - H * 0.42} Q${cx} ${cy - H * 0.5 - fh * 2} ${x1 - L * 0.22} ${cy - H * 0.45} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width=".9" opacity=".95"/>`,
      `<path d="M${x0 + 4} ${cy + H * 0.42} Q${cx} ${cy + H * 0.5 + fh * 2} ${x1 - L * 0.3} ${cy + H * 0.45} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width=".9" opacity=".95"/>`);
  } else if (fam === "shark") {
    const sh = dh * (1.3 + ph * 0.15);
    parts.push(`<path d="M${dx - 10} ${cy - H * 0.45} L${dx - 2} ${cy - H * 0.45 - sh} L${dx + 9} ${cy - H * 0.46} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1.1"/>`);
  } else if (fam === "deep" || fam === "pira") {
    const v = dh * (fam === "deep" ? 1.1 : 0.7);
    parts.push(`<path d="M${cx - L * 0.32} ${cy - H * 0.4} Q${cx - L * 0.1} ${cy - H * 0.5 - v} ${cx + L * 0.22} ${cy - H * 0.42} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1"/>`,
      `<path d="M${cx - L * 0.3} ${cy + H * 0.4} Q${cx - L * 0.12} ${cy + H * 0.5 + v * 0.9} ${cx + L * 0.12} ${cy + H * 0.42} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1"/>`);
  } else if (fam === "cat") {
    parts.push(`<path d="M${dx - 10} ${cy - H * 0.42} L${dx - 2} ${cy - H * 0.42 - dh * 1.1} L${dx + 6} ${cy - H * 0.45} Z" fill="${fin}" stroke="${dark}" stroke-width="1.1"/>`);
  } else if (fam === "puffer") {
    parts.push(`<path d="M${x0 + L * 0.18} ${cy - H * 0.38} q4 ${-6 - ph * 2} 12 -2 Z" fill="${fin}" stroke="${dark}" stroke-width=".9"/>`);
  } else {
    parts.push(`<path d="M${dx - L * 0.18} ${cy - H * 0.4} Q${dx} ${cy - H * 0.42 - dh} ${dx + L * 0.16} ${cy - H * 0.44} Z" fill="${fin}" stroke="${dark}" stroke-width="1.1"/>`);
  }
  // Crista do Ancestral / vela de cristal da Mega.
  if (ph >= 3 && !["eel", "flat", "puffer", "deep"].includes(fam)) {
    const sh = ph >= 4 ? dh * 1.45 : dh * 1.15, sx0 = dx - L * 0.24, sx1 = dx + L * 0.2, top = cy - H * 0.44 - sh;
    parts.push(`<path d="M${sx0} ${cy - H * 0.38} Q${sx0 + 4} ${top} ${dx} ${top - 2} Q${sx1 - 2} ${top + sh * 0.25} ${sx1} ${cy - H * 0.44} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width="1" opacity="${ph >= 4 ? 0.92 : 1}"/>`);
    for (let i = 1; i < 5; i++) { const rx = sx0 + ((sx1 - sx0) * i) / 5; parts.push(`<path d="M${rx.toFixed(1)} ${cy - H * 0.42} L${(rx + 1).toFixed(1)} ${(top + sh * 0.12 * Math.abs(i - 2.5)).toFixed(1)}" stroke="${ph >= 4 ? "#fff" : dark}" stroke-width=".8" opacity="${ph >= 4 ? 0.75 : 0.5}"/>`); }
  }
  if (ph >= 2 && ["fusi", "pike", "cat", "pira"].includes(fam)) parts.push(`<path d="M${x0 + L * 0.16} ${cy - H * 0.36} q3 ${-Hm * 0.22} 8 -1 Z" fill="${fin}" stroke="${dark}" stroke-width=".8"/>`);
  if (!["eel", "flat", "deep", "pira"].includes(fam)) parts.push(`<path d="M${cx - L * 0.05} ${cy + H * 0.42} L${cx - L * 0.14} ${cy + H * 0.42 + Hm * (0.18 + ph * 0.06)} L${cx + L * 0.08} ${cy + H * 0.44} Z" fill="${fin}" stroke="${dark}" stroke-width="1"/>`);

  // ---- Corpo ----
  const blunt = fam === "cat" ? 0.04 : fam === "puffer" ? 0.2 : fam === "pira" ? 0.16 : fam === "pike" || fam === "shark" ? -0.04 : 0.12;
  const bodyPath = fam === "eel"
    ? `M${x1} ${cy} Q${x1 - 4} ${cy - H * 0.55} ${x1 - 12} ${cy - H * 0.5} L${x0 + 6} ${cy - H * 0.32} Q${x0} ${cy} ${x0 + 6} ${cy + H * 0.32} L${x1 - 12} ${cy + H * 0.5} Q${x1 - 4} ${cy + H * 0.55} ${x1} ${cy} Z`
    : `M${x1} ${cy + (fam === "cat" ? 2 : 0)} Q${x1 - L * (0.12 - blunt)} ${cy - H * 0.56} ${cx} ${cy - H * 0.52} Q${x0 + L * 0.12} ${cy - H * 0.48} ${x0} ${cy} Q${x0 + L * 0.12} ${cy + H * 0.48} ${cx} ${cy + H * 0.52} Q${x1 - L * (0.12 - blunt)} ${cy + H * (fam === "cat" ? 0.4 : 0.56)} ${x1} ${cy + (fam === "cat" ? 4 : 0)} Z`;
  parts.push(`<path d="${bodyPath}" fill="url(#${uid}b)" stroke="${dark}" stroke-width="1.4"/>`);
  defs.push(`<clipPath id="${uid}c"><path d="${bodyPath}"/></clipPath>`);

  // ---- Padrões ----
  const pat = [], pt = S.pat, op = 0.3 + ph * 0.08;
  if (pt === "spot1") pat.push(`<ellipse cx="${cx - L * 0.2}" cy="${cy - 2}" rx="${3 + ph}" ry="${2.4 + ph * 0.6}" fill="${dark}" opacity="${0.35 + ph * 0.12}"/>`);
  if (pt === "spots") for (let i = 0; i < 3 + ph * 2; i++) { const px = x0 + 10 + (((i * 37) % 100) / 100) * (L - 22), py = cy - H * 0.25 + (((i * 53) % 100) / 100) * H * 0.45; pat.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.4 + (i % 3) * 0.6).toFixed(1)}" fill="${dark}" opacity="${op}"/>`); }
  if (pt === "bars" || S.armor) for (let i = 0; i < 3 + ph; i++) { const px = x0 + 12 + i * ((L - 24) / (3 + ph)); pat.push(`<path d="M${px.toFixed(1)} ${cy - H * 0.55} Q${(px + 4).toFixed(1)} ${cy} ${px.toFixed(1)} ${cy + H * 0.55}" stroke="${dark}" stroke-width="${S.armor ? 1.1 : 2.2}" fill="none" opacity="${op}"/>`); }
  if (pt === "stripes") for (let i = 0; i < 1 + Math.ceil(ph / 2); i++) pat.push(`<path d="M${x0 + 4} ${cy - H * 0.18 + i * H * 0.2} L${x1 - 8} ${cy - H * 0.2 + i * H * 0.2}" stroke="${dark}" stroke-width="1.6" opacity="${op}"/>`);
  if (pt === "saddle") for (let i = 0; i < 2 + Math.ceil(ph / 2); i++) pat.push(`<ellipse cx="${(x0 + L * 0.22 + i * L * 0.2).toFixed(1)}" cy="${cy - H * 0.42}" rx="${L * 0.06}" ry="${H * 0.28}" fill="${dark}" opacity="${op}"/>`);
  if (ph >= 1 && pt === "plain") pat.push(`<path d="M${x0 + 8} ${cy + 2} Q${cx} ${cy + 5} ${x1 - 10} ${cy}" stroke="${fin}" stroke-width="${1 + ph * 0.5}" fill="none" opacity=".6"/>`);
  if (fam === "shark") for (let i = 0; i < 3; i++) pat.push(`<path d="M${x1 - L * 0.24 - i * 3} ${cy - H * 0.2} q-2 ${H * 0.2} 0 ${H * 0.4}" stroke="${dark}" stroke-width=".9" fill="none" opacity=".6"/>`);
  if (ph >= 2) pat.push(`<path d="M${x0 + 6} ${cy - H * 0.08} L${x1 - 14} ${cy - H * 0.12}" stroke="#fff" stroke-width="1" opacity=".35"/>`);
  if (ph >= 3) for (let i = 0; i < 3; i++) pat.push(`<path d="M${cx - 12 + i * 9} ${cy + H * 0.2} l3 -4 l3 4 l-3 4 Z" fill="#ffd86b" opacity=".85"/>`);
  parts.push(`<g clip-path="url(#${uid}c)">${pat.join("")}</g>`);
  if (ph >= 3) parts.push(`<path d="${bodyPath}" fill="none" stroke="#ffd86b" stroke-width="${ph >= 4 ? 1.2 : 0.9}" opacity=".8"/>`);
  // Baiacu: espinhos a partir do Adulto.
  if (fam === "puffer" && ph >= 2) for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.9 + (i / 8) * Math.PI * 1.8, r1 = H * 0.5, r2 = r1 + 3 + ph; parts.push(`<path d="M${(cx + Math.cos(a) * L * 0.48).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} L${(cx + Math.cos(a) * (L * 0.48 + 3 + ph)).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="${ph >= 4 ? megaStroke : dark}" stroke-width="1.2"/>`); }

  // ---- Peitoral ----
  const pl = 8 + ph * 2.5;
  if (fam !== "eel") parts.push(`<path d="M${cx + L * 0.12} ${cy + 3} Q${cx + L * 0.02} ${cy + 6 + pl * 0.4} ${cx - L * 0.02 - pl * 0.4} ${cy + 4 + pl * 0.55} Q${cx + L * 0.06} ${cy + 4} ${cx + L * 0.12} ${cy + 3} Z" fill="${finFill(ph >= 4)}" stroke="${finStroke(ph >= 4)}" stroke-width=".9" opacity=".95"/>`);

  // ---- Cabeça ----
  const ex = fam === "flat" ? x1 - L * 0.2 : x1 - L * (fam === "eel" ? 0.07 : 0.16), ey = fam === "flat" ? cy - H * 0.3 : cy - Math.max(H, 10) * 0.14;
  const er = Math.max(2.4, (ph === 0 ? 5.2 : 4.4 - ph * 0.15) * (0.85 + 0.15 * k) * (fam === "eel" ? 0.7 : fam === "shark" ? 0.75 : 1));
  if (S.teeth) {
    parts.push(`<path d="M${x1 - 1} ${cy} L${x1 - 11} ${cy + 1.5}" stroke="${dark}" stroke-width="1.4"/>`);
    if (ph >= 1) for (let i = 0; i < 2 + ph; i++) parts.push(`<path d="M${x1 - 3 - i * 2.4} ${cy + 0.2} l1 2.2 l1 -2.2 Z" fill="#fff"/>`);
  } else parts.push(`<path d="M${x1} ${cy + 1} q-4 2 -7 1" stroke="${dark}" stroke-width="1.2" fill="none"/>`);
  if (fam === "cat") { const bl = 6 + ph * 2.5; parts.push(`<path d="M${x1 - 3} ${cy + 3} q${-bl * 0.2} ${bl * 0.6} ${-bl * 0.1} ${bl}" stroke="${dark}" stroke-width="1" fill="none"/><path d="M${x1 - 6} ${cy + 3} q${-bl * 0.4} ${bl * 0.5} ${-bl * 0.6} ${bl * 0.85}" stroke="${dark}" stroke-width="1" fill="none"/><path d="M${x1 - 2} ${cy - 1} q${bl * 0.3} ${-bl * 0.3} ${bl * 0.5} ${-bl * 0.1}" stroke="${dark}" stroke-width="1" fill="none"/>`); }
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="${er}" fill="#fff" stroke="${dark}" stroke-width="1"/><circle cx="${x + er * 0.25}" cy="${y}" r="${er * 0.58}" fill="${ph >= 4 ? "#ff6bd6" : eyeC}"/><circle cx="${x + er * 0.35}" cy="${y}" r="${er * 0.3}" fill="#111"/><circle cx="${x + er * 0.05}" cy="${y - er * 0.35}" r="${er * 0.22}" fill="#fff"/>`;
  parts.push(eye(ex, ey));
  if (fam === "flat") parts.push(eye(ex - er * 2.4, ey - er * 0.6));
  if (ph === 3) parts.push(`<path d="M${ex - 6} ${ey - er - 2} l3 -5 l3 5 Z" fill="#ffd86b" stroke="${dark}" stroke-width=".6"/>`);
  if (ph >= 4) parts.push(`<path d="M${ex - 9} ${ey - er + 1} q5 -6 12 -3 l-4 5 Z" fill="${crystalFill}" stroke="${megaStroke}" stroke-width=".7"/>`);
  if (shiny) parts.push(sparkles(cx, cy, L, Math.max(H, 16)));
  return wrap(parts.join(""));
}

function sparkles(cx, cy, L, H) {
  return `<g fill="#fff8c4">${[[cx - L * 0.3, cy - H * 0.7], [cx + L * 0.35, cy - H * 0.55], [cx + L * 0.05, cy + H * 0.75]].map(([x, y]) => `<path d="M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z"/>`).join("")}</g>`;
}
