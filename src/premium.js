// Loja premium: catálogo compartilhado por cliente e servidor.
// Diamantes existem SOMENTE no servidor (comprados via Stripe, Pix/cartão). O cliente nunca credita nem debita:
// ele só lê os direitos ativos (boosts/VIP) devolvidos pelo servidor e aplica os multiplicadores na pesca.
// Diamantes não são sacáveis, transferíveis nem convertíveis em dinheiro ou criptomoeda.
const HOUR = 3600000, DAY = 86400000;

export const diamondPacks = [
  { id: "d50", diamonds: 50, bonus: 0, cents: 490, label: "Punhado" },
  { id: "d120", diamonds: 120, bonus: 10, cents: 990, label: "Bolsa" },
  { id: "d260", diamonds: 260, bonus: 30, cents: 1990, label: "Baú" },
  { id: "d700", diamonds: 700, bonus: 120, cents: 4990, label: "Tesouro" },
  { id: "d1500", diamonds: 1500, bonus: 350, cents: 9990, label: "Arca" },
];

// kind: chave do direito; ms: duração adicionada (acumula a partir do fim atual).
import { COSMETICS } from "./cosmetics.js?v=2.0.0-14b7aeb7";
export const shopItems = [
  { id: "xp1h", kind: "xp", ms: HOUR, price: 25, name: "Maré de XP", text: "+50% XP por 1 hora", icon: "energy" },
  { id: "xp8h", kind: "xp", ms: 8 * HOUR, price: 150, name: "Maré de XP longa", text: "+50% XP por 8 horas", icon: "energy" },
  { id: "gold1h", kind: "gold", ms: HOUR, price: 25, name: "Bolso cheio", text: "+50% ouro por 1 hora", icon: "coin" },
  { id: "gold8h", kind: "gold", ms: 8 * HOUR, price: 150, name: "Bolso cheio longo", text: "+50% ouro por 8 horas", icon: "coin" },
  { id: "q1h", kind: "quality", ms: HOUR, price: 40, name: "Isca de troféu", text: "Exemplares 15% maiores (mais notas A/S) por 1 hora", icon: "star" },
  { id: "q8h", kind: "quality", ms: 8 * HOUR, price: 240, name: "Isca de troféu longa", text: "Exemplares 15% maiores por 8 horas", icon: "star" },
  { id: "combo4h", kind: "combo", ms: 4 * HOUR, price: 180, name: "Expedição completa", text: "XP, ouro e qualidade juntos por 4 horas", icon: "kit" },
  { id: "xshare", kind: "xshare", price: 60, name: "Concha do Saber", text: "Um peixe segurando ganha +5% do XP de cada abate da expedição, em qualquer lugar", icon: "team" },
  { id: "vip30", kind: "vip", ms: 30 * DAY, price: 400, name: "VIP 30 dias", text: "Benefícios VIP por 30 dias", icon: "trophy" },
];

for (const c of COSMETICS) shopItems.push({ id: c.id, kind: "cosmetic", price: c.price, name: c.name, text: c.text, icon: "star", slot: c.slot });
export const vipPerks = [
  "+20% XP e +20% ouro o tempo todo",
  "Exemplares 5% maiores",
  "Selo VIP no diário de viagem",
  "Acumula com os boosts",
];

export const blankEntitlements = () => ({ xp: 0, gold: 0, quality: 0, vip: 0 });

// Aplica a compra a um objeto de direitos (usado pelo servidor). Retorna novo objeto.
export function grantItem(ent, item, now) {
  const e = { ...blankEntitlements(), ...ent };
  if (item.kind === "cosmetic") {
    e.cos = [...new Set([...(e.cos || []), item.id])];
    return e;
  }
  const kinds = item.kind === "combo" ? ["xp", "gold", "quality"] : [item.kind];
  for (const k of kinds) e[k] = Math.max(e[k] || 0, now) + item.ms;
  return e;
}

// Direitos ativos lidos do servidor (memória; não vão para o save local).
let current = blankEntitlements();
export function setEntitlements(e) {
  const clean = blankEntitlements();
  for (const k of Object.keys(clean)) if (Number.isFinite(e?.[k]) && e[k] > 0) clean[k] = e[k];
  clean.cos = Array.isArray(e?.cos) ? e.cos.filter((x) => typeof x === "string") : [];
  clean.look = e?.look && typeof e.look === "object" ? { ...e.look } : {};
  current = clean;
}
export const entitlements = () => ({ ...current });

export function premiumMult(now = Date.now(), e = current) {
  const vip = e.vip > now;
  return {
    xp: (e.xp > now ? 1.5 : 1) * (vip ? 1.2 : 1),
    gold: (e.gold > now ? 1.5 : 1) * (vip ? 1.2 : 1),
    size: (e.quality > now ? 1.15 : 1) * (vip ? 1.05 : 1),
    vip,
  };
}

export const brl = (cents) => "R$ " + (cents / 100).toFixed(2).replace(".", ",");

// Enquanto true, a loja mostra que os pagamentos são de teste (Stripe em área restrita).
export const SHOP_TEST_MODE = false;
// Loja aberta (Stripe aprovou Pix e cartão em 12/2026). false volta ao aviso "em breve".
export const SHOP_OPEN = true;
// Enquanto false, o botão de pagar com USDT fica oculto (ligar depois de configurar NOWPAYMENTS_* no servidor).
export let CRYPTO_OPEN = false;
// O servidor diz quais pagamentos têm chave configurada (GET /api/config); o botão USDT liga sozinho.
export const setServerConfig = (c) => { CRYPTO_OPEN = !!c?.crypto; };

export const shopTerms = [
  "Diamantes são usados só dentro do jogo. Não podem ser sacados, transferidos nem trocados por dinheiro ou criptomoeda.",
  "Direito de desistência: até 7 dias após a compra, devolvemos o valor dos diamantes comprados que ainda não foram gastos.",
  "Boosts e VIP já ativados são consumidos e não são reembolsados.",
  "O pagamento (Pix ou cartão) acontece na página segura da Stripe. Em USDT, na página do processador NOWPayments (rede Solana). O saldo entra sozinho assim que o pagamento é confirmado.",
  "USDT: envie exatamente o valor e a moeda indicados na página de pagamento. Pagamentos em cripto não podem ser estornados por nós.",
];

// Visão da carteira para a interface (somente exibição; a verdade fica no servidor).
let view = { diamonds: null, ledger: [] };
export function setWalletView(w) {
  view = { diamonds: Number.isFinite(w?.diamonds) ? w.diamonds : null, earned: Number.isFinite(w?.earned) ? w.earned : 0, ledger: Array.isArray(w?.ledger) ? w.ledger.slice(0, 20) : [] };
  setEntitlements(w?.entitlements);
}
export const walletView = () => view;
