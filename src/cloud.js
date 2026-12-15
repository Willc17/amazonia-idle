// Cliente da conta na nuvem (server/cloud-server.mjs). Desligado enquanto CLOUD_API estiver vazio.
const PROD_API = "https://planetfish-api.onrender.com"; // servidor no Render
// QA: ?api=http://127.0.0.1:PORTA só vale quando a própria página roda em localhost (evita link malicioso desviar senhas).
const localApi = (() => {
  try {
    const h = globalThis.location?.hostname;
    const v = new URLSearchParams(globalThis.location?.search || "").get("api") || "";
    return (h === "127.0.0.1" || h === "localhost") && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(v) ? v : "";
  } catch {
    return "";
  }
})();
export const CLOUD_API = localApi || PROD_API;
const TK = "planetfish-cloud-token", RV = "planetfish-cloud-rev";
const ls = () => (typeof localStorage !== "undefined" ? localStorage : null);
export const cloudReady = () => /^https?:\/\//.test(CLOUD_API);
export const cloudToken = () => ls()?.getItem(TK) || "";
async function call(path, method = "GET", body) {
  let r;
  // Sem resposta em 25 s vira "sem conexão" (antes um pedido preso deixava a tela carregando para sempre).
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), 25000) : null;
  try {
    r = await fetch(CLOUD_API + path, {
    signal: ctl?.signal,
    method,
    headers: { "Content-Type": "application/json", ...(cloudToken() ? { Authorization: "Bearer " + cloudToken() } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  } catch {
    clearTimeout(timer);
    return { status: 0, json: { error: "sem conexão com o servidor" } };
  }
  const json = await r.json().catch(() => ({}));
  clearTimeout(timer);
  if (r.status === 403 && /complete o perfil/.test(json.error || "") && ls()?.getItem("pf-guest") === "1") globalThis.dispatchEvent?.(new Event("pf-need-account"));
  return { status: r.status, json };
}
export async function cloudAuth(kind, data) {
  const r = await call("/api/" + ({ register: "register", reset: "reset", google: "google", guest: "guest", claim: "claim" }[kind] || "login"), "POST", data);
  if (r.status === 200) {
    ls()?.setItem(TK, r.json.token);
    ls()?.setItem(RV, String(r.json.revision || 0));
  }
  return r;
}
export async function cloudPush(state) {
  const revision = Number(ls()?.getItem(RV) || 0);
  const r = await call("/api/save", "PUT", { save: state, revision });
  if (r.status === 200) ls()?.setItem(RV, String(r.json.revision));
  if (r.status === 409) ls()?.setItem(RV, String(r.json.revision));
  return r;
}
export async function cloudPull() {
  const r = await call("/api/save");
  if (r.status === 200) ls()?.setItem(RV, String(r.json.revision));
  return r;
}
export const isGuest = () => !!cloudToken() && ls()?.getItem("pf-guest") === "1";
export const markGuest = (on) => (on ? ls()?.setItem("pf-guest", "1") : ls()?.removeItem("pf-guest"));
export function cloudLogout() {
  ls()?.removeItem("pf-guest");
  ls()?.removeItem(MODE);
  ls()?.removeItem(TK);
  ls()?.removeItem(RV);
}
// Loja premium: o servidor decide saldo e direitos. O cliente só pede.
export const cloudCryptoCheckout = (pack) => call("/api/crypto/checkout", "POST", { pack });
export const cloudConfig = () => call("/api/config");
export const cloudRmtDeposit = (usdt) => call("/api/rmt/deposit", "POST", { usdt });
export const cloudKyc = (name) => call("/api/kyc", "POST", { name });
export const cloudWithdrawInfo = () => call("/api/withdraw");
export const cloudWithdraw = (diamonds, address) => call("/api/withdraw", "POST", { diamonds, address });
export const cloudTrade = (fishId) => call("/api/trade" + (Number.isInteger(fishId) ? "?fish=" + fishId : ""));
export const cloudTradeList = (uid, price) => call("/api/trade/list", "POST", { uid, price });
export const cloudTradeBuy = (listing, price) => call("/api/trade/buy", "POST", { listing, price });
export const cloudTradeCancel = (listing) => call("/api/trade/cancel", "POST", { listing });
export const cloudMarket = () => call("/api/market");
export const cloudSocial = (route, body) => call("/api/social/" + route, body ? "POST" : "GET", body);
export const cloudSocialGet = (route, qs = "") => call("/api/social/" + route + (qs ? "?" + qs : ""));
export const cloudRanking = (kind) => call("/api/ranking?kind=" + encodeURIComponent(kind));
export const cloudProfile = (name) => call("/api/profile?username=" + encodeURIComponent(name));
export const cloudEquip = (look) => call("/api/shop/equip", "POST", { look });
export const cloudArena = (op = "") => call("/api/arena" + (op ? "/" + op : ""), op ? "POST" : "GET", op ? {} : undefined);
export const cloudListCompanion = (uid, price) => call("/api/trade/list", "POST", { uid, price, companion: true });
export const cloudListTank = (n, price) => call("/api/trade/list", "POST", { tank: n, price });
export const cloudGame = () => call("/api/game");
export const cloudCmd = (cmds) => call("/api/game/cmd", "POST", { cmds });
const MODE = "planetfish-mode";
const GUEST = "planetfish-guest";
// Online primeiro: com conta, o jogo roda no servidor, salvo se o jogador escolher "local" de propósito.
export const onlineMode = () => cloudReady() && !!cloudToken() && ls()?.getItem(MODE) !== "local";
export const setOnlineMode = (on) => ls()?.setItem(MODE, on ? "online" : "local");
// Visitante: jogou sem conta neste aparelho (não pergunta de novo a cada abertura).
export const guestChosen = () => ls()?.getItem(GUEST) === "1";
export const setGuest = () => ls()?.setItem(GUEST, "1");
export const cloudMe = () => call("/api/me");
export const cloudOnline = () => call("/api/online");
export const cloudForgot = (login) => call("/api/forgot", "POST", { login });
export async function cloudDeleteAccount(password) {
  const r = await call("/api/me", "DELETE", { password });
  if (r.status === 200) cloudLogout();
  return r;
}
export const cloudCompleteProfile = (username, birthDate) => call("/api/me", "PUT", { username, birthDate });
export const cloudWallet = () => call("/api/wallet");
export const cloudCheckout = (pack) => call("/api/checkout", "POST", { pack });
export const cloudBuy = (item, key) => call("/api/shop/buy", "POST", { item, key });
