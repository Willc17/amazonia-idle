// Cliente da conta na nuvem (server/cloud-server.mjs). Desligado enquanto CLOUD_API estiver vazio.
export const CLOUD_API = ""; // ex.: "https://api.planetfish.io" quando houver hospedagem
const TK = "planetfish-cloud-token", RV = "planetfish-cloud-rev";
const ls = () => (typeof localStorage !== "undefined" ? localStorage : null);
export const cloudReady = () => /^https?:\/\//.test(CLOUD_API);
export const cloudToken = () => ls()?.getItem(TK) || "";
async function call(path, method = "GET", body) {
  const r = await fetch(CLOUD_API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(cloudToken() ? { Authorization: "Bearer " + cloudToken() } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, json: await r.json().catch(() => ({})) };
}
export async function cloudAuth(kind, email, password) {
  const r = await call("/api/" + (kind === "register" ? "register" : "login"), "POST", { email, password });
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
export function cloudLogout() {
  ls()?.removeItem(TK);
  ls()?.removeItem(RV);
}
