// Visuais do pescador (só aparência, sem vantagem no jogo). Compra por diamantes no servidor; desenho em canvas.
// Acessórios são desenhados por cima do sprite "fisher-poses" usando âncoras da cabeça de cada pose.

export const SLOTS = [
  ["hat", "Chapéu"],
  ["glasses", "Óculos"],
  ["outfit", "Roupa"],
  ["aura", "Aura"],
  ["pet", "Mascote"],
  ["line", "Linha"],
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
function drawHat(ctx, c, x, y, s, t) {
  const u = s / 10; // unidade
  const top = y - 6.2 * u;
  if (c.id === "bone-rio") {
    px(ctx, x - 4.6 * u, top + 1.2 * u, 9.2 * u, 3.2 * u, c.c[0]);
    px(ctx, x + 2 * u, top + 3.4 * u, 6 * u, 1.2 * u, c.c[1]);
    px(ctx, x - 0.6 * u, top + 0.6 * u, 1.2 * u, 0.8 * u, "#fff");
  } else if (c.id === "bandana-pirata") {
    px(ctx, x - 4.8 * u, top + 2.4 * u, 9.6 * u, 2.4 * u, c.c[0]);
    px(ctx, x - 6.4 * u, top + 3.2 * u, 2 * u, 2.6 * u, c.c[1]);
    for (let i = 0; i < 4; i++) px(ctx, x - 3.5 * u + i * 2.4 * u, top + 3 * u, 0.8 * u, 0.8 * u, "#fff");
  } else if (c.id === "coroa-tambaqui") {
    px(ctx, x - 4 * u, top + 1.6 * u, 8 * u, 2 * u, c.c[0]);
    for (let i = 0; i < 4; i++) px(ctx, x - 4 * u + i * 2.4 * u, top - 0.4 * u, 1.4 * u, 2 * u, c.c[0]);
    px(ctx, x - 4 * u, top + 3.2 * u, 8 * u, 0.5 * u, c.c[1]);
    px(ctx, x - 0.5 * u, top + 2 * u, 1 * u, 1 * u, "#e5483b");
    if (Math.sin(t / 300) > 0.6) px(ctx, x + 3 * u, top - 1 * u, 0.7 * u, 0.7 * u, "#fff");
  } else if (c.id === "cocar-penas") {
    px(ctx, x - 4.8 * u, top + 3 * u, 9.6 * u, 1.4 * u, "#8a5a2b");
    c.c.forEach((col, i) => px(ctx, x - 2.6 * u + i * 2 * u, top - 2.6 * u + (i === 1 ? -1 : 0) * u, 1.2 * u, 5.8 * u, col));
  } else if (c.id === "gorro-gelo") {
    px(ctx, x - 4.6 * u, top + 0.4 * u, 9.2 * u, 4 * u, c.c[1]);
    px(ctx, x - 4.8 * u, top + 3.4 * u, 9.6 * u, 1.4 * u, c.c[0]);
    px(ctx, x - 1 * u, top - 1.4 * u, 2 * u, 2 * u, c.c[0]);
  } else if (c.id === "chapeu-mago") {
    for (let i = 0; i < 6; i++) px(ctx, x - (3.6 - i * 0.6) * u, top + (3 - i * 1.3) * u, (7.2 - i * 1.2) * u, 1.4 * u, c.c[0]);
    px(ctx, x - 6 * u, top + 3.4 * u, 12 * u, 1.2 * u, c.c[0]);
    px(ctx, x - 1.4 * u, top + 0.6 * u, 0.9 * u, 0.9 * u, c.c[1]);
    px(ctx, x + 1 * u, top - 2.4 * u, 0.7 * u, 0.7 * u, c.c[1]);
  }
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
  if (hat) drawHat(ctx, hat, cx, cy, s, t);
  ctx.restore();
  if (pet) drawPet(ctx, pet, x, footY, height, t, flip);
}
export function lineColor(look, t = Date.now()) {
  const c = cosmetic(look?.line);
  if (!c) return null;
  return c.c[0] === "rainbow" ? `hsl(${(t / 8) % 360} 90% 60%)` : c.c[0];
}
