// Visuais do pescador (só aparência, sem vantagem no jogo). Compra por diamantes no servidor; desenho em canvas.
// Com chapéu, o pescador usa o sprite sem chapéu de palha (fisher-hatless) e o acessório é desenhado no crânio.

export const SLOTS = [
  ["hat", "Chapéu"],
  ["glasses", "Óculos"],
  ["outfit", "Roupa"],
  ["aura", "Aura"],
  ["pet", "Mascote"],
  ["line", "Linha"],
  ["frame", "Moldura"],
];
// price em diamantes. tier só para destaque visual.
export const COSMETICS = [
  // Chapéus
  { id: "bone-rio", slot: "hat", name: "Boné do Rio", text: "Boné azul com aba curva, clássico de beira de rio.", price: 20, tier: 1, c: ["#2f6fb3", "#1d4a7a"] },
  { id: "bandana-pirata", slot: "hat", name: "Bandana Pirata", text: "Bandana vermelha com nó lateral.", price: 30, tier: 2, c: ["#c8332d", "#7d1c18"] },
  { id: "coroa-tambaqui", slot: "hat", name: "Coroa do Tambaqui", text: "Coroa dourada para quem manda no lago.", price: 90, tier: 4, c: ["#ffd24a", "#c08a12"] },
  { id: "cocar-penas", slot: "hat", name: "Penas da Floresta", text: "Faixa com penas coloridas de arara.", price: 60, tier: 3, c: ["#ff5a3c", "#2fb36b", "#3c7bff"] },
  { id: "gorro-gelo", slot: "hat", name: "Gorro Polar", text: "Gorro de lã para a pesca no gelo.", price: 35, tier: 2, c: ["#e8f4ff", "#4fa3e0"] },
  { id: "chapeu-mago", slot: "hat", name: "Chapéu do Mago das Águas", text: "Chapéu pontudo com estrelas.", price: 75, tier: 3, c: ["#5b3fb8", "#ffd24a"] },
  // Óculos
  { id: "oculos-sol", slot: "glasses", name: "Óculos de Sol", text: "Lentes escuras contra o reflexo da água.", price: 15, tier: 1, c: ["#1a1a1a", "#3b3b3b"] },
  { id: "oculos-pixel", slot: "glasses", name: "Óculos Pixelado", text: "Aquele óculos de meme. Deal with it.", price: 40, tier: 3, c: ["#0b0b0b", "#ffffff"] },
  { id: "oculos-coracao", slot: "glasses", name: "Óculos Coração", text: "Lentes de coração rosa.", price: 30, tier: 2, c: ["#ff5fa2", "#a8125a"] },
  { id: "mascara-mergulho", slot: "glasses", name: "Máscara de Mergulho", text: "Para quem pesca de dentro d'água.", price: 35, tier: 2, c: ["#7fd8ff", "#ff8a1f"] },
  { id: "monoculo", slot: "glasses", name: "Monóculo do Barão", text: "Elegância ribeirinha.", price: 45, tier: 3, c: ["#ffd24a", "#bfe9ff"] },
  // Roupas (tingimento do personagem)
  { id: "roupa-abissal", slot: "outfit", name: "Traje Abissal", text: "Tons de fundo do mar, roxo e azul.", price: 50, tier: 3, f: "hue-rotate(200deg) saturate(1.3)" },
  { id: "roupa-coral", slot: "outfit", name: "Traje Coral", text: "Rosa-coral de recife tropical.", price: 50, tier: 3, f: "hue-rotate(290deg) saturate(1.4)" },
  { id: "roupa-dourada", slot: "outfit", name: "Traje Dourado", text: "Brilho de campeão de torneio.", price: 120, tier: 4, f: "sepia(0.8) saturate(2.2) brightness(1.12)" },
  { id: "roupa-noturna", slot: "outfit", name: "Traje Noturno", text: "Pesca de madrugada, discreta.", price: 40, tier: 2, f: "brightness(0.7) contrast(1.2) saturate(0.6)" },
  { id: "roupa-gelo", slot: "outfit", name: "Traje Glacial", text: "Azul-gelo das águas geladas.", price: 45, tier: 2, f: "hue-rotate(150deg) saturate(0.9) brightness(1.1)" },
  // Auras (partículas em volta)
  { id: "aura-bolhas", slot: "aura", name: "Aura de Bolhas", text: "Bolhas sobem sem parar à sua volta.", price: 40, tier: 2, c: ["#bfe9ff"] },
  { id: "aura-vagalumes", slot: "aura", name: "Vaga-lumes", text: "Luzinhas da mata ao anoitecer.", price: 55, tier: 3, c: ["#fff27a"] },
  { id: "aura-dourada", slot: "aura", name: "Brilho Dourado", text: "Faíscas de ouro: todo mundo vai ver.", price: 100, tier: 4, c: ["#ffd24a"] },
  { id: "aura-neve", slot: "aura", name: "Neve Mansa", text: "Flocos de neve caindo devagar.", price: 45, tier: 2, c: ["#ffffff"] },
  // Mascotes (nadam/voam ao lado)
  { id: "pet-boto", slot: "pet", name: "Botinho Rosa", text: "Um pequeno boto rosa que te acompanha.", price: 80, tier: 4, c: ["#ff9ec4", "#d86a98"] },
  { id: "pet-piranha", slot: "pet", name: "Piranhinha", text: "Fofa. Morde só de vez em quando.", price: 50, tier: 3, c: ["#9aa7b0", "#e5483b"] },
  { id: "pet-arara", slot: "pet", name: "Ararinha", text: "Uma arara-azul voa ao seu lado.", price: 70, tier: 3, c: ["#2f6fe0", "#ffd24a"] },
  // Linhas
  { id: "linha-neon", slot: "line", name: "Linha Neon", text: "Linha que brilha verde-limão.", price: 20, tier: 1, c: ["#7dff6a"] },
  { id: "linha-arcoiris", slot: "line", name: "Linha Arco-íris", text: "Cada metro uma cor.", price: 45, tier: 3, c: ["rainbow"] },
  // Molduras do retrato (perfil, chat e painel)
  { id: "moldura-cipo", slot: "frame", name: "Moldura de Cipó", text: "Cipós verdes em volta do retrato.", price: 25, tier: 1, c: ["#3f9a4a", "#1f5a26"] },
  { id: "moldura-vitoria-regia", slot: "frame", name: "Moldura Vitória-régia", text: "Folhas redondas e uma flor rosa.", price: 45, tier: 2, c: ["#5cc46a", "#ff9ec4"] },
  { id: "moldura-escamas", slot: "frame", name: "Moldura de Escamas", text: "Escamas de pirarucu em vermelho e prata.", price: 70, tier: 3, c: ["#d8432f", "#c9d3dc"] },
  { id: "moldura-dourada", slot: "frame", name: "Moldura Dourada", text: "Ouro com brilho: para quem quer ser visto.", price: 120, tier: 4, c: ["#ffd24a", "#c08a12"] },
  { id: "linha-ouro", slot: "line", name: "Linha de Ouro", text: "Fio dourado para troféus.", price: 60, tier: 4, c: ["#ffd24a"] },
];
export const cosmetic = (id) => COSMETICS.find((c) => c.id === id) || null;
export const blankLook = () => Object.fromEntries(SLOTS.map(([s]) => [s, ""]));
export function cleanLook(look, owned = []) {
  const out = blankLook();
  for (const [s] of SLOTS) {
    const c = cosmetic(look?.[s]);
    if (c && c.slot === s && owned.includes(c.id)) out[s] = c.id;
  }
  return out;
}

// Âncoras da cabeça por pose (coordenadas da célula 512×600): olho central [x,y] e largura do rosto.
const HEAD = [[214, 302], [228, 300], [238, 338], [206, 300], [140, 322], [200, 296], [210, 300], [212, 308]];
const FACE = 62;

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
}
// Crânio por pose (coordenadas da célula): centro e raio, medidos no sprite sem chapéu (tools/make-hatless.py).
const SKULL = [[206, 294], [228, 300], [236, 336], [204, 296], [130, 330], [190, 296], [214, 302], [212, 314]];
const SKULL_R = 37;
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / Math.max(1, stops.length - 1), c));
  return g;
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
function outline(ctx, w) {
  ctx.lineWidth = w;
  ctx.strokeStyle = "rgba(20,12,8,.85)";
  ctx.stroke();
}
// Chapéus desenhados sobre o crânio (x,y = centro, R = raio em px de tela), com volume, sombra e contorno.
function drawHat(ctx, c, x, y, R, t) {
  const ow = Math.max(1, R * 0.06);
  ctx.save();
  ctx.lineJoin = "round";
  if (c.id === "bone-rio") {
    ctx.beginPath();
    ctx.ellipse(x + R * 0.95, y - R * 0.18, R * 0.75, R * 0.2, 0.08, 0, Math.PI * 2);
    ctx.fillStyle = shade(c.c[1], 0.9); ctx.fill(); outline(ctx, ow);
    ctx.beginPath();
    ctx.arc(x, y - R * 0.05, R * 1.04, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    ctx.fillStyle = grad(ctx, x, y - R, x, y, [shade(c.c[0], 1.25), c.c[0], shade(c.c[0], 0.75)]); ctx.fill(); outline(ctx, ow);
    ctx.beginPath(); ctx.moveTo(x, y - R * 1.05); ctx.lineTo(x, y - R * 0.1); ctx.strokeStyle = shade(c.c[0], 0.65); ctx.lineWidth = ow; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - R * 1.07, R * 0.12, 0, Math.PI * 2); ctx.fillStyle = shade(c.c[0], 0.8); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(x - R * 0.55, y - R * 0.6, R * 0.34, R * 0.2);
  } else if (c.id === "bandana-pirata") {
    ctx.beginPath();
    ctx.arc(x, y - R * 0.02, R * 1.03, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(x, y + R * 0.08, x - R * 1.03, y - R * 0.02);
    ctx.fillStyle = grad(ctx, x, y - R, x, y, [shade(c.c[0], 1.2), c.c[0], shade(c.c[0], 0.7)]); ctx.fill(); outline(ctx, ow);
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - R * 0.6 + i * R * 0.32, y - R * (0.45 + (i % 2) * 0.25), R * 0.07, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); }
    const sw = Math.sin(t / 400) * R * 0.08;
    ctx.beginPath(); ctx.moveTo(x - R * 0.95, y - R * 0.1); ctx.lineTo(x - R * 1.45, y + R * 0.25 + sw); ctx.lineTo(x - R * 1.15, y + R * 0.45 + sw); ctx.closePath();
    ctx.fillStyle = shade(c.c[1], 1); ctx.fill(); outline(ctx, ow);
    ctx.beginPath(); ctx.arc(x - R * 0.98, y - R * 0.08, R * 0.13, 0, Math.PI * 2); ctx.fillStyle = c.c[1]; ctx.fill(); outline(ctx, ow);
  } else if (c.id === "coroa-tambaqui") {
    const by = y - R * 0.55, w = R * 0.95;
    ctx.beginPath();
    ctx.moveTo(x - w, by + R * 0.25);
    [[-1, -0.55], [-0.6, -0.15], [-0.3, -0.7], [0, -0.2], [0.3, -0.7], [0.6, -0.15], [1, -0.55]].forEach(([px, py]) => ctx.lineTo(x + px * w, by + py * R));
    ctx.lineTo(x + w, by + R * 0.25);
    ctx.quadraticCurveTo(x, by + R * 0.4, x - w, by + R * 0.25);
    ctx.fillStyle = grad(ctx, x, by - R * 0.7, x, by + R * 0.3, ["#fff4b0", c.c[0], c.c[1]]); ctx.fill(); outline(ctx, ow);
    [["#e5483b", 0], ["#3c7bff", -0.5], ["#2fb36b", 0.5]].forEach(([col, dx]) => { ctx.beginPath(); ctx.arc(x + dx * w, by + R * 0.06, R * 0.11, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); });
    if (Math.sin(t / 300) > 0.5) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + w * 0.6, by - R * 0.5, R * 0.07, 0, Math.PI * 2); ctx.fill(); }
  } else if (c.id === "cocar-penas") {
    c.c.concat(c.c).forEach((col, i) => {
      const a = -Math.PI / 2 + (i - 2.5) * 0.28, L = R * (1.1 + (i % 2) * 0.25);
      const bx = x + Math.cos(a) * R * 0.75, byy = y - R * 0.2 + Math.sin(a) * R * 0.75;
      ctx.save(); ctx.translate(bx, byy); ctx.rotate(a + Math.PI / 2 + Math.sin(t / 500 + i) * 0.04);
      ctx.beginPath(); ctx.ellipse(0, -L / 2, R * 0.16, L / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad(ctx, 0, -L, 0, 0, [shade(col, 1.3), col, shade(col, 0.7)]); ctx.fill(); outline(ctx, ow * 0.8);
      ctx.restore();
    });
    ctx.beginPath(); ctx.ellipse(x, y - R * 0.25, R * 1.02, R * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad(ctx, x, y - R * 0.45, x, y, ["#b07a3e", "#7a4f24"]); ctx.fill(); outline(ctx, ow);
    for (let i = -2; i <= 2; i++) { ctx.fillStyle = i % 2 ? "#ffd24a" : "#e5483b"; ctx.fillRect(x + i * R * 0.36 - R * 0.06, y - R * 0.3, R * 0.12, R * 0.12); }
  } else if (c.id === "gorro-gelo") {
    ctx.beginPath();
    ctx.moveTo(x - R * 1.05, y - R * 0.15);
    ctx.bezierCurveTo(x - R * 1.1, y - R * 1.5, x + R * 1.1, y - R * 1.5, x + R * 1.05, y - R * 0.15);
    ctx.closePath();
    ctx.fillStyle = grad(ctx, x - R, y - R, x + R, y, [shade(c.c[1], 1.25), c.c[1], shade(c.c[1], 0.7)]); ctx.fill(); outline(ctx, ow);
    ctx.strokeStyle = shade(c.c[1], 0.75); ctx.lineWidth = ow;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * R * 0.35, y - R * 0.35); ctx.lineTo(x + i * R * 0.25, y - R * 1.05); ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect?.(x - R * 1.12, y - R * 0.38, R * 2.24, R * 0.36, R * 0.15) ?? ctx.rect(x - R * 1.12, y - R * 0.38, R * 2.24, R * 0.36);
    ctx.fillStyle = grad(ctx, x, y - R * 0.4, x, y, [c.c[0], shade(c.c[0], 0.8)]); ctx.fill(); outline(ctx, ow);
    const bob = Math.sin(t / 350) * R * 0.05;
    ctx.beginPath(); ctx.arc(x + R * 0.1, y - R * 1.22 + bob, R * 0.26, 0, Math.PI * 2); ctx.fillStyle = c.c[0]; ctx.fill(); outline(ctx, ow);
  } else if (c.id === "chapeu-mago") {
    const tip = Math.sin(t / 600) * R * 0.15;
    ctx.beginPath();
    ctx.moveTo(x - R * 0.85, y - R * 0.35);
    ctx.quadraticCurveTo(x - R * 0.2, y - R * 1.4, x + R * 0.55 + tip, y - R * 2.2);
    ctx.quadraticCurveTo(x + R * 0.35, y - R * 1.2, x + R * 0.85, y - R * 0.35);
    ctx.closePath();
    ctx.fillStyle = grad(ctx, x - R, y - R * 2, x + R, y, [shade(c.c[0], 1.35), c.c[0], shade(c.c[0], 0.65)]); ctx.fill(); outline(ctx, ow);
    ctx.beginPath(); ctx.ellipse(x, y - R * 0.3, R * 1.45, R * 0.28, -0.05, 0, Math.PI * 2);
    ctx.fillStyle = shade(c.c[0], 0.8); ctx.fill(); outline(ctx, ow);
    ctx.fillStyle = shade(c.c[1], 0.85); ctx.fillRect(x - R * 0.82, y - R * 0.62, R * 1.64, R * 0.2);
    [[-0.2, -1.1], [0.25, -1.6], [0.1, -0.85]].forEach(([dx, dy], i) => { ctx.fillStyle = c.c[1]; ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(t / 300 + i)); ctx.beginPath(); ctx.arc(x + dx * R, y + dy * R, R * 0.09, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function drawGlasses(ctx, c, x, y, s) {
  const u = s / 10;
  if (c.id === "oculos-sol") {
    px(ctx, x - 3.4 * u, y - 0.8 * u, 7.6 * u, 0.6 * u, c.c[0]);
    px(ctx, x - 3 * u, y - 0.6 * u, 2.8 * u, 1.8 * u, c.c[0]);
    px(ctx, x + 1.2 * u, y - 0.6 * u, 2.8 * u, 1.8 * u, c.c[0]);
    px(ctx, x - 2.6 * u, y - 0.4 * u, 0.8 * u, 0.5 * u, "#7a7a7a");
  } else if (c.id === "oculos-pixel") {
    px(ctx, x - 4 * u, y - 0.9 * u, 9 * u, 0.9 * u, c.c[0]);
    for (const dx of [-3.4, 1]) {
      px(ctx, x + dx * u, y, 3 * u, 1.8 * u, c.c[0]);
      px(ctx, x + (dx + 0.3) * u, y + 0.2 * u, 0.7 * u, 0.6 * u, c.c[1]);
      px(ctx, x + (dx + 1) * u, y + 0.9 * u, 0.7 * u, 0.6 * u, c.c[1]);
    }
  } else if (c.id === "oculos-coracao") {
    for (const dx of [-3.2, 1]) {
      px(ctx, x + dx * u, y - 0.6 * u, 1.2 * u, 1.2 * u, c.c[0]);
      px(ctx, x + (dx + 1.4) * u, y - 0.6 * u, 1.2 * u, 1.2 * u, c.c[0]);
      px(ctx, x + (dx + 0.3) * u, y + 0.4 * u, 2 * u, 1 * u, c.c[0]);
      px(ctx, x + (dx + 0.8) * u, y + 1.2 * u, 1 * u, 0.6 * u, c.c[1]);
    }
    px(ctx, x - 0.6 * u, y - 0.2 * u, 1.6 * u, 0.4 * u, c.c[1]);
  } else if (c.id === "mascara-mergulho") {
    ctx.globalAlpha = 0.75;
    px(ctx, x - 3.6 * u, y - 1.2 * u, 8 * u, 3 * u, c.c[0]);
    ctx.globalAlpha = 1;
    px(ctx, x - 3.8 * u, y - 1.4 * u, 8.4 * u, 0.5 * u, c.c[1]);
    px(ctx, x - 3.8 * u, y + 1.6 * u, 8.4 * u, 0.5 * u, c.c[1]);
    px(ctx, x - 5.4 * u, y - 0.4 * u, 1.6 * u, 0.6 * u, "#222");
  } else if (c.id === "monoculo") {
    ctx.strokeStyle = c.c[0];
    ctx.lineWidth = Math.max(1, 0.5 * u);
    ctx.beginPath();
    ctx.arc(x + 2.4 * u, y + 0.3 * u, 1.5 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = c.c[1];
    ctx.fill();
    ctx.globalAlpha = 1;
    px(ctx, x + 3.6 * u, y + 1.4 * u, 0.4 * u, 4 * u, c.c[0]);
  }
}
// Pseudo-aleatório estável por partícula.
const hash = (i) => {
  const v = Math.sin(i * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
function drawAura(ctx, c, cx, footY, h, t) {
  const n = c.id === "aura-dourada" ? 14 : 10;
  for (let i = 0; i < n; i++) {
    const r = hash(i), r2 = hash(i + 50), span = h * 0.9;
    let x = cx + (r - 0.5) * h * 0.55, y;
    if (c.id === "aura-neve") y = footY - span + ((t / 30 + r2 * span) % span);
    else y = footY - ((t / (c.id === "aura-bolhas" ? 18 : 40) + r2 * span) % span);
    x += Math.sin(t / 500 + i) * h * 0.03;
    const sz = Math.max(1.5, h * (0.012 + r * 0.012));
    ctx.globalAlpha = c.id === "aura-vagalumes" ? 0.4 + 0.6 * Math.abs(Math.sin(t / 400 + i)) : 0.8;
    if (c.id === "aura-bolhas") {
      ctx.strokeStyle = c.c[0];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, sz * 1.3, 0, Math.PI * 2);
      ctx.stroke();
    } else px(ctx, x, y, sz, sz, c.c[0]);
  }
  ctx.globalAlpha = 1;
}
function drawPet(ctx, c, cx, footY, h, t, flip) {
  const u = h / 60, side = flip ? 1 : -1;
  const x = cx + side * h * 0.2, y = footY - h * (c.id === "pet-arara" ? 0.72 : 0.18) + Math.sin(t / 350) * u * 2;
  const d = -side; // olha para o pescador
  if (c.id === "pet-arara") {
    px(ctx, x - 2 * u, y - 1.5 * u, 4 * u, 3 * u, c.c[0]);
    px(ctx, x + d * 2 * u - (d < 0 ? 1.4 * u : 0), y - 1.2 * u, 1.4 * u, 1 * u, c.c[1]);
    const wing = Math.sin(t / 90) > 0 ? -2.4 : 0.4;
    px(ctx, x - 1.5 * u, y + wing * u, 3 * u, 1.6 * u, "#1f4fb0");
    px(ctx, x - d * 3 * u - 0.5 * u, y + 0.5 * u, 1 * u, 3 * u, c.c[0]);
    px(ctx, x + d * 0.8 * u, y - 0.8 * u, 0.7 * u, 0.7 * u, "#fff");
  } else {
    const w = c.id === "pet-boto" ? 7 : 5;
    px(ctx, x - (w / 2) * u, y - 1.4 * u, w * u, 2.8 * u, c.c[0]);
    px(ctx, x - d * (w / 2 + 1.4) * u - 0.2 * u, y - 1.6 * u + Math.sin(t / 150) * 0.4 * u, 1.6 * u, 3.2 * u, c.c[1]);
    px(ctx, x + d * (w / 2 - 0.4) * u - (d < 0 ? 1.6 * u : 0), y - 0.6 * u, 1.6 * u, 1.2 * u, c.id === "pet-boto" ? c.c[1] : c.c[1]);
    px(ctx, x + d * (w / 2 - 1.8) * u, y - 0.9 * u, 0.7 * u, 0.7 * u, "#111");
    if (c.id === "pet-boto") px(ctx, x - 0.6 * u, y - 2.4 * u, 1.4 * u, 1.2 * u, c.c[1]);
  }
}
// Desenha o visual completo. drawBase(filter) desenha o sprite do pescador com o filtro CSS da roupa.
export function drawLook(ctx, look, { pose, left, top, k, x, footY, flip, height, t = Date.now(), drawBase }) {
  const L = look || {};
  const aura = cosmetic(L.aura), pet = cosmetic(L.pet), outfit = cosmetic(L.outfit), hat = cosmetic(L.hat), gl = cosmetic(L.glasses);
  if (aura) drawAura(ctx, aura, x, footY, height, t);
  drawBase(outfit?.f || "none");
  const [hx, hy] = HEAD[pose] || HEAD[0];
  let cx = left + hx * k;
  if (flip) cx = 2 * x - cx;
  const cy = top + hy * k, s = FACE * k;
  ctx.save();
  if (flip) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }
  if (gl) drawGlasses(ctx, gl, cx, cy, s);
  if (hat) {
    const [sx, sy] = SKULL[pose] || SKULL[0];
    let hx2 = left + sx * k;
    if (flip) hx2 = 2 * x - hx2;
    // dentro do espelhamento: converte de volta para a coordenada espelhada
    drawHat(ctx, hat, flip ? 2 * cx - hx2 : hx2, top + sy * k, SKULL_R * k, t);
  }
  ctx.restore();
  if (pet) drawPet(ctx, pet, x, footY, height, t, flip);
}
export function lineColor(look, t = Date.now()) {
  const c = cosmetic(look?.line);
  if (!c) return null;
  return c.c[0] === "rainbow" ? `hsl(${(t / 8) % 360} 90% 60%)` : c.c[0];
}
