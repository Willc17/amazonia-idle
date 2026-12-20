// Ícones ilustrados (SVG autoral, sem dependência nem licença externa) para Aquário, Comunidade, Mochila e Visual.
// gi(nome, tamanho, cor?) → <svg> com gradiente, contorno escuro e brilho, no estilo "pintado" dos ícones do jogo.
const O = 'stroke="#1b1207" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const g = (id, a, b) => `<linearGradient id="gi-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const F = (id) => `fill="url(#gi-${id})"`;
const HL = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>`;

// Cada ícone: [gradientes, corpo]. Coordenadas em 48×48.
const ICONS = {
  fish: [g("fish", "#7fe3ff", "#1f7fc9") + g("fin", "#ffd76a", "#e08a1e"),
    `<path d="M6 24c6-9 18-12 28-6l8-6v24l-8-6C24 36 12 33 6 24Z" ${F("fish")} ${O}/><path d="M18 16c2 4 2 12 0 16" fill="none" ${O}/><path d="M22 14l4-6 4 7" ${F("fin")} ${O}/><circle cx="12" cy="22" r="2.4" fill="#1b1207"/>${HL("M12 18c5-4 12-5 17-3")}`],
  team: [g("team", "#fff1a8", "#f0a21e"), `<path d="M24 4l6 13 14 1.5-10.5 9.5 3 14L24 35l-12.5 7 3-14L4 18.5 18 17Z" ${F("team")} ${O}/>${HL("M20 15l4-7 3 6")}`],
  nursery: [g("pot", "#e9925a", "#9c4a1f") + g("leaf", "#9ff07a", "#2f9d4a"),
    `<path d="M12 30h24l-3 14H15Z" ${F("pot")} ${O}/><path d="M10 26h28v5H10Z" ${F("pot")} ${O}/><path d="M24 26V14" ${O} fill="none"/><path d="M24 17C14 18 9 10 10 5c8 0 14 4 14 12Z" ${F("leaf")} ${O}/><path d="M24 20c8 0 13-7 13-12-7 0-13 4-13 12Z" ${F("leaf")} ${O}/>`],
  shop: [g("shop", "#ffb36b", "#d9542b") + g("shopb", "#fff3c4", "#f2c15a"),
    `<path d="M8 16h32l-3 27H11Z" ${F("shop")} ${O}/><path d="M17 16v-4a7 7 0 0 1 14 0v4" fill="none" ${O}/><circle cx="24" cy="29" r="6" ${F("shopb")} ${O}/><path d="M24 26v6" ${O}/>${HL("M12 20h8")}`],
  crown: [g("crown", "#fff1a8", "#e39b1b"), `<path d="M6 16l9 9 9-15 9 15 9-9-4 24H10Z" ${F("crown")} ${O}/><circle cx="24" cy="30" r="3.5" fill="#e8473b" ${O}/><circle cx="14" cy="32" r="2.5" fill="#4fa3e0" ${O}/><circle cx="34" cy="32" r="2.5" fill="#5fd068" ${O}/>${HL("M10 38h28")}`],
  tower: [g("tower", "#d8d0e8", "#6f6690") + g("door", "#ffd76a", "#c9771e"),
    `<path d="M14 44V16h20v28Z" ${F("tower")} ${O}/><path d="M11 16V7h5v4h4V7h8v4h4V7h5v9Z" ${F("tower")} ${O}/><path d="M20 44v-9a4 4 0 0 1 8 0v9Z" ${F("door")} ${O}/><path d="M22 22h4v6h-4Z" fill="#ffd76a" ${O}/>${HL("M17 19v20")}`],
  target: [g("tgt", "#ff8a7a", "#c22a2a"), `<circle cx="22" cy="26" r="17" ${F("tgt")} ${O}/><circle cx="22" cy="26" r="11" fill="#fff" ${O}/><circle cx="22" cy="26" r="5" ${F("tgt")} ${O}/><path d="M22 26 42 6M36 5l6 1 1 6" fill="none" ${O}/>`],
  trophy: [g("trophy", "#fff1a8", "#d98a12"), `<path d="M14 6h20v10a10 10 0 0 1-20 0Z" ${F("trophy")} ${O}/><path d="M14 9H7c0 7 4 10 8 10M34 9h7c0 7-4 10-8 10" fill="none" ${O}/><path d="M21 26h6v8h-6ZM14 34h20v8H14Z" ${F("trophy")} ${O}/>${HL("M18 10v6")}`],
  calc: [g("calc", "#9be7d8", "#2c8c7c"), `<rect x="10" y="4" width="28" height="40" rx="5" ${F("calc")} ${O}/><rect x="15" y="9" width="18" height="8" rx="2" fill="#e9fff6" ${O}/><g fill="#fff" ${O}><rect x="15" y="22" width="6" height="5" rx="1"/><rect x="27" y="22" width="6" height="5" rx="1"/><rect x="15" y="32" width="6" height="5" rx="1"/><rect x="27" y="32" width="6" height="5" rx="1" fill="#ffd76a"/></g>`],
  book: [g("book", "#8ad8ff", "#2d6fb8"), `<path d="M24 10C18 6 10 6 5 8v32c5-2 13-2 19 2 6-4 14-4 19-2V8c-5-2-13-2-19 2Z" ${F("book")} ${O}/><path d="M24 10v32" ${O}/>${HL("M9 13c4-1 8-1 11 1")}`],
  scale: [g("scale", "#ffffff", "#9bd"), `<path d="M24 4C33 16 38 24 38 31a14 14 0 0 1-28 0c0-7 5-15 14-27Z" ${F("scale")} ${O}/>${HL("M17 28c0-4 2-8 5-12")}`],
  pearl: [g("shell", "#ffc2d6", "#c8607e") + g("pearl", "#ffffff", "#c9d6ea"),
    `<path d="M4 30c0-12 9-22 20-22s20 10 20 22Z" ${F("shell")} ${O}/><path d="M24 8v22M14 11l5 19M34 11l-5 19" fill="none" ${O}/><circle cx="24" cy="33" r="9" ${F("pearl")} ${O}/><circle cx="21" cy="30" r="2.5" fill="#fff"/>`],
  fragment: [g("frag", "#d8b8ff", "#6a3fd0"), `<path d="M24 3l13 15-13 27L11 18Z" ${F("frag")} ${O}/><path d="M11 18h26M24 3l-5 15 5 27 5-27Z" fill="none" ${O}/>${HL("M17 16l5-8")}`],
  ticket: [g("ticket", "#ffe08a", "#e08a1e"), `<path d="M4 14h40v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8Z" ${F("ticket")} ${O}/><path d="M16 14v22" stroke="#1b1207" stroke-width="2" stroke-dasharray="3 3"/><path d="M28 19l2 4 4 .5-3 3 1 4.5-4-2-4 2 1-4.5-3-3 4-.5Z" fill="#e8473b" ${O}/>`],
  egg: [g("egg", "#fffbe8", "#e8d6a6"), `<path d="M24 4c9 0 16 15 16 25a16 16 0 0 1-32 0C8 19 15 4 24 4Z" ${F("egg")} ${O}/><circle cx="18" cy="24" r="3" fill="#5fd068"/><circle cx="29" cy="31" r="4" fill="#4fa3e0"/><circle cx="26" cy="15" r="2.4" fill="#ff7f8e"/>${HL("M16 14c2-4 4-6 6-7")}`],
  potion: [g("potion", "#ff9a8a", "#d12f2f"), `<path d="M19 4h10v6M19 10h10" fill="none" ${O}/><path d="M19 10v8C11 21 8 27 8 32a16 12 0 0 0 32 0c0-5-3-11-11-14v-8Z" fill="#e9fbff" ${O}/><path d="M9 31c4 3 26 3 30 0a15 11 0 0 1-30 0Z" ${F("potion")} ${O}/>${HL("M14 28c0-3 2-6 5-8")}`],
  potion2: [g("potion2", "#d6a8ff", "#6a2fd0"), `<path d="M19 4h10v6M19 10h10" fill="none" ${O}/><path d="M19 10v8C11 21 8 27 8 32a16 12 0 0 0 32 0c0-5-3-11-11-14v-8Z" fill="#e9fbff" ${O}/><path d="M9 28c4 3 26 3 30 0 1 2 1 3 1 4a16 12 0 0 1-32 0c0-1 0-2 1-4Z" ${F("potion2")} ${O}/><path d="M24 33l2-4 2 4-2 4Z" fill="#fff"/>`],
  revive: [g("heart", "#ff9ec0", "#d1306a"), `<path d="M24 42S5 30 5 17A10 10 0 0 1 24 12a10 10 0 0 1 19 5c0 13-19 25-19 25Z" ${F("heart")} ${O}/><path d="M24 20v12M18 26h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
  hook: [g("hook", "#e6eef5", "#7c8a99"), `<path d="M30 4v26a10 10 0 0 1-20 0v-6l6 5" fill="none" stroke="#1b1207" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 4v26a10 10 0 0 1-20 0v-6l6 5" fill="none" stroke="url(#gi-hook)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="6" r="4" fill="#ffd76a" ${O}/>`],
  bait: [g("bait", "#ffb0b8", "#d9566a"), `<path d="M8 36c6 6 14-2 10-8s0-12 8-9 14-2 10-9" fill="none" stroke="#1b1207" stroke-width="9" stroke-linecap="round"/><path d="M8 36c6 6 14-2 10-8s0-12 8-9 14-2 10-9" fill="none" stroke="url(#gi-bait)" stroke-width="5.5" stroke-linecap="round"/><circle cx="36" cy="10" r="1.4" fill="#1b1207"/>`],
  sword: [g("blade", "#ffffff", "#9fb3c8") + g("hilt", "#ffd76a", "#b86a12"), `<path d="M40 4 18 26l4 4L44 8Z" ${F("blade")} ${O}/><path d="M12 24l12 12M15 33l-8 8" fill="none" stroke="#1b1207" stroke-width="6" stroke-linecap="round"/><path d="M12 24l12 12M15 33l-8 8" fill="none" stroke="url(#gi-hilt)" stroke-width="3" stroke-linecap="round"/>`],
  xp: [g("xp", "#b8f0ff", "#2d8fd8"), `<path d="M24 3l5 15h16l-13 9 5 16-13-10-13 10 5-16L3 18h16Z" ${F("xp")} ${O}/><text x="24" y="31" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" stroke="#1b1207" stroke-width=".8">XP</text>`],
  coin: [g("coin", "#fff1a8", "#d98a12"), `<circle cx="24" cy="24" r="19" ${F("coin")} ${O}/><circle cx="24" cy="24" r="13" fill="none" stroke="#b86a12" stroke-width="2"/><path d="M24 16v16M28 19c-6-3-10 3-4 5s2 8-4 5" fill="none" stroke="#7a3f05" stroke-width="2.4" stroke-linecap="round"/>${HL("M12 18c2-4 5-6 9-7")}`],
  wave: [g("wave", "#8ae4ff", "#1f6fb8"), `<path d="M4 30c6-14 16-18 26-14-6 0-9 6-4 10 6 4 12 0 18-4v18H4Z" ${F("wave")} ${O}/>${HL("M10 30c4-7 9-10 15-11")}`],
  // Comunidade
  pass: [g("pass", "#ffd76a", "#e0701e"), `<rect x="6" y="9" width="36" height="33" rx="5" fill="#fff" ${O}/><path d="M6 14a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v6H6Z" ${F("pass")} ${O}/><path d="M15 5v8M33 5v8" ${O}/><path d="M17 31l5 5 10-11" fill="none" stroke="#2f9d4a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`],
  vote: [g("vote", "#9ff07a", "#2f9d4a"), `<path d="M8 22h32v22H8Z" ${F("vote")} ${O}/><path d="M18 22l6-16 12 4-4 12" fill="#fff" ${O}/><path d="M20 30h8" ${O}/><path d="M25 14l3 3 5-6" fill="none" stroke="#2f9d4a" stroke-width="3" stroke-linecap="round"/>`],
  ranking: [g("rk1", "#fff1a8", "#e39b1b") + g("rk2", "#f2f6fa", "#9aa8b6") + g("rk3", "#ffc49a", "#b8621e"),
    `<path d="M17 18h14v26H17Z" ${F("rk1")} ${O}/><path d="M4 26h13v18H4Z" ${F("rk2")} ${O}/><path d="M31 31h13v13H31Z" ${F("rk3")} ${O}/><path d="M24 4l2.5 5 5 .8-3.7 3.5 1 5-4.8-2.6-4.8 2.6 1-5-3.7-3.5 5-.8Z" fill="#ffd76a" ${O}/>`],
  profile: [g("prof", "#b8e4ff", "#3d7fc0"), `<rect x="4" y="9" width="40" height="30" rx="5" ${F("prof")} ${O}/><circle cx="16" cy="21" r="5" fill="#ffe0b8" ${O}/><path d="M8 34c1-5 5-7 8-7s7 2 8 7" fill="#fff" ${O}/><path d="M28 18h10M28 24h10M28 30h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`],
  friends: [g("fr1", "#ffd0a8", "#d9862b") + g("fr2", "#a8e4c0", "#2f9d6a"), `<circle cx="17" cy="15" r="7" fill="#ffe0b8" ${O}/><path d="M4 42c0-9 6-14 13-14s13 5 13 14Z" ${F("fr1")} ${O}/><circle cx="33" cy="17" r="6" fill="#ffe0b8" ${O}/><path d="M24 42c0-8 4-12 9-12s11 4 11 12Z" ${F("fr2")} ${O}/>`],
  chat: [g("chat", "#ffffff", "#bfe0f2") + g("chat2", "#9ff07a", "#2f9d4a"), `<path d="M4 8h30v20H16l-7 7v-7H4Z" ${F("chat")} ${O}/><path d="M22 22h22v16h-4v6l-6-6H22Z" ${F("chat2")} ${O}/><circle cx="12" cy="18" r="2" fill="#1b1207"/><circle cx="19" cy="18" r="2" fill="#1b1207"/><circle cx="26" cy="18" r="2" fill="#1b1207"/>`],
  guild: [g("guild", "#ff8a7a", "#a52626") + g("guildb", "#ffe08a", "#c98a12"), `<path d="M24 4l18 6v12c0 12-8 19-18 22C14 41 6 34 6 22V10Z" ${F("guild")} ${O}/><path d="M24 9l12 4v9c0 8-5 13-12 15Z" ${F("guildb")} ${O}/><path d="M16 22l8-6 8 6-8 8Z" fill="#fff" ${O}/>`],
  medal: [g("medal", "#fff1a8", "#d98a12") + g("rib", "#ff8a7a", "#c22a4a"), `<path d="M14 4h8l4 14h-8ZM34 4h-8l-4 14h8Z" ${F("rib")} ${O}/><circle cx="24" cy="31" r="13" ${F("medal")} ${O}/><path d="M24 23l2.5 5 5.5.7-4 3.8 1 5.5-5-2.7-5 2.7 1-5.5-4-3.8 5.5-.7Z" fill="#fff" ${O}/>`],
  box: [g("box", "#e9b77a", "#9c5f22") + g("boxl", "#ffd6a0", "#c9853a"), `<path d="M6 18 24 9l18 9v20l-18 8-18-8Z" ${F("box")} ${O}/><path d="M6 18l18 8 18-8M24 26v20" fill="none" ${O}/><path d="M15 13.5l18 8.5v7l-4-2" ${F("boxl")} ${O}/>`],
  bank: [g("bank", "#e8eef5", "#8a9aab"), `<path d="M4 17 24 5l20 12Z" fill="#ffd76a" ${O}/><path d="M8 20h32v4H8ZM6 40h36v5H6Z" ${F("bank")} ${O}/><path d="M11 24v16M19 24v16M29 24v16M37 24v16" stroke="#1b1207" stroke-width="5"/><path d="M11 24v16M19 24v16M29 24v16M37 24v16" stroke="#e8eef5" stroke-width="2.5"/>`],
  hat: [g("hat", "#ffb36b", "#b8541e"), `<path d="M14 30c0-14 4-22 10-22s10 8 10 22Z" ${F("hat")} ${O}/><path d="M3 32c6-4 36-4 42 0-6 6-36 6-42 0Z" ${F("hat")} ${O}/><path d="M14 26h20v4H14Z" fill="#4fa3e0" ${O}/>`],
  backpack: [g("bp", "#7fd6a8", "#2f8a5a"), `<path d="M17 10V7a7 7 0 0 1 14 0v3" fill="none" ${O}/><path d="M9 20a10 10 0 0 1 10-10h10a10 10 0 0 1 10 10v20a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z" ${F("bp")} ${O}/><path d="M15 28h18v10H15Z" fill="#ffd76a" ${O}/><path d="M15 32h18" ${O}/>`],
  chest: [g("chest", "#d99a52", "#8a4a16") + g("chestl", "#ffe08a", "#c98a12"), `<path d="M6 20a10 10 0 0 1 10-10h16a10 10 0 0 1 10 10v4H6Z" ${F("chest")} ${O}/><path d="M6 24h36v18H6Z" ${F("chest")} ${O}/><path d="M20 20h8v10h-8Z" ${F("chestl")} ${O}/><path d="M6 24h36" ${O}/>`],
  wood: [g("wood", "#d99a52", "#8a4a16"), `<path d="M6 16h30v16H6Z" ${F("wood")} ${O}/><ellipse cx="36" cy="24" rx="6" ry="8" fill="#f2c98a" ${O}/><ellipse cx="36" cy="24" rx="2.5" ry="3.5" fill="none" stroke="#8a4a16" stroke-width="1.6"/><path d="M10 21h18M12 27h14" stroke="#6a3510" stroke-width="1.6"/>`],
  arena: [g("arena", "#ffcf8a", "#c9771e"), `<path d="M4 20h40v22H4Z" ${F("arena")} ${O}/><path d="M4 20 24 8l20 12" fill="#e8473b" ${O}/><path d="M10 26v16M17 26v16M31 26v16M38 26v16" stroke="#1b1207" stroke-width="2"/><path d="M20 42v-9a4 4 0 0 1 8 0v9Z" fill="#1b1207"/>`],
  gem: [g("gem", "#a8f0ff", "#2d8fd8"), `<path d="M12 8h24l8 12-20 24L4 20Z" ${F("gem")} ${O}/><path d="M4 20h40M18 8l-4 12 10 24 10-24-4-12" fill="none" ${O}/>${HL("M14 12l-4 6")}`],
};
let n = 0;
export function gi(name, size = 28, color = "") {
  const ic = ICONS[name] || ICONS.fish;
  // Cor própria (escamas por elemento): troca o gradiente por um da cor pedida.
  const defs = color ? g("c" + (++n), "#ffffff", color).replace(`gi-c${n}`, `gi-scale-${n}`) : ic[0];
  const body = color ? ic[1].replace(/url\(#gi-scale\)/g, `url(#gi-scale-${n})`) : ic[1];
  return `<svg class="gi gi-${name}" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs>${defs}</defs><g class="gi-b">${body}</g></svg>`;
}
// Convite para entrar: cena, três vantagens em figura e um botão só (usado em toda tela que depende de conta).
export function loginGate(title, chips, art = "janela/portal", go = "Entrar") {
  return `<section class="panel login-gate"><div class="shop-hero painted" style="background-image:url('assets/art/${art}.webp')"><h2>${title}</h2></div><div class="lg-chips">${chips.map(([ic, n]) => `<span>${gi(ic, 44)}<b>${n}</b></span>`).join("")}</div><button class="primary lg-go" data-action="open-account">${gi("profile", 22)} <span>${go}</span></button></section>`;
}
export const ICON_NAMES = Object.keys(ICONS);
// Gradientes de todos os ícones num SVG sempre visível no início da página. Sem ele, um ícone repetido
// dentro de um painel escondido (display:none) "rouba" o gradiente e os outros ficam pretos no celular.
export function mountIconDefs() {
  if (typeof document === "undefined" || !document.body?.insertAdjacentHTML) return;
  document.body.insertAdjacentHTML("afterbegin", `<svg id="gi-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.values(ICONS).map((i) => i[0]).join("")}</defs></svg>`);
}

// Itens com pintura própria (folhas 4×3 em assets/art/loja); o que não tem pintura usa o ícone desenhado.
const ITEM_PIC = ["anzol-ferro", "anzol-aco", "anzol-titanio", "anzol-abissal", "isca-porte", "isca-genetica", "isca-pura", "isca-crescimento", "isca-reluzente", "pocao", "pocao-forte", "reanimar"];
const MAT_PIC = { perola: 8, fragmento: 9, ovo: 10, box: 11 };
const cellPic = (sheet, n, size) => `<i class="itp ${sheet}" style="width:${size}px;height:${size}px;background-position:${((n % 4) * 100) / 3}% ${Math.floor(n / 4) * 50}%" aria-hidden="true"></i>`;
export function itemPic(key, size = 28, fallback = "box") {
  const n = ITEM_PIC.indexOf(key);
  if (n >= 0) return cellPic("ite", n, size);
  return key in MAT_PIC ? cellPic("mat", MAT_PIC[key], size) : gi(fallback, size);
}
// Escama do elemento (0 a 5).
export const scalePic = (element, size = 28) => cellPic("mat", element, size);
// Ícones pintados do menu (folha 5×3); chave = tela que o botão abre.
const MENU_PIC = ["town", "fish", "map", "pockets", "bag", "catalog", "research", "workshop", "market", "rmt", "achievements", "activities", "afk", "aqua", "social"];
export function menuPic(key) {
  const n = MENU_PIC.indexOf(key);
  return n < 0 ? "" : `<i class="icon mpic" style="background-position:${(n % 5) * 25}% ${Math.floor(n / 5) * 50}%" aria-hidden="true"></i>`;
}
