// Arte dos cinco equipamentos por faixa de nível (folha 5×4). Só desenho: força e custo continuam em data.js.
export const GEAR_TIERS = [{ min: 1, name: "Simples" }, { min: 10, name: "Reforçado" }, { min: 100, name: "Nobre" }, { min: 500, name: "Lendário" }];
const COL = { rod: 0, reel: 1, line: 2, hook: 3, bait: 4 };
export const gearTier = (n) => GEAR_TIERS.reduce((k, t, i) => (n >= t.min ? i : k), 0);
export const gearArt = (id, n, cls = "") => `<span class="gear-art t${gearTier(n)} ${cls}" style="background-position:${COL[id] * 25}% ${(gearTier(n) * 100) / 3}%" aria-hidden="true"></span>`;
