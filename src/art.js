import { drawLook } from "./cosmetics.js?v=2.0.0-f6fa7732";
import { regions } from "./art-regions.js?v=2.0.0-f6fa7732";
import { regions as worldRegions, regionOf } from "./data.js?v=2.0.0-f6fa7732";
export const art = { images: {}, version: 0, ready: false, loading: false };
const files = [
  "ribeirinha-atlas",
  "characters-atlas",
  "fish-atlas",
  "village-ground",
  "fishing-ground",
  "fishing-poses",
];
export const areaArt = [
  "fishing-ground",
  "lake-ground",
  "stream-ground",
  "flood-ground",
  "channel-ground",
  "expedition-ground",
  // 6 a 9 têm cenário próprio (spots/); estas placas são só a reserva enquanto ele baixa.
  "flood-ground",
  "channel-ground",
  "stream-ground",
  "expedition-ground",
];
export const artFiles = [...files, ...new Set(areaArt.slice(1)), "boats-atlas", "lake-bank", "fisher-poses", "fisher-hatless", "species-atlas", "npcs", "boats-atlas2"];
// Só isto é baixado na abertura; o restante vem quando a cena precisa (wantArt).
const startFiles = [...files, "fisher-poses", "species-atlas", "npcs"];
let makeSurface = null;
const cache = new Map();
export function installArt(images, surfaceFactory) {
  art.images = { ...images };
  art.ready = files.every((f) => !!images[f]);
  art.version++;
  art.loading = false;
  cache.clear();
  if (surfaceFactory) makeSurface = surfaceFactory;
}
export async function preloadArt() {
  if (typeof globalThis.Image !== "function") return false;
  art.loading = true;
  const images = {};
  await Promise.all(
    startFiles.map(
      (name) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => {
            images[name] = image;
            resolve();
          };
          image.onerror = resolve;
          image.src = new URL(
            "../assets/art/" + name + ".webp",
            import.meta.url,
          ).href;
        }),
    ),
  );
  installArt(images);
  return art.ready;
}
function surface(w, h) {
  if (makeSurface) return makeSurface(w, h);
  if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(w, h);
  const canvas = globalThis.document?.createElement?.("canvas");
  if (canvas?.getContext) {
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }
  return null;
}
export function sprite(ctx, name, index, x, y, width, height, flip = false) {
  const image = art.images[name],
    r = regions[name]?.[index];
  if (!image || !r) return false;
  height ??= (width * r[3]) / r[2];
  const key =
    name + ":" + index + ":" + Math.ceil(width) + ":" + Math.ceil(height);
  let cached = cache.get(key);
  if (!cached) {
    const canvas = surface(Math.ceil(width), Math.ceil(height));
    if (canvas) {
      const c = canvas.getContext("2d");
      c.imageSmoothingEnabled = true;
      c.drawImage(image, ...r, 0, 0, canvas.width, canvas.height);
      cached = canvas;
      cache.set(key, canvas);
    }
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  if (flip) {
    ctx.translate(x + width, y);
    ctx.scale(-1, 1);
    x = 0;
    y = 0;
  }
  if (cached) ctx.drawImage(cached, x, y, width, height);
  else ctx.drawImage(image, ...r, x, y, width, height);
  ctx.restore();
  return true;
}
// Imagens sob demanda: devolve a imagem pronta ou dispara o download (nova tentativa após 30 s se falhar).
const requested = new Map();
const artUrl = (name) =>
  name.startsWith("spot-") ? "spots/" + name + ".jpg"
    : name.startsWith("fish-sheet-") ? "fish/" + name.slice(5) + ".webp"
      : name + ".webp";
export function wantArt(name) {
  if (art.images[name]) return art.images[name];
  if (typeof globalThis.Image !== "function") return undefined;
  const asked = requested.get(name);
  if (asked && (!asked.failed || Date.now() - asked.failed < 30000)) return undefined;
  const entry = { failed: 0, tried: !!asked };
  requested.set(name, entry);
  const image = new Image();
  image.onload = () => {
    art.images[name] = image;
    requested.delete(name);
    // A margem do lago entra na mesma rasterização do terreno.
    if (name === "lake-bank") for (const k of [...cache.keys()]) if (k.includes(":terrain:")) cache.delete(k);
  };
  image.onerror = () => { entry.failed = Date.now(); };
  image.src = new URL("../assets/art/" + artUrl(name), import.meta.url).href;
  return undefined;
}
const groundOf = (area) => (area >= 6 ? "spot-" + area : areaArt[area]);
// true enquanto o cenário do ponto está baixando pela primeira vez; se falhar, a cena usa o fundo reserva.
export function groundPending(town, area = 0) {
  if (town) return false;
  const name = groundOf(area);
  if (!name || wantArt(name)) return false;
  const asked = requested.get(name);
  return !!asked && !asked.failed && !asked.tried;
}
export function terrain(ctx, town, area = 0) {
  if (!town) wantArt(groundOf(area) || "fishing-ground");
  const fallback = area >= 10 ? worldRegions[regionOf(area)]?.base : areaArt[area];
  const name = town
      ? "village-ground"
      : art.images["spot-" + area]
        ? "spot-" + area
        : art.images[fallback]
          ? fallback
          : "fishing-ground",
    image = art.images[name];
  if (!image) return false;
  const key = name + ":terrain:" + (town ? 0 : area);
  let cached = cache.get(key);
  if (!cached) {
    cached = surface(960, 560);
    if (cached) {
      const c = cached.getContext("2d");
      c.imageSmoothingEnabled = true;
      c.drawImage(image, 0, 0, 960, 560);
      // Lago: a placa original tem céu/horizonte em vista lateral. Cobre a faixa superior
      // com a margem de mata vista de cima (mesma linguagem dos outros ambientes), com
      // transição em degradê para a água. PNG original preservado.
      const lakeBank = (!town && area === 1 && wantArt("lake-bank")) || art.images["fishing-ground"];
      if (!town && area === 1 && lakeBank) {
        const bank = lakeBank,
          band = surface(960, 230);
        if (band) {
          const b = band.getContext("2d");
          b.imageSmoothingEnabled = true;
          // lake-bank já é a faixa recortada; fishing-ground (fallback) usa seus 40% superiores.
          const srcH = bank === art.images["lake-bank"] ? bank.height : bank.height * 0.4;
          b.drawImage(bank, 0, 0, bank.width, srcH, 0, 0, 960, 230);
          const g = b.createLinearGradient(0, 0, 0, 230);
          g.addColorStop(0, "#000");
          g.addColorStop(0.62, "#000");
          g.addColorStop(1, "rgba(0,0,0,0)");
          b.globalCompositeOperation = "destination-in";
          b.fillStyle = g;
          b.fillRect(0, 0, 960, 230);
          c.drawImage(band, 0, 0);
          // Sombra da copa sobre a água, como nos demais ambientes.
          const sh = c.createLinearGradient(0, 150, 0, 260);
          sh.addColorStop(0, "rgba(6,30,28,0.35)");
          sh.addColorStop(1, "rgba(6,30,28,0)");
          c.fillStyle = sh;
          c.fillRect(0, 150, 960, 110);
        }
      }
      if (!town && area > 0) {
        c.save();
        c.globalCompositeOperation = "soft-light";
        c.globalAlpha = area >= 6 ? 0 : 0.19;
        c.fillStyle = [
          "#255c57",
          "#548b70",
          "#537d8e",
          "#193e3a",
          "#407483",
          "#174961",
          "#0d1f2a",
          "#6b5a3a",
          "#2f6b5a",
          "#3d6a7a",
        ][area] || "#000000";
        c.fillRect(0, 175, 960, 385);
        c.restore();
      }
      cache.set(key, cached);
    }
  }
  ctx.drawImage(cached || image, 0, 0, 960, 560);
  return true;
}
export const cacheStats = () => ({
  sprites: cache.size,
  ready: art.ready,
  version: art.version,
});
export function fishArtIndex(id) {
  if (id === 7 || id === 10 || id === 9) return 1;
  if (id === 5 || id === 6 || id === 3 || id === 4 || id === 13 || id === 29)
    return 2;
  if (id === 15) return 4;
  if (id === 8 || id === 11 || id === 12 || id === 18) return 5;
  if (id >= 20 && id !== 28 && id !== 29) return 3;
  return 0;
}
// 0.8: uma ilustração por espécie (species-atlas, grade 10×5 de 256×128).
// 1.0: espécies 50–999 em folhas de 100 (10×10 células de 160×80) em assets/art/fish/sheet-K.webp.
const SHEET_CELL = [160, 80];
const sheetOf = (id) => [Math.floor((id - 50) / 100), (id - 50) % 100];
export function fishThumb(id, extra = "") {
  if (id >= 50) {
    const [k, c] = sheetOf(id);
    return `<span class="fish-thumb sheet ${extra}" style="background-image:url('assets/art/fish/sheet-${k}.webp');background-position:${((c % 10) * 100) / 9}% ${(Math.floor(c / 10) * 100) / 9}%" aria-hidden="true"></span>`;
  }
  return `<span class="fish-thumb species ${extra}" style="background-position:${((id % 10) * 100) / 9}% ${Math.floor(id / 10) * 25}%" aria-hidden="true"></span>`;
}
export function drawSpecies(ctx, id, x, y, width) {
  if (id >= 50) {
    const [k, cell] = sheetOf(id),
      image = art.images["fish-sheet-" + k];
    if (!image) {
      wantArt("fish-sheet-" + k);
      return false;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(image, (cell % 10) * SHEET_CELL[0], Math.floor(cell / 10) * SHEET_CELL[1], SHEET_CELL[0], SHEET_CELL[1], x - width / 2, y - width / 4, width, width / 2);
    ctx.restore();
    return true;
  }
  const image = art.images["species-atlas"];
  if (!image || id < 0 || id > 49) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(image, (id % 10) * 256, Math.floor(id / 10) * 128, 256, 128, x - width / 2, y - width / 4, width, width / 2);
  ctx.restore();
  return true;
}

export function actorSprite(ctx, name, index, x, y, height, flip = false) {
  const image = art.images[name],
    r = regions[name]?.[index];
  if (!image || !r) return false;
  const rows = name === "fishing-poses" ? 2 : 4,
    referenceHeight = (image.height / rows) * 0.94,
    scale = height / referenceHeight,
    center = (((index % 4) + 0.5) * image.width) / 4;
  const pivot = flip ? r[0] + r[2] - center : center - r[0];
  return sprite(
    ctx,
    name,
    index,
    x - pivot * scale,
    y - r[3] * scale,
    r[2] * scale,
    r[3] * scale,
    flip,
  );
}

// Pescador 0.8 (base Grok, recortado): grade 4×2 de células 512×600, pés em [200, 570].
// Poses: 0 parado, 1 andando, 2 arremesso, 3 espera, 4 disputa, 5 recolher, 6 comemorar, 7 sentado.
export const FISHER = { cell: [512, 600], feet: [200, 570], tips: [[385, 548], [375, 542], [353, 185], [414, 380], [364, 268], [378, 346], [340, 304], [418, 350]] };
// Desenha o pescador com os pés em (x, y); height = altura da célula na tela. Devolve a ponta da vara.
let fisherLook = null;
// Visual equipado (ou provado) do jogador; null = pescador padrão.
export function setFisherLook(look) {
  fisherLook = look && Object.values(look).some(Boolean) ? look : null;
}
export const currentLook = () => fisherLook;
export function drawFisher(ctx, pose, x, y, height, flip = false, look = fisherLook) {
  // Com chapéu equipado, usa o pescador sem o chapéu de palha: o acessório substitui, não sobrepõe.
  const image = (look?.hat && wantArt("fisher-hatless")) || art.images["fisher-poses"];
  if (!image) return null;
  const [W, H] = FISHER.cell,
    k = height / H,
    sx = (pose % 4) * W,
    sy = Math.floor(pose / 4) * H,
    left = x - FISHER.feet[0] * k,
    top = y - FISHER.feet[1] * k;
  const base = (filter = "none") => {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if (filter !== "none") ctx.filter = filter;
    if (flip) {
      ctx.translate(x, 0);
      ctx.scale(-1, 1);
      ctx.translate(-x, 0);
    }
    ctx.drawImage(image, sx, sy, W, H, left, top, W * k, H * k);
    ctx.restore();
  };
  if (look) drawLook(ctx, look, { pose, left, top, k, x, footY: y, flip, height: height * 0.85, drawBase: base });
  else base();
  const [tx, ty] = FISHER.tips[pose];
  const px = left + tx * k;
  return { x: flip ? 2 * x - px : px, y: top + ty * k };
}

// Moradores 0.9 (base Grok): 6 células 360×520, pés em (180,505). Ordem: Rosa, Bento, Joaquim, Lia, Caio, Nara.
export const NPC_INDEX = { Rosa: 0, Bento: 1, Joaquim: 2, Lia: 3, Caio: 4, Nara: 5 };
export function drawNpc(ctx, index, x, y, height, flip = false, step = 0, walking = false) {
  const image = art.images["npcs"];
  if (!image || index === undefined) return false;
  const k = height / 520,
    phase = Math.sin(step * 1.6),
    bob = walking ? Math.abs(phase) * 4 : Math.sin(step * 0.15) * 0.6,
    tilt = walking ? phase * 0.06 : 0,
    // passo: comprime ao apoiar o pé e estica no meio do passo
    sy = walking ? 1 - Math.abs(Math.cos(step * 1.6)) * 0.05 : 1,
    sx = walking ? 1 + Math.abs(Math.cos(step * 1.6)) * 0.03 : 1;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(x, y - bob);
  ctx.rotate(tilt);
  ctx.scale(sx * (flip ? -1 : 1), sy);
  ctx.drawImage(image, index * 360, 0, 360, 520, -180 * k, -505 * k, 360 * k, 520 * k);
  ctx.restore();
  return true;
}
