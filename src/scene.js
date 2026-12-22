import { placeLife, lifeOf } from "./ambience.js?v=2.0.0-03a89e73";
import { environmentAt } from "./environment.js?v=2.0.0-03a89e73";
import { weatherAt } from "./week1.js?v=2.0.0-03a89e73";
import { art, sprite, terrain, fishArtIndex, actorSprite, drawFisher, drawSpecies, drawNpc, NPC_INDEX, currentLook, wantArt, groundPending } from "./art.js?v=2.0.0-03a89e73";
import { lineColor } from "./cosmetics.js?v=2.0.0-03a89e73";
import { places, createWorldSimulation, walkable } from "./world.js?v=2.0.0-03a89e73";
import { fish } from "./data.js?v=2.0.0-03a89e73";
import { ELEMENTS, fishElement } from "./companions.js?v=2.0.0-03a89e73";
import { t as tr } from "./i18n.js?v=2.0.0-03a89e73";
import { SPOTS, shoalSpot } from "./engine.js?v=2.0.0-03a89e73";
// Pontos de pesca na água (mesma ordem do motor: 0–4).
export const SPOT_XY = [[560, 330], [690, 305], [825, 340], [615, 440], [775, 455]];

export const defaultVisuals = () => ({
  effects: true,
  atmosphere: true,
  reduced:
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
    false,
  quality: "balanced",
});
export function readVisuals(storage) {
  try {
    const p = JSON.parse(storage?.getItem("amazonia-visual-v1") || "null");
    return {
      ...defaultVisuals(),
      ...(p &&
      typeof p.effects === "boolean" &&
      typeof p.reduced === "boolean" &&
      ["balanced", "high"].includes(p.quality)
        ? p
        : {}),
    };
  } catch {
    return defaultVisuals();
  }
}
const palettes = [
  ["#235e65", "#3c7c78", "#648d50"],
  ["#2b6864", "#4c8d7d", "#729054"],
  ["#24474f", "#406f75", "#527e56"],
  ["#214b45", "#37756a", "#456f49"],
  ["#356d77", "#65918c", "#6a8450"],
  ["#285b71", "#4e8696", "#577d55"],
];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const smooth = (p) => p * p * (3 - 2 * p);
const mix = (a, b, p) => a + (b - a) * p;

export function startScene(
  canvas,
  getState,
  onBuilding,
  onAction = () => {},
  preferences = defaultVisuals(),
) {
  const c = canvas.getContext("2d");
  c.imageSmoothingEnabled = false;
  const sim = createWorldSimulation(onBuilding),
    keys = new Set(),
    particles = [];
  let prefs = { ...preferences },
    time = 0,
    lastFrame = null,
    frameDebt = 0,
    raf,
    disposed = false,
    hover = null;
  let lastTick = -1,
    sinceTick = 0,
    lastSeq = 0,
    result = null,
    resultAge = 10,
    transition = 0,
    previousView = null,
    previousAuto = false;
  let castTarget = { x: 626, y: 365 };
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h);
  };
  function poly(points, color) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y], i) =>
      i
        ? c.lineTo(Math.round(x), Math.round(y))
        : c.moveTo(Math.round(x), Math.round(y)),
    );
    c.closePath();
    c.fill();
  }
  function line(points, color, width = 2) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  function ellipse(x, y, rx, ry, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  function text(str, x, y, size = 14, color = "#f4e7bd", align = "center", maxWidth = 0) {
    str = tr(String(str));
    c.fillStyle = color;
    c.font = `600 ${size}px "Trebuchet MS", sans-serif`;
    c.textAlign = align;
    if (maxWidth && (c.measureText?.(str)?.width || 0) > maxWidth) {
      while (str.length > 1 && (c.measureText?.(str + "…")?.width || 0) > maxWidth) str = str.slice(0, -1);
      str += "…";
    }
    c.fillText(str, x, y);
  }
  function label(str, x, y, active = false) {
    c.save();
    // No celular a cena é reduzida: letra maior para continuar legível.
    const px = span > 0 && span < 800 ? 17 : 12, h = px + 11;
    c.font = `600 ${px}px "Trebuchet MS",sans-serif`;
    const w = Math.max(80, c.measureText(str).width + 22);
    c.fillStyle = active ? "#294b43f2" : "#122f32df";
    c.beginPath();
    if (c.roundRect) c.roundRect(x - w / 2, y - 15, w, h, 7); else c.rect(x - w / 2, y - 15, w, h);
    c.fill();
    c.strokeStyle = active ? "#f2d49c" : "#b79c6470";
    c.lineWidth = 1;
    c.stroke();
    text(str, x, y + 1 + (px - 12) * 0.55, px, active ? "#ffe2a5" : "#ede3c6");
    c.restore();
  }
  function surfaceFlow(town, area) {
    if (!art.ready) return;
    c.save();
    c.beginPath();
    c.rect(0, town ? 447 : 176, 960, town ? 113 : 384);
    c.rect(
      town ? 365 : 302,
      town ? 440 : 140,
      town ? 132 : 183,
      town ? 102 : 145,
    );
    c.clip("evenodd");
    const speed = prefs.reduced ? 0.1 : 1;
    for (let i = 0; i < 36; i++) {
      const y = (town ? 453 : 190) + ((i * 43) % (town ? 100 : 365)),
        x = ((i * 173 + time * 9 * speed * (area >= 4 ? 1.6 : 1)) % 1100) - 70;
      line(
        [
          [x, y],
          [x + 18, y + Math.sin(time * 0.7 + i) * 2],
          [x + 47, y - 1],
          [x + 73, y + 1],
        ],
        i % 4 === 0 ? "#d4dab51a" : "#82bfba10",
        1,
      );
    }
    c.restore();
  }
  function ripple(x, y, age, max = 1.8, size = 35) {
    let a = 1 - age / max;
    if (a <= 0) return;
    c.strokeStyle = `rgba(182,223,198,${a * 0.5})`;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(
      x,
      y,
      5 + (age / max) * size,
      2 + (age / max) * size * 0.3,
      0,
      0,
      Math.PI * 2,
    );
    c.stroke();
  }
  function burst(x, y, count = 16, type = "water") {
    if (!prefs.effects) return;
    for (let i = 0; i < count && particles.length < 120; i++) {
      let angle = i * 2.399 + time;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * (25 + (i % 4) * 17),
        vy: -55 - (i % 5) * 20,
        age: 0,
        life: 0.5 + (i % 5) * 0.14,
        type,
        size: i % 3 ? 3 : 5,
      });
    }
  }
  function drawParticles() {
    for (let p of particles) {
      const alpha = clamp(1 - p.age / p.life, 0, 1);
      c.globalAlpha = alpha;
      const r = p.size * 0.62;
      if (p.type === "gold") {
        // Brilho de quatro pontas que gira.
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.age * 3 + p.x);
        c.fillStyle = p.size > 3 ? "#fff1c0" : "#f3c55a";
        c.beginPath();
        for (let k = 0; k < 8; k++) { const q = k % 2 ? r * 0.55 : r * 2.1, a = (k * Math.PI) / 4; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
        c.fill();
        c.restore();
      } else if (p.type === "leaf") ellipse(p.x, p.y, r * 1.5, r * 0.8, "#91ae6f");
      else {
        // Gota: estica na direção em que voa.
        const v = Math.hypot(p.vx, p.vy) || 1;
        c.fillStyle = p.size > 3 ? "#e9fffb" : "#a9e6dc";
        c.beginPath();
        c.ellipse(p.x, p.y, r * (1 + v / 120), r * 0.85, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  let fisherTip = null;
  function actor(a, scale = 1, pose = "walk", facing = 1) {
    if (a.name === "Você" && art.images["fisher-poses"]) {
      const map = { "cast-back": 2, cast: 3, wait: 3, strike: 4, fight: 4, reel: 5, celebrate: 6 };
      const index =
        map[pose] ??
        (a.walking && !prefs.reduced ? Math.floor(a.step * 0.65) % 2 : 0);
      ellipse(a.x, a.y + 1, 15 * scale, 5 * scale, "#142d3352");
      fisherTip = drawFisher(c, index, a.x, a.y + 2, 112 * scale, facing < 0);
      return;
    }
    if (art.images["npcs"] && NPC_INDEX[a.name] !== undefined) {
      ellipse(a.x, a.y + 1, 13 * scale, 4 * scale, "#142d3352");
      drawNpc(c, NPC_INDEX[a.name], a.x, a.y + 2, 96 * scale, facing < 0, a.step || 0, a.walking && !prefs.reduced);
      return;
    }
    if (art.images["characters-atlas"]) {
      const row =
        a.name === "Rosa" || a.name === "Nara"
          ? 1
          : a.name === "Bento" || a.name === "Joaquim"
            ? 2
            : a.name === "Lia" || a.name === "Caio"
              ? 3
              : 0;
      const frame =
        a.walking && !prefs.reduced ? Math.floor(a.step * 0.65) % 4 : 1;
      ellipse(a.x, a.y + 1, 12 * scale, 4 * scale, "#142d343d");
      const poses = {
        "cast-back": 0,
        cast: 1,
        wait: 2,
        strike: 3,
        fight: 4,
        reel: 5,
        celebrate: 6,
      };
      if (
        a.name === "Você" &&
        art.images["fishing-poses"] &&
        poses[pose] !== undefined
      ) {
        actorSprite(
          c,
          "fishing-poses",
          poses[pose],
          a.x,
          a.y,
          72 * scale,
          facing < 0,
        );
      } else
        actorSprite(
          c,
          "characters-atlas",
          row * 4 + frame,
          a.x,
          a.y,
          72 * scale,
          facing < 0,
        );
      return;
    }
    const move = a.walking && !prefs.reduced ? Math.sin(a.step) : 0,
      bob = a.walking ? Math.abs(move) * 2 : Math.sin(time * 2 + a.x) * 0.6;
    const x = a.x,
      y = a.y;
    ellipse(x, y + 2, 13 * scale, 5 * scale, "#102e324d");
    c.save();
    c.translate(Math.round(x), Math.round(y - bob));
    c.scale(scale * facing, scale);
    rect(-10, -9 + move * 3, 7, 10, "#263e46");
    rect(3, -9 - move * 3, 7, 10, "#263e46");
    rect(-11, -2 + move * 3, 9, 4, "#182c34");
    rect(3, -2 - move * 3, 10, 4, "#182c34");
    rect(-11, -30, 23, 23, a.shirt);
    rect(-8, -27, 17, 4, "#ffffff22");
    rect(-11, -12, 23, 4, "#6e613c");
    rect(-16, -27 - move * 3, 6, 17, a.skin);
    rect(12, -27 + move * 3, 6, 17, a.skin);
    if (pose === "fish") {
      rect(10, -28, 17, 6, a.skin);
      rect(21, -31, 6, 7, a.skin);
      rect(-15, -22, 7, 13, a.shirt);
    }
    if (pose === "celebrate") {
      rect(-19, -43, 6, 20, a.skin);
      rect(14, -43, 6, 20, a.skin);
    }
    rect(-9, -43, 19, 15, a.skin);
    rect(-10, -46, 21, 6, "#403e32");
    rect(-15, -46, 31, 5, "#d8bd78");
    rect(-10, -53, 21, 9, "#e2c98d");
    rect(-7, -52, 15, 3, "#f3dea5");
    rect(-10, -47, 21, 3, "#836548");
    if (a.name === "Rosa" || a.name === "Nara") {
      rect(-15, -53, 31, 8, a.name === "Rosa" ? "#bd6c57" : "#947ead");
      rect(-11, -45, 6, 17, a.name === "Rosa" ? "#a75b4a" : "#7b689c");
      rect(-8, -52, 17, 3, "#e6c999");
    }
    if (a.name === "Bento") {
      rect(-15, -53, 31, 9, "#486c7b");
      rect(-15, -46, 31, 5, "#638898");
      rect(0, -32, 9, 3, "#493b32");
    }
    if (a.name === "Lia") {
      rect(-15, -53, 31, 8, "#39423a");
      rect(-12, -46, 6, 23, "#39423a");
      rect(10, -46, 5, 22, "#39423a");
      rect(13, -23, 10, 14, "#d9d1a3");
      rect(16, -20, 7, 2, "#7c9676");
    }
    if (a.name === "Caio") {
      rect(-15, -53, 31, 9, "#394940");
      rect(-15, -46, 6, 6, "#394940");
    }
    rect(4, -39, 3, 3, "#283335");
    rect(8, -35, 3, 3, "#e2aa75");
    if (a.carrying) {
      rect(9, -18, 17, 15, "#986b43");
      for (let k = 0; k < 4; k++) rect(10, -15 + k * 3, 15, 1, "#d2a25b");
      rect(12, -21, 11, 4, "#85aeb2");
    }
    if (a.name === "Você") {
      rect(-13, -25, 5, 16, "#476b61");
      rect(-15, -23, 5, 12, "#6e8d65");
    }
    c.restore();
  }
  function tree(x, y, kind = 0) {
    if (art.images["ribeirinha-atlas"]) {
      let index = kind % 3 === 0 ? 7 : 8,
        w = kind % 3 === 0 ? 112 : 128,
        h = kind % 3 === 0 ? 125 : 122,
        shift = prefs.reduced ? 0 : Math.sin(time * 1.1 + x) * 1.8;
      sprite(c, "ribeirinha-atlas", index, x - w / 2 + shift, y - h, w, h);
      return;
    }
    const sway = prefs.reduced ? 0 : Math.sin(time * 1.3 + x * 0.07) * 3;
    ellipse(x + 2, y + 2, 32, 10, "#153b354d");
    rect(x - 5, y - 48, 12, 52, "#5c5840");
    rect(x + 1, y - 45, 4, 45, "#87734b");
    if (kind % 3 === 0) {
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        poly(
          [
            [x + sway, y - 63],
            [x + Math.cos(angle) * 52 + sway, y - 63 + Math.sin(angle) * 28],
            [
              x + Math.cos(angle + 0.3) * 27 + sway,
              y - 55 + Math.sin(angle + 0.3) * 17,
            ],
          ],
          i % 2 ? "#3c7950" : "#2d6245",
        );
      }
      rect(x - 9 + sway, y - 69, 19, 11, "#538854");
    } else {
      rect(x - 34 + sway, y - 77, 67, 43, "#153e37");
      rect(x - 42 + sway, y - 62, 80, 35, "#20563d");
      rect(x - 26 + sway, y - 91, 52, 39, "#2b6946");
      rect(x - 33 + sway, y - 73, 47, 24, "#397e4d");
      rect(x - 20 + sway, y - 88, 30, 10, "#5a955b");
      rect(x + 10 + sway, y - 53, 18, 11, "#326c43");
    }
  }
  function house(p, s) {
    if (art.images["ribeirinha-atlas"]) {
      const index = {
        market: 0,
        workshop: 1,
        guild: 2,
        home: 3,
        research: 4,
        shipyard: 5,
      }[p.id];
      const w = p.id === "shipyard" ? 196 : p.id === "guild" ? 204 : 194,
        h = p.id === "guild" ? 169 : 164;
      ellipse(p.x + 3, p.y + 7, w * 0.4, 13, "#173b3c36");
      sprite(c, "ribeirinha-atlas", index, p.x - w / 2, p.y + 13 - h, w, h);
      if (p.id === "workshop" && prefs.effects) {
        for (let i = 0; i < 3; i++) {
          const a = (time * 0.24 + i * 0.32) % 1;
          ellipse(
            p.x + 24 + Math.sin(a * 6) * 7,
            p.y - 130 - a * 44,
            5 + a * 8,
            4 + a * 5,
            `rgba(209,208,174,${(1 - a) * 0.25})`,
          );
        }
      }
      if (hover === p.id) {
        c.strokeStyle = "#f2d39a";
        c.lineWidth = 1;
        c.strokeRect(p.x - w / 2 - 3, p.y + 14 - h, w + 6, h + 3);
      }
      if (p.id === "home" && s.home) {
        sprite(c, "ribeirinha-atlas", 9, p.x + 73, p.y - 43, 35, 52);
        if (s.home >= 3)
          sprite(c, "ribeirinha-atlas", 9, p.x - 101, p.y - 36, 28, 44);
      }
      return;
    }
    const { x, y } = p;
    ellipse(x + 8, y + 6, 80, 17, "#1439345e");
    rect(x - 59, y - 65, 118, 69, "#a18b60");
    rect(x - 57, y - 62, 113, 9, "#c3ad7b");
    for (let row = 0; row < 6; row++)
      rect(x - 58, y - 48 + row * 10, 116, 2, "#8a7651");
    rect(x - 58, y + 3, 116, 8, "#5a5340");
    rect(x - 12, y - 35, 25, 42, "#243f3e");
    rect(x + 5, y - 29, 3, 4, "#d7be7b");
    rect(x - 45, y - 42, 23, 23, "#294c51");
    rect(x - 43, y - 40, 19, 18, "#82b5ab");
    rect(x - 34, y - 42, 3, 22, "#665e43");
    rect(x - 45, y - 31, 23, 3, "#665e43");
    rect(x + 24, y - 42, 23, 23, "#294c51");
    rect(x + 26, y - 40, 19, 18, "#82b5ab");
    rect(x + 35, y - 42, 3, 22, "#665e43");
    poly(
      [
        [x - 78, y - 62],
        [x - 52, y - 111],
        [x + 49, y - 111],
        [x + 78, y - 62],
      ],
      "#283e3e",
    );
    for (let row = 0; row < 6; row++) {
      let yy = y - 108 + row * 8,
        w = 102 + row * 9;
      rect(x - w / 2, yy, w, 7, p.color);
      for (let col = 0; col < w; col += 18)
        rect(x - w / 2 + col + (row % 2) * 7, yy, 2, 7, "#142f352b");
    }
    rect(x - 52, y - 112, 104, 4, "#d4ad73");
    rect(x - 78, y - 65, 156, 5, "#d0a779");
    if (p.id === "market") {
      for (let i = 0; i < 8; i++)
        rect(x - 61 + i * 15, y - 18, 15, 14, i % 2 ? "#e7c98f" : "#a75c46");
      rect(x - 64, y - 5, 5, 30, "#6e6545");
      rect(x + 59, y - 5, 5, 30, "#6e6545");
      rect(x - 61, y + 13, 42, 14, "#986d47");
      for (let i = 0; i < 5; i++) {
        rect(
          x - 57 + i * 7,
          y + 8 + (i % 2) * 2,
          6,
          7,
          ["#d8ae55", "#9cb45f", "#c17b4c"][i % 3],
        );
      }
    }
    if (p.id === "workshop") {
      rect(x + 25, y - 130, 19, 30, "#6d7162");
      rect(x + 22, y - 132, 25, 5, "#9c9b7e");
      if (prefs.effects)
        for (let i = 0; i < 4; i++) {
          let a = (time * 0.38 + i * 0.25) % 1;
          ellipse(
            x + 33 + Math.sin(a * 5) * 8,
            y - 139 - a * 50,
            7 + a * 9,
            5 + a * 6,
            `rgba(186,192,166,${(1 - a) * 0.28})`,
          );
        }
      rect(x - 54, y + 13, 32, 7, "#47575b");
      rect(x - 45, y + 20, 15, 10, "#364347");
    }
    if (p.id === "research") {
      rect(x + 58, y - 47, 7, 47, "#b0a67a");
      rect(x + 65, y - 41, 26, 18, "#7dafa3");
      text("+", x + 77, y - 27, 17, "#e1dfad");
    }
    if (p.id === "shipyard") {
      rect(x + 70, y - 16, 8, 35, "#7f6647");
      poly(
        [
          [x + 57, y - 12],
          [x + 82, y - 25],
          [x + 83, y + 16],
          [x + 59, y + 12],
        ],
        "#af8052",
      );
      line(
        [
          [x + 61, y - 9],
          [x + 77, y + 10],
        ],
        "#5e5140",
        3,
      );
    }
    if (p.id === "home" && s.home) {
      rect(x + 58, y - 57, 31, 60, "#b49a69");
      poly(
        [
          [x + 54, y - 59],
          [x + 70, y - 80],
          [x + 94, y - 59],
        ],
        "#61816e",
      );
      rect(x + 65, y - 40, 13, 17, "#92b7a4");
      for (let i = 0; i < s.home; i++)
        rect(x + 58 + i * 6, y + 9, 4, 5, "#d7ba79");
    }
    const flagX = x - 55,
      flutter = prefs.reduced ? 0 : Math.sin(time * 4 + x) * 5;
    rect(flagX, y - 127, 3, 31, "#bdb287");
    poly(
      [
        [flagX + 3, y - 127],
        [flagX + 31, y - 125 + flutter],
        [flagX + 29, y - 111 + flutter],
        [flagX + 3, y - 112],
      ],
      p.color,
    );
    rect(x - 63, y + 32, 126, 22, "#153332e6");
    text(p.name, x, y + 47, 12, hover === p.id ? "#ffe5a2" : "#d8dec1");
    if (hover === p.id) {
      c.strokeStyle = "#ebcb86";
      c.lineWidth = 2;
      c.strokeRect(x - 66, y + 30, 132, 26);
    }
  }
  function water(s, town) {
    const pal = palettes[(town ? 0 : s.area) % palettes.length] || palettes[0],
      flow = prefs.reduced ? time * 0.1 : time;
    rect(0, 0, 960, 560, pal[0]);
    for (let y = 10; y < 560; y += 18)
      for (let x = 0; x < 960; x += 44) {
        const offset = (flow * (s.area >= 4 ? 23 : 11) + y * 0.73) % 44;
        const bright = Math.sin(x * 0.031 + y * 0.08 + flow * 0.7);
        rect(
          x + offset,
          y,
          bright > 0.2 ? 18 : 8,
          2,
          bright > 0.5 ? pal[1] : "#ffffff08",
        );
      }
    if (prefs.effects)
      for (let i = 0; i < (art.ready ? 3 : 18); i++) {
        let x = (i * 131 + flow * 5) % 970,
          y = 205 + ((i * 59) % 335);
        rect(x, y, 2, 3, "#d8e6c859");
      }
  }
  function reeds(x, y) {
    for (let i = 0; i < 7; i++) {
      let bend = prefs.reduced ? 0 : Math.sin(time * 1.9 + i + x) * 3;
      line(
        [
          [x + i * 5, y],
          [x + i * 5 + bend - 3, y - 18 - (i % 3) * 5],
        ],
        i % 2 ? "#77925c" : "#4b734e",
        3,
      );
    }
  }
  function ground(s, town) {
    if (terrain(c, town, s.area)) {
      if (town && s.dock) {
        const image = art.images["village-ground"];
        c.save();
        c.imageSmoothingEnabled = true;
        c.drawImage(
          image,
          image.width * 0.405,
          image.height * 0.82,
          image.width * 0.08,
          image.height * 0.1,
          480,
          476,
          27 + s.dock * 16,
          46,
        );
        c.restore();
      }
      return;
    }
    if (town) {
      poly(
        [
          [20, 10],
          [874, 10],
          [866, 390],
          [838, 437],
          [779, 453],
          [500, 447],
          [477, 469],
          [367, 460],
          [345, 441],
          [80, 450],
          [25, 424],
        ],
        "#354f3d",
      );
      poly(
        [
          [26, 10],
          [866, 10],
          [858, 384],
          [824, 428],
          [768, 439],
          [490, 432],
          [471, 453],
          [371, 447],
          [351, 427],
          [85, 436],
          [32, 414],
        ],
        "#789060",
      );
      rect(48, 20, 800, 391, "#688653");
      for (let i = 0; i < 230; i++) {
        const x = 52 + ((i * 137) % 792),
          y = 22 + ((i * 61) % 410);
        rect(x, y, 4 + (i % 3) * 3, 2, i % 4 ? "#80955b" : "#536f48");
      }
      rect(75, 228, 745, 48, "#b6a574");
      rect(404, 40, 48, 395, "#b6a574");
      rect(150, 198, 46, 211, "#b6a574");
      rect(669, 204, 44, 211, "#b6a574");
      rect(177, 386, 535, 38, "#b6a574");
      for (let i = 0; i < 70; i++)
        rect(81 + ((i * 71) % 725), 232 + ((i * 13) % 37), 4, 2, "#d0bb85");
      ellipse(525, 253, 32, 16, "#9b9a6d");
      ellipse(525, 250, 25, 12, "#435c51");
      ellipse(525, 248, 19, 8, "#648d82");
      for (let i = 0; i < 5; i++)
        ripple(525, 247, (time * 0.65 + i * 0.32) % 1.6, 1.6, 15);
      for (let y = 435; y < 535; y += 12) rect(390, y, 98, 10, "#a38a59");
      rect(387, 431, 6, 104, "#5e5741");
      rect(487, 431, 6, 104, "#5e5741");
      for (let i = 0; i < 5; i++) {
        rect(388, 438 + i * 20, 8, 7, "#d3b477");
        rect(484, 438 + i * 20, 8, 7, "#d3b477");
      }
      if (s.dock) {
        for (let y = 473; y < 522; y += 10)
          rect(493, y, 28 + s.dock * 19, 8, "#ae925e");
        for (let i = 0; i < s.dock; i++)
          rect(514 + i * 18, 469, 6, 58, "#57583d");
      }
      text("CAIS", 438, 550, 12, "#d4e1bc");
      for (let i = 0; i < 16; i++) reeds(45 + i * 53, 436 + Math.sin(i) * 8);
      rect(300, 235, 24, 18, "#775c3f");
      rect(302, 231, 20, 5, "#af8952");
      rect(295, 254, 34, 5, "#5f513e");
      rect(570, 279, 55, 7, "#a48a58");
      rect(576, 286, 5, 10, "#635940");
      rect(614, 286, 5, 10, "#635940");
    } else {
      const green = (palettes[s.area % palettes.length] || palettes[0])[2];
      rect(0, 0, 960, 145, "#2c513e");
      rect(0, 0, 960, 126, green);
      for (let i = 0; i < 25; i++)
        rect(i * 42, 120 + Math.sin(i * 2) * 6, 48, 14, "#7f9363");
      rect(0, 140, 960, 11, "#b1a16c");
      rect(0, 151, 960, 7, "#536d50");
      for (let i = 0; i < 17; i++) reeds(i * 59, 154);
      rect(325, 151, 169, 129, "#494d3a");
      for (let y = 151; y < 275; y += 12) rect(328, y, 164, 9, "#a68d5b");
      rect(324, 145, 7, 139, "#665b40");
      rect(490, 145, 7, 139, "#665b40");
      for (let i = 0; i < 6; i++) {
        rect(323, 157 + i * 22, 9, 7, "#d1b27a");
        rect(489, 157 + i * 22, 9, 7, "#d1b27a");
      }
      rect(348, 194, 30, 22, "#7d6142");
      rect(350, 190, 26, 6, "#b39461");
      rect(351, 219, 24, 4, "#3d4538");
      for (let i = 0; i < (s.area === 1 ? 22 : 7); i++) {
        const x = (i * 131 + 62) % 940,
          y = 230 + ((i * 73) % 285);
        ellipse(x, y, 17, 6, "#153f3e55");
        poly(
          [
            [x - 15, y],
            [x - 5, y - 8],
            [x + 16, y - 3],
            [x + 19, y + 4],
            [x + 4, y + 8],
            [x - 14, y + 5],
          ],
          "#4c986a",
        );
        line(
          [
            [x, y],
            [x + 12, y - 3],
          ],
          "#a5be7c",
          1,
        );
        if (i % 3 === 0) {
          rect(x + 2, y - 5, 7, 5, "#edd0bb");
          rect(x + 4, y - 8, 3, 4, "#efead0");
        }
      }
      if (s.area === 2)
        for (let i = 0; i < 12; i++) {
          const x = (i * 143 + 40) % 935,
            y = 260 + ((i * 89) % 250);
          ellipse(x, y + 5, 25, 9, "#163c4259");
          poly(
            [
              [x - 23, y],
              [x - 16, y - 14],
              [x + 9, y - 19],
              [x + 24, y],
              [x + 9, y + 8],
            ],
            "#576e6b",
          );
          line(
            [
              [x - 14, y - 12],
              [x + 7, y - 15],
              [x + 17, y - 2],
            ],
            "#92a49a",
            4,
          );
          ripple(x + 19, y + 7, (time * 0.6 + i * 0.21) % 1.6, 1.6, 25);
        }
      if (s.area === 5 && !art.images["expedition-ground"]) {
        poly(
          [
            [750, 150],
            [960, 150],
            [960, 350],
            [918, 310],
            [885, 200],
          ],
          "#486e4c",
        );
        for (let i = 0; i < 8; i++) reeds(913 + i * 5, 210 + i * 15);
      }
    }
  }
  // 1.3: a vila cresce com o progresso do jogador (puramente visual).
  function villageGrowth(s) {
    const lv = 1 + Math.floor(Math.sqrt(s.xp / 35)),
      sway = prefs.reduced ? 0 : Math.sin(time * 1.6);
    // Canoas atracadas: uma a cada 5 pontos abertos (até 5), ao longo da margem esquerda.
    const moored = Math.min(5, Math.floor(s.unlocked.length / 5));
    for (let i = 0; i < moored && art.images["ribeirinha-atlas"]; i++)
      sprite(c, "ribeirinha-atlas", 6, 70 + i * 82, 470 + (i % 2) * 14 + (prefs.reduced ? 0 : Math.sin(time * 2 + i) * 1.2), 96, 29);
    // Bandeirinhas de festa entre as casas (nível 5+), mais fileiras com mais nível.
    if (lv >= 5) {
      const rows = lv >= 40 ? 3 : lv >= 20 ? 2 : 1,
        colors = ["#e85d4a", "#f5c451", "#4fae7a", "#4f9ae8", "#c77dff"];
      for (let r = 0; r < rows; r++) {
        const y0 = 120 + r * 150, x0 = 250, x1 = 700;
        c.strokeStyle = "#3b2a1a";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo((x0 + x1) / 2, y0 + 34, x1, y0);
        c.stroke();
        for (let k = 1; k < 18; k++) {
          const t = k / 18,
            x = x0 + (x1 - x0) * t,
            y = y0 + 2 * t * (1 - t) * 34;
          c.fillStyle = colors[(k + r) % colors.length];
          c.beginPath();
          c.moveTo(x - 6, y);
          c.lineTo(x + 6, y);
          c.lineTo(x + sway * 1.5, y + 13);
          c.fill();
        }
      }
    }
    // Varal de luzes (nível 15+): brilha à noite.
    if (lv >= 15) {
      const env = environmentAt(Date.now(), s.area),
        on = env.phase === "night" || env.phase === "dusk";
      for (let k = 0; k < 26; k++) {
        const x = 230 + k * 19,
          y = 300 + Math.sin(k * 0.6) * 6;
        ellipse(x, y, on ? 5 : 2.5, on ? 5 : 2.5, on ? "#ffd28966" : "#7a6a4a");
        if (on) ellipse(x, y, 2, 2, "#fff1c4");
      }
    }
  }
  function canoe(x, y, progress, anchored = false) {
    if (anchored && wantArt("boats-atlas")) {
      const tier = Math.max(1, getState().state.boat);
      if (tier > 3 && wantArt("boats-atlas2")) {
        const w = 190, h = 89;
        sprite(c, "boats-atlas2", tier - 4, x - w / 2, y - h + 22, w, h);
        return;
      }
      const w = tier === 3 ? 163 : 140,
        h = tier === 3 ? 84 : tier === 2 ? 43 : 35;
      sprite(c, "boats-atlas", tier - 1, x - w / 2, y - h + 19, w, h);
      return;
    }
    if (art.images["ribeirinha-atlas"]) {
      const bob = prefs.reduced ? 0 : Math.sin(time * 2 + progress) * 1.4;
      if (!anchored)
        for (let i = 0; i < 3; i++)
          ripple(
            x - 49 - i * 12,
            y + 8,
            (time * 0.7 + i * 0.45) % 1.8,
            1.8,
            20,
          );
      sprite(c, "ribeirinha-atlas", 6, x - 67, y - 15 + bob, 134, 40);
      if (!anchored) {
        actor(
          {
            x: x - 4,
            y: y + 3 + bob,
            shirt: "#b17a5d",
            skin: "#bc855d",
            name: "Joaquim",
            walking: false,
          },
          0.58,
        );
        const swing = prefs.reduced ? 0.2 : Math.sin(time * 3.5);
        line(
          [
            [x + 4, y - 12],
            [x + 30 + swing * 10, y + 20],
          ],
          "#b79b65",
          3,
        );
        line(
          [
            [x + 30 + swing * 10, y + 20],
            [x + 36 + swing * 10, y + 32],
          ],
          "#ddc18a",
          6,
        );
        if (swing > 0.75) ripple(x + 36, y + 33, (time * 1.3) % 1, 1, 14);
      }
      return;
    }
    const bob = prefs.reduced ? 0 : Math.sin(time * 2.5 + progress) * 2;
    if (!anchored) {
      for (let i = 0; i < 4; i++)
        ripple(x - 44 - i * 10, y + 10, (time * 0.8 + i * 0.3) % 1.6, 1.6, 26);
    }
    c.save();
    c.translate(x, y + bob);
    ellipse(0, 12, 58, 9, "#122f3d4d");
    poly(
      [
        [-66, 0],
        [-43, -13],
        [43, -13],
        [67, 0],
        [43, 17],
        [-43, 17],
      ],
      "#4f4434",
    );
    poly(
      [
        [-59, -1],
        [-40, -9],
        [40, -9],
        [59, 0],
        [38, 10],
        [-38, 10],
      ],
      "#af8051",
    );
    poly(
      [
        [-43, 0],
        [-29, -5],
        [29, -5],
        [44, 1],
        [27, 7],
        [-27, 7],
      ],
      "#5d5140",
    );
    rect(-24, -7, 7, 21, "#cba56a");
    rect(22, -7, 7, 21, "#cba56a");
    if (!anchored) {
      actor(
        {
          x: 0,
          y: 2,
          shirt: "#b17a5d",
          skin: "#bc855d",
          face: 1,
          name: "Canoeiro",
          walking: false,
        },
        0.6,
      );
      const paddle = prefs.reduced ? 0.4 : Math.sin(time * 4);
      line(
        [
          [2, -13],
          [25 + paddle * 14, 23],
        ],
        "#c0ad78",
        3,
      );
      poly(
        [
          [23 + paddle * 14, 20],
          [32 + paddle * 14, 24],
          [29 + paddle * 14, 36],
          [24 + paddle * 14, 32],
        ],
        "#d0b580",
      );
      if (paddle > 0.7) ripple(31, 33, (time * 2) % 1, 1, 12);
    }
    c.restore();
  }
  // Peixe ilustrativo da disputa: uma espécie do ambiente atual (a real só é conhecida no resultado).
  function hooked(s) {
    const pool = fish.filter((f) => f.area === s.area);
    return pool[(s.caught || 0) % pool.length].id;
  }
  function fishSprite(x, y, size, style = 0, angle = 0, silhouette = false) {
    if (art.images["species-atlas"] && style >= 0 && style <= 999) {
      c.save();
      c.translate(x, y);
      c.rotate(angle + (prefs.reduced ? 0 : Math.sin(time * 8 + x) * 0.035));
      if (silhouette) c.globalAlpha = 0.16;
      drawSpecies(c, style, 0, 0, 78 * size);
      c.restore();
      return;
    }
    if (art.images["fish-atlas"]) {
      c.save();
      c.translate(x, y);
      c.rotate(angle + (prefs.reduced ? 0 : Math.sin(time * 8 + x) * 0.035));
      if (silhouette) c.globalAlpha = 0.16;
      const w = 64 * size,
        index = fishArtIndex(style),
        height = [30, 38, 43, 34, 29, 26][index] * size;
      sprite(c, "fish-atlas", index, -w / 2, -height / 2, w, height);
      c.restore();
      return;
    }
    const colors = [
      ["#b8bc82", "#71845d"],
      ["#d6a960", "#8b643f"],
      ["#88b7af", "#476f73"],
      ["#ae7257", "#754a3f"],
      ["#c0c9b4", "#798e85"],
    ][style % 5];
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    const tail = prefs.reduced ? 0 : Math.sin(time * 13 + x) * 3;
    const base = silhouette ? "#102f3c55" : colors[0],
      dark = silhouette ? "#163c4659" : colors[1];
    poly(
      [
        [-18, 0],
        [-31, -11 + tail],
        [-30, 11 + tail],
      ],
      dark,
    );
    poly(
      [
        [-20, -5],
        [-8, -13],
        [12, -11],
        [23, -3],
        [24, 4],
        [11, 12],
        [-8, 11],
        [-19, 5],
      ],
      base,
    );
    poly(
      [
        [-9, -11],
        [1, -21],
        [9, -12],
      ],
      dark,
    );
    poly(
      [
        [-1, 10],
        [5, 18],
        [10, 10],
      ],
      dark,
    );
    rect(15, -4, 4, 4, silhouette ? "#244c51" : "#233d3e");
    rect(18, 5, 8, 2, dark);
    if (!silhouette) {
      rect(-13, -4, 5, 10, dark);
      rect(-3, -7, 4, 13, dark);
      rect(6, -7, 3, 9, dark);
      rect(5, -9, 10, 2, "#e0d8aa");
    }
    c.restore();
  }
  function fauna(town, s) {
    if (prefs.reduced) return;
    for (let i = 0; i < (prefs.quality === "high" ? 7 : 4); i++) {
      const x = ((time * (12 + i * 2) + i * 189) % 1100) - 60,
        y = (town ? 490 : 245) + ((i * 71) % (town ? 50 : 260));
      fishSprite(
        x,
        y,
        0.5 + (i % 2) * 0.16,
        i,
        Math.sin(time * 0.7 + i) * 0.15,
        true,
      );
    }
    if (prefs.effects) {
      for (let i = 0; i < 3; i++) {
        const x = ((time * (33 + i * 5) + i * 340) % 1180) - 110,
          y = 56 + ((i * 87) % 240) + Math.sin(time * 0.7 + i) * 12,
          w = Math.sin(time * 9 + i) * 5;
        line(
          [
            [x - 11, y + w],
            [x, y],
            [x + 11, y + w],
          ],
          "#ebdfb8",
          3,
        );
        line(
          [
            [x - 5, y + 2],
            [x, y],
            [x + 5, y + 2],
          ],
          "#77877d",
          2,
        );
      }
      if (town) {
        for (let i = 0; i < 3; i++) {
          const x = 90 + i * 300 + Math.sin(time * 0.9 + i) * 26,
            y = 300 + Math.cos(time * 1.1 + i) * 20;
          rect(x - 4, y, 4, 4, "#efc269");
          rect(x + 2, y - 2, 4, 4, "#d28758");
          rect(x, y, 2, 7, "#30493e");
        }
      }
    }
  }
  function fishing(view) {
    const s = view.state;
    let duration = view.cycle ?? 12,
      p = clamp((view.tick + sinceTick) / duration, 0, 0.999),
      stage =
        p < 0.13
          ? "cast"
          : p < 0.38
            ? "wait"
            : p < 0.47
              ? "strike"
              : p < 0.82
                ? "fight"
                : "reel";
    const a = sim.player,
      active = s.auto,
      pose =
        result && resultAge < 1.6 && !result.escaped
          ? "celebrate"
          : active
            ? stage === "cast" && p < 0.055
              ? "cast-back"
              : stage
            : "walk";
    fisherTip = null;
    actor(a, 1.7, pose);
    if (!fisherTip && result && !result.escaped && resultAge < 0.8) {
      fishSprite(
        a.x,
        a.y - 87 - Math.sin(resultAge * 6) * 8,
        0.85,
        result.id,
        -0.2,
      );
    }
    if (!active) return;
    const ox = a.x + (stage === "fight" ? 16 : stage === "strike" ? 20 : 27),
      oy =
        a.y -
        (stage === "cast"
          ? 57
          : stage === "strike"
            ? 61
            : stage === "reel"
              ? 46
              : 39),
      cast = smooth(clamp(p / 0.13, 0, 1));
    let bx = castTarget.x,
      by = castTarget.y;
    if (stage === "cast") {
      bx = mix(ox, castTarget.x, cast);
      by = mix(oy, castTarget.y, cast) - Math.sin(cast * Math.PI) * 105;
    }
    if (stage === "wait") {
      bx += Math.sin(time * 2.5) * 5;
      by += Math.sin(time * 3.5) * 3;
    }
    if (stage === "strike") {
      bx += Math.sin(time * 20) * 12;
      by += Math.sin(time * 24) * 6;
    }
    if (stage === "fight") {
      bx += Math.sin(time * 5.1) * 49;
      by += Math.sin(time * 3.8) * 28;
    }
    if (stage === "reel") {
      let r = smooth((p - 0.82) / 0.18);
      bx = mix(castTarget.x + Math.sin(time * 7) * 20, ox + 13, r);
      by = mix(castTarget.y, a.y + 18, r);
    }
    const tension =
      stage === "fight"
        ? 0.5 + Math.sin(time * 7) * 0.3
        : stage === "strike"
          ? 0.9
          : 0.2;
    let tipx =
        ox +
        34 +
        (stage === "cast"
          ? -Math.cos(cast * Math.PI) * 34
          : Math.sin(time * 8) * tension * 7),
      tipy = oy - 71 + (stage === "fight" ? Math.sin(time * 6) * 12 : 0);
    // Com o pescador 0.8 a vara já está no sprite: a linha sai da ponta desenhada.
    if (fisherTip) {
      tipx = fisherTip.x + (prefs.reduced ? 0 : Math.sin(time * 8) * tension * 2);
      tipy = fisherTip.y;
    } else {
    line(
      [
        [ox, oy],
        [ox + 24, oy - 43],
        [tipx, tipy],
      ],
      "#d7b978",
      4,
    );
    line(
      [
        [ox, oy],
        [ox + 24, oy - 43],
      ],
      "#7b6544",
      2,
    );
    }
    const slack = stage === "wait" ? 28 : stage === "cast" ? 16 : 4;
    c.strokeStyle = lineColor(currentLook()) || (stage === "fight" ? "#e9d597" : "#d2dfcfa8");
    c.lineWidth = stage === "fight" ? 2 : 1.5;
    c.beginPath();
    c.moveTo(tipx, tipy);
    c.quadraticCurveTo((tipx + bx) / 2, (tipy + by) / 2 + slack, bx, by);
    c.stroke();
    rect(bx - 3, by - 8, 7, 12, "#efe6b9");
    rect(bx - 3, by - 8, 7, 5, "#ce6f4d");
    rect(bx - 1, by - 12, 2, 5, "#e6d6a1");
    if (stage !== "cast")
      for (let i = 0; i < 3; i++)
        ripple(
          bx,
          by + 8,
          (time * (stage === "fight" ? 2.6 : 0.8) + i * 0.53) % 1.6,
          1.6,
          stage === "fight" ? 48 : 24,
        );
    if (stage === "strike") {
      rect(bx - 19, by - 96, 38, 43, "#f0ce86");
      text("!", bx, by - 64, 31, "#473c33");
      if (prefs.effects && Math.sin(time * 24) > 0.8) burst(bx, by + 8, 4);
    }
    if (stage === "fight") {
      const leap = Math.max(0, Math.sin(((p - 0.47) / 0.35) * Math.PI * 3));
      ellipse(bx + 8, by + 17, 31, 7, "#10343d66");
      fishSprite(
        bx + 9,
        by - 15 - leap * 65,
        1.1,
        hooked(view.state),
        -0.35 + Math.sin(time * 9) * 0.3,
      );
      if (prefs.effects && Math.sin(time * 18) > 0.92) burst(bx, by + 5, 4);
      // Cabo de guerra: peixe de um lado, vara do outro; a faixa mostra quem está puxando.
      const pull = clamp(tension, 0.1, 1), hot = tension > 0.7;
      pill(24, 82, 250, 34, "#0d2a30e6", hot ? "#df9971" : "#e8c57f88");
      text("🎣", 44, 105, 16, "#ffffff");
      pill(62, 94, 172, 10, "#34545a");
      pill(62, 94, Math.max(10, 172 * pull), 10, hot ? "#ff8a5c" : "#7be3a2");
      fishSprite(62 + 172 * pull, 99, 0.42, hooked(s), hot && !prefs.reduced ? Math.sin(time * 22) * 0.25 : 0);
    }
    if (stage === "reel") {
      fishSprite(bx, by - 5, 0.8, hooked(s), -0.6);
      if (prefs.effects && Math.sin(time * 16) > 0.9) burst(bx, by, 3);
    }
    const over = result && resultAge < 1.6, step = over ? 5 : { cast: 0, wait: 1, strike: 2, fight: 3, reel: 4 }[stage] ?? 0, won = over && !result.escaped;
    pill(24, 18, 250, 54, "#0d2a30e6", stage === "strike" && !over ? "#ffd86b" : over ? (won ? "#7be3a2" : "#df9971") : "#e8c57f88");
    text(over ? (won ? "🐟" : "💨") : ["🎣", "👀", "❗", "💪", "🌀"][step], 48, 52, 22, "#ffffff");
    for (let i = 0; i < 5; i++) pill(72 + i * 38, 57, 32, 5, i < step ? (over && !won ? "#df9971" : "#7be3a2") : i === step ? "#ffd86b" : "#34545a");
    text(
      over ? (result.escaped ? "O PEIXE ESCAPOU" : "CAPTURA CONCLUÍDA") : {
        cast: "ARREMESSO",
        wait: "À ESPERA DO MOVIMENTO",
        strike: "FISGADA!",
        fight: "PEIXE NA LINHA",
        reel: "RECOLHENDO",
      }[stage],
      72,
      46,
      14,
      "#e6d5a7",
      "left",
    );
  }
  const floaters = [];
  let lastDt = 0;
  // Números flutuantes de XP/ouro sobre o pescador.
  function drawFloaters(dt) {
    const a = sim.player;
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.age += dt;
      if (f.age > 1.8) {
        floaters.splice(i, 1);
        continue;
      }
      if (f.age < 0) continue;
      const rise = prefs.reduced ? 0 : f.age * 34;
      c.save();
      c.globalAlpha = Math.min(1, (1.8 - f.age) / 0.5);
      c.font = "700 18px Georgia, serif";
      c.textAlign = "center";
      c.lineWidth = 4;
      c.strokeStyle = "#0b1d1f";
      c.strokeText(f.text, a.x + 46, a.y - 150 - rise);
      c.fillStyle = f.color;
      c.fillText(f.text, a.x + 46, a.y - 150 - rise);
      c.restore();
    }
  }
  // Pontos de pesca: anzol no ponto escolhido, bolhas e sombras no ponto com cardume.
  function spots(view) {
    const st = view.state, shoal = shoalSpot(st.area, Date.now()), sel = Number.isInteger(st.spot) ? st.spot : -1;
    if (sel >= 0) castTarget = { x: SPOT_XY[sel][0], y: SPOT_XY[sel][1] };
    for (let i = 0; i < SPOTS; i++) {
      const [x, y] = SPOT_XY[i], on = i === sel, sh = i === shoal;
      if (sh) {
        for (let k = 0; k < 4; k++) {
          const a = time * 1.3 + k * 1.7;
          ellipse(x + Math.cos(a) * 18, y + Math.sin(a * 1.4) * 7, 9, 3.5, "rgba(10,30,40,.45)");
          const by = y - ((time * 22 + k * 9) % 26);
          ellipse(x - 12 + k * 8, by, 2.2, 2.2, "rgba(220,250,255,.75)");
        }
      }
      ellipse(x, y, on ? 26 : 20, on ? 9 : 7, on ? "rgba(255,216,107,.4)" : "rgba(255,255,255,.22)");
      if (on) {
        const bob = Math.sin(time * 3) * 3;
        line([[x, y - 34 + bob], [x, y - 14 + bob]], "#e8eef0", 2);
        line([[x, y - 14 + bob], [x + 3, y - 6 + bob], [x - 4, y - 4 + bob], [x - 7, y - 10 + bob]], "#e8eef0", 2.5);
        text(sh ? "📍🐟" : "📍", x, y - 42 + bob, 18, "#ffd86b");
      } else text(sh ? "🐟 cardume" : "🎣", x, y - 14, sh ? 14 : 16, sh ? "#bff6ff" : "#ffffff");
      if (on && sh) text("🎯 +0,01%", x, y + 24, 12, "#7be3a2");
    }
  }
  // Fundo do cartão de captura: o palco do elemento da espécie (o mesmo da ficha). Carrega só quando aparece.
  const stages = {};
  function stageOf(id) {
    const k = ELEMENTS[fishElement(id)]?.id;
    if (!k || typeof Image === "undefined") return null;
    if (!stages[k]) { stages[k] = new Image(); stages[k].src = `assets/art/ficha/${k}.webp`; }
    return stages[k].complete && stages[k].naturalWidth ? stages[k] : null;
  }
  // Caixa arredondada com borda opcional (reto onde o canvas não tem roundRect).
  function pill(x, y, w, h, color, edge) {
    if (!c.roundRect) return rect(x, y, w, h, color);
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(h / 2, 16));
    c.fillStyle = color;
    c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 2; c.stroke(); }
  }
  function captureCard() {
    if (!result || resultAge > 2.7) return;
    const enter = clamp(resultAge / 0.24, 0, 1),
      leave = clamp((2.7 - resultAge) / 0.4, 0, 1),
      alpha = prefs.reduced ? 1 : Math.min(enter, leave),
      y = 12 - (prefs.reduced ? 0 : (1 - smooth(enter)) * 24);
    // Aviso compacto no canto superior direito: não cobre o registro (inferior esquerdo), a barra de chefe (topo central) nem o pescador.
    c.save();
    c.globalAlpha = alpha;
    if (!result.escaped) {
      const rare = result.golden || result.newSpecies || result.record || result.grade === "S";
      const accent = result.golden ? "#ffe18a" : rare ? "#f5c451" : "#e8c57f";
      const pop = prefs.reduced ? 1 : 0.8 + 0.2 * smooth(clamp(resultAge / 0.35, 0, 1)), st = stageOf(result.id);
      pill(583, y - 3, 368, 102, accent);
      pill(586, y, 362, 96, "#0d2a30");
      if (st) {
        const sw = st.naturalWidth, sh = sw * (96 / 150);
        c.save();
        if (c.roundRect) { c.beginPath(); c.roundRect(586, y, 150, 96, [16, 0, 0, 16]); c.clip(); }
        c.drawImage(st, 0, Math.max(0, (st.naturalHeight - sh) * 0.6), sw, Math.min(sh, st.naturalHeight), 586, y, 150, 96);
        c.restore();
      }
      if (rare && !prefs.reduced) ellipse(661, y + 48, 46 + Math.sin(time * 6) * 5, 34 + Math.sin(time * 6) * 4, accent + "33");
      fishSprite(661, y + 50, 1.45 * pop, result.id, -0.08);
      const headline = result.golden ? "✦ EXEMPLAR DOURADO" : result.newSpecies ? "NOVA ESPÉCIE!" : result.record ? "NOVO RECORDE!" : "CAPTURA";
      text(headline, 750, y + 24, 11, accent, "left", 140);
      text(result.name, 750, y + 50, 16, "#f2e7bf", "left", 190);
      text("⚖ " + result.weight + " kg   📏 " + result.length + " cm", 750, y + 76, 12, "#bcd8cb", "left", 150);
      if (result.grade) {
        const gc = { S: "#f5c451", A: "#9fe0a8", B: "#8fc7e8", C: "#c9d3c6", D: "#a3a39a" }[result.grade] || "#c9d3c6";
        ellipse(922, y + 24, 18, 18, gc);
        ellipse(922, y + 24, 15, 15, "#0a2226");
        text(result.grade, 922, y + 31, 19, gc);
      }
    }
    // Escape: o quadro de fase (canto superior esquerdo) já avisa; não repetimos aqui.
    c.restore();
  }
  function draw(view) {
    if (art.loading) {
      rect(0, 0, 960, 560, "#102d33");
      text("Preparando o porto…", 480, 285, 22, "#d9c48e");
      return;
    }
    const s = view.state,
      town = view.town;
    if (art.ready && groundPending(town, s.area)) {
      rect(0, 0, 960, 560, "#102d33");
      text("Chegando ao ponto de pesca…", 480, 285, 22, "#d9c48e");
      return;
    }
    c.save();
    // Small, bounded impulse only during the hook; disabled by reduced motion.
    if (!town && s.auto && prefs.effects && !prefs.reduced && view.phase === 2)
      c.translate(Math.sin(time * 38) * 1.3, Math.cos(time * 31));
    water(s, town);
    ground(s, town);
    surfaceFlow(town, s.area);
    if (art.ready && !town) {
      if (s.area === 1 && !art.images["lake-ground"]) {
        for (const [x, y, w] of [
          [150, 300, 74],
          [785, 405, 92],
          [215, 490, 65],
        ])
          sprite(c, "ribeirinha-atlas", 11, x, y, w, w * 0.67);
      }
      if (s.area === 2 && !art.images["stream-ground"]) {
        sprite(c, "ribeirinha-atlas", 10, 115, 295, 95, 58);
        sprite(c, "ribeirinha-atlas", 10, 780, 430, 127, 79);
      }
      if (s.area === 5) {
        sprite(c, "ribeirinha-atlas", 10, 834, 380, 126, 79);
      }
    }
    const boatX = ((time * (town ? 27 : 22) + 185) % 1210) - 120;
    if (!prefs.reduced) canoe(boatX, town ? 498 : 472, 0);
    if (town && s.boat) canoe(570 + s.dock * 9, 504, 0, true);
    if (town) villageGrowth(s);
    fauna(town, s);
    const entities = [];
    if (town) {
      for (const p of places)
        entities.push({ y: p.y, draw: () => house(p, s) });
      // Placas por cima de todos: ninguém tapa o nome da casa.
      if (art.ready) for (const p of places) entities.push({ y: 9999, draw: () => label(p.name, p.x, p.y + 43, hover === p.id) });
      for (let i = 0; i < (art.ready ? 5 : 19); i++) {
        let x = art.ready
            ? i % 2
              ? 930
              : 28
            : i < 10
              ? 32 + i * 91
              : 34 + (i % 2) * 822,
          y = art.ready
            ? 110 + i * 67
            : i < 10
              ? 65 + (i % 3) * 11
              : 125 + (i - 10) * 36;
        entities.push({ y, draw: () => tree(x, y, i) });
      }
      for (const n of sim.npcs)
        entities.push({
          y: n.y,
          draw: () => {
            actor(n, 0.88, "walk", n.face);
            if (n.pause > 0.7 && n.routeIndex === 2) {
              const msg =
                n.name === "Rosa"
                  ? "Peixe fresquinho!"
                  : n.name === "Bento"
                    ? "Hora da oficina."
                    : "Bom dia, vizinhança!";
              rect(n.x - 72, n.y - 85, 144, 22, "#f0dfb5");
              text(msg, n.x, n.y - 70, 10, "#344940");
            }
          },
        });
      entities.push({
        y: sim.player.y,
        draw: () => actor(sim.player, 1.05, "walk", sim.player.face),
      });
    } else {
      // Árvores de moldura só nas placas antigas da Amazônia; os cenários próprios (6+) já trazem a sua mata.
      for (let i = 0; i < (art.ready ? (s.area >= 6 ? 0 : 2) : 18); i++) {
        const x = art.ready ? (i ? 936 : 23) : i * 58 + 12,
          y = art.ready ? 130 + i * 35 : 85 + (i % 3) * 20;
        entities.push({ y, draw: () => tree(x, y, i) });
      }
      if (s.area === 3 && !art.images["flood-ground"])
        for (const [x, y, kind] of [
          [48, 356, 0],
          [150, 475, 3],
          [929, 421, 8],
        ])
          entities.push({ y, draw: () => tree(x, y, kind) });
      entities.push({ y: sim.player.y, draw: () => fishing(view) });
    }
    entities.sort((a, b) => a.y - b.y);
    entities.forEach((e) => e.draw());
    if (sim.marker && sim.player.path.length) {
      const m = sim.marker;
      c.strokeStyle = "#e9cc88";
      c.lineWidth = 2;
      c.strokeRect(m.x - 9, m.y - 5, 18, 10);
      line(
        [
          [m.x - 13, m.y],
          [m.x + 13, m.y],
        ],
        "#e9cc88",
        1,
      );
    }
    if (!town) spots(view);
    atmosphere(view);
    drawParticles();
    if (!town) {
      drawFloaters(lastDt);
      captureCard();
    }
    if (town) {
      rect(20, 20, 276, 30, "#133336db");
      text(
        sim.player.walking
          ? "A CAMINHO DO SEU DESTINO"
          : "PORTO DAS ÁGUAS · VILA VIVA",
        34,
        40,
        12,
        "#e4d7ab",
        "left",
      );
    }
    c.restore();
    if (transition > 0 && !prefs.reduced) {
      c.fillStyle = `rgba(9,29,32,${(transition / 0.45) * 0.48})`;
      c.fillRect(0, 0, 960, 560);
    }
  }
  // Vila viva: fumaça nas chaminés, lanternas com reflexo na água e vaga-lumes ao escurecer.
  function villageLife(phase) {
    if (!prefs.effects) return;
    const t = prefs.reduced ? 1.3 : time,
      dark = phase === "night" || phase === "dusk";
    for (const p of places) {
      if (p.id === "home" || p.id === "market") {
        for (let i = 0; i < 3; i++) {
          const a = (t * 0.2 + i * 0.33 + p.x * 0.01) % 1;
          ellipse(p.x + 30 + Math.sin(a * 5 + p.x) * 8, p.y - 128 - a * 40, 4 + a * 8, 3 + a * 5, `rgba(214,214,190,${(1 - a) * 0.22})`);
        }
      }
      if (dark) {
        const f = 0.8 + Math.sin(t * 7 + p.x) * 0.12 + Math.sin(t * 13 + p.y) * 0.08;
        c.save();
        c.globalCompositeOperation = "lighter";
        for (const dx of [-52, 52]) {
          const x = p.x + dx, y = p.y - 74, g = c.createRadialGradient?.(x, y, 1, x, y, 46 * f);
          if (g) {
            g.addColorStop(0, "#ffcf7aee");
            g.addColorStop(0.18, "#ffac4a77");
            g.addColorStop(1, "#ff9a3000");
            c.fillStyle = g;
            c.fillRect(x - 50, y - 50, 100, 100);
          }
        }
        c.restore();
      }
    }
    if (!dark) return;
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 155, w = 16 + Math.sin(t * 1.7 + i) * 6;
      ellipse(x, 486 + (i % 3) * 16, w, 2, "#ffca7a88");
      ellipse(x, 493 + (i % 3) * 16, w * 0.6, 1.5, "#ffca7a5c");
    }
    for (let i = 0; i < 22; i++) {
      const x = 60 + ((i * 163) % 840) + Math.sin(t * 0.6 + i * 2.1) * 26,
        y = 150 + ((i * 97) % 300) + Math.cos(t * 0.8 + i * 1.7) * 16,
        on = Math.max(0, Math.sin(t * 1.9 + i * 1.3));
      if (on < 0.15) continue;
      ellipse(x, y, 8, 8, `rgba(214,255,130,${on * 0.28})`);
      ellipse(x, y, 2.4, 2.4, `rgba(244,255,190,${on * 0.95})`);
    }
  }
  // Rio vivo: pingos na chuva, brilho do sol de dia, raios ao amanhecer e vaga-lumes à noite.
  function riverLife(phase, wet) {
    if (!prefs.effects) return;
    const t = prefs.reduced ? 1.3 : time;
    if (wet) {
      for (let i = 0; i < 26; i++) {
        const a = (t * 1.3 + i * 0.37) % 1, k = Math.floor(t * 1.3 + i * 0.37);
        ellipse((i * 173 + k * 97) % 960, 60 + ((i * 89 + k * 61) % 480), 3 + a * 11, 1.5 + a * 5, `rgba(214,240,240,${(1 - a) * 0.28})`);
      }
      return;
    }
    if (phase === "dawn" || phase === "dusk") {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 4; i++) {
        const x = 40 + i * 210 + Math.sin(t * 0.2 + i) * 24;
        // Feixe macio: camadas cada vez mais estreitas, sumindo em direção à água.
        const g = c.createLinearGradient?.(0, 0, 0, 470), rgb = phase === "dawn" ? "255,223,160" : "255,154,80";
        g?.addColorStop?.(0, `rgba(${rgb},.05)`);
        g?.addColorStop?.(1, `rgba(${rgb},0)`);
        for (let k = 0; k < 5; k++) poly([[x + k * 7, 0], [x + 70 - k * 7, 0], [x + 270 - k * 14, 470], [x + 130 + k * 14, 470]], g || `rgba(${rgb},.02)`);
      }
      c.restore();
      return;
    }
    const night = phase === "night";
    for (let i = 0; i < 24; i++) {
      const on = Math.max(0, Math.sin(t * 1.8 + i * 1.37));
      if (on < 0.2) continue;
      const x = 30 + ((i * 191) % 900) + (night ? Math.sin(t * 0.6 + i * 2.1) * 24 : 0), y = 70 + ((i * 113) % 440) + (night ? Math.cos(t * 0.8 + i) * 14 : 0);
      if (night) ellipse(x, y, 8, 8, `rgba(214,255,130,${on * 0.26})`);
      ellipse(x, y, night ? 2.4 : 1 + on * 4, night ? 2.4 : 1.2, night ? `rgba(244,255,190,${on * 0.95})` : `rgba(255,255,235,${on * 0.5})`);
    }
  }
  function atmosphere(view) {
    if (prefs.atmosphere === false) return;
    const env = environmentAt(view.clock ?? Date.now(), view.state.area);
    if (env.phase === "night") {
      rect(0, 0, 960, 560, "#071f4947");
      for (const p of places) {
        if (view.town) {
          ellipse(p.x + 5, p.y - 41, 20, 14, "#e6b66b16");
          ellipse(p.x + 5, p.y - 41, 8, 7, "#ffd28935");
        }
      }
    } else if (env.phase === "dusk") rect(0, 0, 960, 560, "#b66b5020");
    else if (env.phase === "dawn") rect(0, 0, 960, 560, "#aecc9f12");
    const wet = env.weather === "rain" || weatherAt(view.clock ?? Date.now()).id === "chuva";
    if (view.town) villageLife(env.phase);
    else {
      riverLife(env.phase, wet);
      if (prefs.effects) placeLife(c, view.state.area, time, { reduced: prefs.reduced, night: env.phase === "night", wet });
    }
    if (prefs.effects && !prefs.reduced && wet) {
      for (let i = 0; i < (!view.town && lifeOf(view.state.area) === "snow" ? 0 : 68); i++) {
        const x = (i * 137 - time * 76) % 1020,
          y = (i * 79 + time * 310) % 590;
        line(
          [
            [x, y],
            [x - 3, y + 10],
          ],
          "#c7dfd336",
          1,
        );
      }
    }
    if (prefs.effects && env.weather === "mist") {
      for (let i = 0; i < 4; i++) {
        const x = 160 + i * 250 + Math.sin(time * 0.09 + i) * 80;
        ellipse(x, 225 + i * 62, 210, 25, "#c0d8c009");
      }
    }
  }
  function frame(stamp = 0) {
    if (disposed) return;
    const delta =
      lastFrame === null ? 1 / 60 : clamp((stamp - lastFrame) / 1000, 0, 0.1);
    lastFrame = stamp;
    frameDebt += delta;
    const interval = 1 / (prefs.quality === "high" ? 60 : 30);
    if (frameDebt >= interval - 0.0005) {
      const dt = Math.min(frameDebt, 0.1);
      frameDebt = 0;
      if (!globalThis.document?.hidden) {
        let view = getState();
        view = { ...view, tick: view.tick ?? 0, cycle: view.cycle ?? 12 };
        const key = view.town ? "town" : "fish:" + view.state.area;
        if (previousView !== key) {
          previousView = key;
          sim.setTown(view.town);
          transition = 0.45;
          castTarget = { x: 626, y: 365 };
        }
        if (view.state.auto && !previousAuto && !view.town)
          sim.moveTo(412, 244);
        previousAuto = view.state.auto;
        if (view.tick !== lastTick) {
          lastTick = view.tick;
          sinceTick = 0;
        } else if (view.state.auto) sinceTick = Math.min(sinceTick + dt, 1);
        if (view.result && view.result.seq !== lastSeq && !view.result.escaped && view.result.xpGain)
          floaters.push({ text: "+" + view.result.xpGain + " XP", age: 0, color: "#9fe0a8" });
        if (view.result && view.result.seq !== lastSeq && view.result.route === "sell")
          floaters.push({ text: "+" + view.result.value + " ouro", age: -0.35, color: "#f5d98f" });
        if (view.result && view.result.seq !== lastSeq) {
          lastSeq = view.result.seq;
          result = view.result;
          resultAge = 0;
          if (!view.town)
            burst(535, 315, 24, result.escaped ? "water" : "gold");
        }
        resultAge += dt;
        lastDt = dt;
        transition = Math.max(0, transition - dt);
        time += prefs.reduced ? dt * 0.35 : dt;
        sim.update(dt, keys);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.age += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 160 * dt;
          if (p.age >= p.life) particles.splice(i, 1);
        }
        follow(view, dt);
        try { draw(view); } catch (err) { if (!frame.warned) { frame.warned = true; console.error("cena:", err); } }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  // Celular: o mundo fica maior que a tela e a câmera acompanha o pescador. Arrastar com o dedo manda na câmera por um tempo.
  const pan = canvas.parentElement?.id === "world-pan" ? canvas.parentElement : null;
  let span = 0, seen = 0, spanAt = 9, handsOff = 0, wasTown = null;
  const hold = () => (handsOff = 6);
  pan?.addEventListener?.("touchstart", hold, { passive: true });
  pan?.addEventListener?.("wheel", hold, { passive: true });
  function follow(view, dt) {
    if (!pan) return;
    spanAt += dt; handsOff -= dt;
    if (spanAt > 1) { spanAt = 0; span = canvas.offsetWidth || 0; seen = pan.clientWidth || 0; }
    if (span <= seen + 2) return;
    if (wasTown !== view.town) { wasTown = view.town; handsOff = 0; pan.scrollLeft = goal(view); return; }
    if (handsOff > 0) return;
    const gap = goal(view) - pan.scrollLeft;
    if (Math.abs(gap) > 2) pan.scrollLeft += Math.sign(gap) * Math.max(1, Math.abs(gap) * Math.min(1, dt * 3));
  }
  const goal = (view) => clamp(((view.town ? sim.player.x : 570) / 960) * span - seen / 2, 0, span - seen);
  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * 960) / r.width,
      y: ((e.clientY - r.top) * 560) / r.height,
    };
  }
  const click = (e) => {
    canvas.focus?.({ preventScroll: true });
    const p = pointer(e),
      view = getState();
    if (view.town) {
      const building = places.find(
        (b) => Math.abs(p.x - b.x) < 78 && p.y > b.y - 120 && p.y < b.y + 57,
      );
      if (building) {
        sim.visit(building.id);
        onAction("destination", building.name);
        return;
      }
      if (p.y > 445 && p.x > 380 && p.x < 535) {
        sim.visit("fish");
        onAction("destination", "Cais");
        return;
      }
      if (walkable(p.x, p.y, true)) sim.moveTo(p.x, p.y);
    } else if (walkable(p.x, p.y, false)) {
      if (view.state.auto) onAction("pause");
      sim.moveTo(p.x, p.y);
    } else if (p.y > 180) {
      const near = SPOT_XY.map(([x, y], i) => [Math.hypot(p.x - x, (p.y - y) * 1.6), i]).sort((a, b) => a[0] - b[0])[0];
      if (near[0] < 70) {
        const [x, y] = SPOT_XY[near[1]];
        castTarget = { x, y };
        burst(x, y, 10);
        onAction("spot", near[1]);
        return;
      }
      castTarget = { x: clamp(p.x, 515, 860), y: clamp(p.y, 285, 480) };
      burst(castTarget.x, castTarget.y, 8);
      onAction("target");
    }
  };
  const mousemove = (e) => {
    const p = pointer(e);
    hover = getState().town
      ? places.find(
          (b) => Math.abs(p.x - b.x) < 78 && p.y > b.y - 120 && p.y < b.y + 57,
        )?.id
      : null;
    canvas.style.cursor = hover ? "pointer" : "crosshair";
  };
  const keydown = (e) => {
    const key = e.key.toLowerCase();
    if (
      [
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        "w",
        "a",
        "s",
        "d",
        "e",
      ].includes(key) &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey
    ) {
      e.preventDefault();
      if (key === "e") {
        sim.interact();
        return;
      }
      keys.add(key);
      if (!getState().town && getState().state.auto) onAction("pause");
    }
  };
  const keyup = (e) => keys.delete(e.key.toLowerCase());
  const blur = () => keys.clear();
  canvas.addEventListener("click", click);
  canvas.addEventListener("mousemove", mousemove);
  canvas.addEventListener("keydown", keydown);
  canvas.addEventListener("keyup", keyup);
  canvas.addEventListener("blur", blur);
  frame(0);
  return {
    visit: (id) => sim.visit(id),
    setPreferences(next) {
      prefs = { ...prefs, ...next };
      if (prefs.reduced) particles.length = 0;
    },
    inspect: () => ({
      player: { x: sim.player.x, y: sim.player.y, walking: sim.player.walking },
      npcs: sim.npcs.map((n) => ({ x: n.x, y: n.y, name: n.name })),
      particles: particles.length,
      preferences: { ...prefs },
    }),
    dispose() {
      disposed = true;
      globalThis.cancelAnimationFrame?.(raf);
      for (const [type, fn] of [
        ["click", click],
        ["mousemove", mousemove],
        ["keydown", keydown],
        ["keyup", keyup],
        ["blur", blur],
      ])
        canvas.removeEventListener?.(type, fn);
    },
  };
}
