// Vida de cada lugar: neve no frio, folhas no outono, pétalas, névoa, pássaros, poeira e peixes saltando.
// Só desenho; tudo sai do relógio da cena, sem guardar estado nem mexer na economia.
const LIFE = {
  snow: [15, 18, 26, 28], leaves: [19, 41, 45], green: [9, 12, 16, 25, 40, 47], petals: [35, 36],
  mist: [12, 28, 33, 42], birds: [10, 11, 13, 20, 22, 27, 29, 30, 32, 34, 37, 39, 44], motes: [6, 17, 24, 38],
  glints: [14, 21, 23, 31, 48], dust: [43, 46, 49], drift: [7, 8],
};
const TINT = {
  leaves: ["#e2762b", "#f0a83a", "#c4452a"], green: ["#8fbf4d", "#b9cf5a", "#6f9c3c"], petals: ["#ffa52e", "#ffc45a", "#f07d2a"],
};
export const lifeOf = (area) => Object.keys(LIFE).find((k) => LIFE[k].includes(area)) || "";
const frac = (n) => n - Math.floor(n);
const seed = (i) => frac(Math.sin(i * 127.1 + 11.7) * 43758.5453);

export function placeLife(c, area, time, { reduced = false, night = false, wet = false } = {}) {
  const t = reduced ? 1.3 : time, kind = lifeOf(area);
  const dot = (x, y, rx, ry, color, a = 1, turn = 0) => {
    if (x < 285 && y < 82) return; // não cobre a plaquinha da pesca
    c.globalAlpha = a; c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); c.fill();
  };
  c.save();
  if (kind === "snow")
    for (let i = 0; i < 54; i++) {
      const r = 1 + seed(i) * 2, y = frac(seed(i + 90) + t * (0.025 + r * 0.012)) * 580 - 10;
      dot(frac(seed(i + 40) + t * 0.004) * 1000 - 20 + Math.sin(t * 0.7 + i) * 14, y, r, r, "#ffffff", 0.8 * Math.min(1, (570 - y) / 160));
    }
  else if (TINT[kind]) {
    const colors = area === 36 ? ["#ffb3cf", "#ffd3e2", "#f58fb5"] : TINT[kind];
    for (let i = 0; i < 13; i++) {
      // Cai, pousa na água e some deixando um anel.
      const p = frac(seed(i) + t * (0.05 + seed(i + 7) * 0.025)), land = 250 + seed(i + 20) * 270, x0 = seed(i + 50) * 960;
      const fall = Math.min(1, p / 0.72), rest = Math.max(0, (p - 0.72) / 0.28), x = x0 + Math.sin(fall * 9 + i) * 26 + rest * 16, y = -12 + (land + 12) * fall;
      if (rest > 0 && rest < 0.5) { c.globalAlpha = 0.35 * (1 - rest * 2); c.strokeStyle = "#f4ffff"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, 4 + rest * 26, 2 + rest * 11, 0, 0, Math.PI * 2); c.stroke(); }
      dot(x, y, 4.6, rest ? 2 : 1.2 + Math.abs(Math.sin(t * 2.4 + i)) * 1.6, colors[i % 3], 0.92 * (1 - rest * rest), rest ? 0.3 : t * 1.4 + i);
    }
  } else if (kind === "mist")
    for (let i = 0; i < 7; i++) {
      const x = frac(seed(i) + t * 0.006 * (i % 2 ? 1 : -1)) * 1300 - 170, y = 170 + i * 34;
      for (let k = 0; k < 4; k++) dot(x, y + Math.sin(t * 0.3 + i) * 5, 210 - k * 44, 26 - k * 5, "#eef8f4", 0.028);
    }
  else if (kind === "motes")
    for (let i = 0; i < 16; i++) {
      const a = Math.max(0, Math.sin(t * 0.9 + i * 2.3)), x = seed(i) * 960 + Math.sin(t * 0.35 + i) * 30, y = 60 + seed(i + 30) * 330 + Math.cos(t * 0.28 + i * 2) * 18;
      dot(x, y, 6, 6, "#e9ff9a", a * 0.12); dot(x, y, 1.7, 1.7, "#fbffd0", a * 0.85);
    }
  else if (kind === "glints")
    for (let i = 0; i < 20; i++) {
      const a = Math.max(0, Math.sin(t * 1.5 + i * 1.9)), x = 20 + seed(i) * 920, y = 235 + seed(i + 60) * 300, s = 2 + a * 5;
      dot(x, y, s, 0.9, "#ffffff", a * 0.75); dot(x, y, 0.9, s * 0.7, "#ffffff", a * 0.75);
    }
  else if (kind === "dust")
    for (let i = 0; i < 24; i++) dot(frac(seed(i) + t * (0.012 + seed(i + 5) * 0.02)) * 1000 - 20, 90 + seed(i + 33) * 400 + Math.sin(t * 0.6 + i) * 9, 1.6, 1.1, "#ffe2a6", 0.5);
  else if (kind === "birds" && !night && !wet) {
    // Um bando pequeno atravessa o céu de vez em quando (rosado na Laguna Rosada).
    const p = frac(t / 26 + 0.28) * 1.7;
    if (p < 1) for (let i = 0; i < 5; i++) {
      const x = -60 + p * 1080 - Math.abs(i - 2) * 24, y = 46 + (i - 2) * 11 + Math.sin(p * 7) * 10, f = Math.sin(t * 9 + i) * 6;
      c.globalAlpha = 0.9; c.strokeStyle = area === 22 ? "#f2708f" : "#fffaf0"; c.lineWidth = 2.4; c.lineCap = "round";
      c.beginPath(); c.moveTo(x - 9, y - f); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 9, y - f); c.stroke();
    }
  }
  if (!reduced) {
    // Peixe salta longe do píer, em um ponto diferente a cada vez.
    const turn = Math.floor(t / 7), p = (t / 7 - turn) * 7;
    const x0 = 600 + seed(turn) * 170, y0 = 290 + seed(turn + 3) * 150, dir = turn % 2 ? -1 : 1;
    const ring = (x, age) => { if (age <= 0 || age >= 1) return; c.globalAlpha = 0.6 * (1 - age); c.strokeStyle = "#f2ffff"; c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y0, 5 + age * 26, 2 + age * 9, 0, 0, Math.PI * 2); c.stroke(); };
    ring(x0, p); ring(x0 + dir * 54, p - 0.85); ring(x0 + dir * 54, p - 1.05);
    if (p < 0.85) {
      const k = p / 0.85, x = x0 + dir * 54 * k, y = y0 - Math.sin(k * Math.PI) * 44, a = Math.atan2(-Math.cos(k * Math.PI) * 138, dir * 54);
      const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
      dot(x, y, 11, 4.6, "#3f6f78", 1, a); dot(...at(0.5, dir * 1.4), 9, 2.4, "#d9efe9", 0.95, a); dot(...at(7, -dir), 1, 1, "#10252a");
      c.globalAlpha = 1; c.fillStyle = "#3f6f78"; c.beginPath(); c.moveTo(...at(-9, 0)); c.lineTo(...at(-17, -5)); c.lineTo(...at(-17, 5)); c.closePath(); c.fill();
    }
  }
  c.restore();
}
