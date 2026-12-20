// Formulário de sugestões. Envia para o Formspree do dono do jogo (o e-mail dele não aparece no site).
// Para ativar: crie um formulário em formspree.io e cole o ID abaixo (ex.: "xyzabcd").
export const FORMSPREE_ID = "mbgyrbak";
export const feedbackReady = () => /^[a-z0-9]{6,12}$/i.test(FORMSPREE_ID);
export function feedbackForm(lang = "pt") {
  const en = lang === "en";
  return `<form id="feedback-form" class="feedback"><div class="shop-hero painted" style="background-image:url('assets/art/social/chat.webp')"><h2>${en ? "Send a suggestion" : "Envie sua sugestão"}</h2></div>
<div class="fb-kinds" role="radiogroup" aria-label="${en ? "Type" : "Tipo"}">${[["💡", "Sugestão", "Suggestion"], ["🐞", "Bug", "Bug"], ["🎨", "Arte", "Art"], ["⚖️", "Balanceamento", "Balance"], ["💬", "Outro", "Other"]].map(([ic, pt, e], i) => `<label><input type="radio" name="tipo" value="${en ? e : pt}" ${i ? "" : "checked"}><span>${ic}<b>${en ? e : pt}</b></span></label>`).join("")}</div>
<label>${en ? "Message" : "Mensagem"}<textarea name="mensagem" required minlength="5" maxlength="2000" rows="6" placeholder="${en ? "Tell us what you would change…" : "Conte o que você mudaria…"}"></textarea></label>
<label>${en ? "Contact (optional)" : "Contato (opcional)"}<input name="contato" maxlength="120" placeholder="${en ? "email or nickname, only if you want a reply" : "e-mail ou apelido, só se quiser resposta"}"></label>
<input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off">
<button class="primary wide" type="submit" ${feedbackReady() ? "" : "disabled"}>${en ? "Send" : "Enviar"}</button>
${feedbackReady() ? "" : `<p class="notice">${en ? "Feedback form not configured yet." : "Formulário ainda não configurado (falta o código do Formspree)."}</p>`}
<p id="feedback-status" role="status"></p></form>`;
}
export async function sendFeedback(form, meta) {
  if (!feedbackReady()) return { ok: false, error: "not-configured" };
  const data = Object.fromEntries(new FormData(form).entries());
  if (data._gotcha) return { ok: true }; // robô
  const body = new FormData();
  body.append("tipo", data.tipo);
  body.append("message", String(data.mensagem || "").slice(0, 2000));
  const contato = String(data.contato || "").slice(0, 120);
  if (contato) body.append(/^\S+@\S+\.\S+$/.test(contato) ? "email" : "contato", contato);
  body.append("versao", meta.version);
  body.append("idioma", meta.lang);
  try {
    const r = await fetch("https://formspree.io/f/" + FORMSPREE_ID, { method: "POST", headers: { Accept: "application/json" }, body });
    return { ok: r.ok };
  } catch {
    return { ok: false, error: "network" };
  }
}
