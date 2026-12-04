import { regions } from "./art-regions.js";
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
];
export const artFiles = [...files, ...areaArt.slice(1), "boats-atlas", "lake-bank"];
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
    artFiles.map(
      (name) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => {
            images[name] = image;
            resolve();
          };
          image.onerror = resolve;
          image.src = new URL(
            "../assets/art/" + name + ".png",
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
export function terrain(ctx, town, area = 0) {
  const name = town
      ? "village-ground"
      : art.images[areaArt[area]]
        ? areaArt[area]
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
      const lakeBank = art.images["lake-bank"] || art.images["fishing-ground"];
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
        c.globalAlpha = 0.19;
        c.fillStyle = [
          "#255c57",
          "#548b70",
          "#537d8e",
          "#193e3a",
          "#407483",
          "#174961",
        ][area];
        c.fillRect(0, 175, 960, 385);
        c.restore();
      }
      if (town || area !== 1 || art.images["lake-bank"])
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
export function fishThumb(id, extra = "") {
  const i = fishArtIndex(id);
  return `<span class="fish-thumb ${extra}" style="background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%" aria-hidden="true"></span>`;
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
