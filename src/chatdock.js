// Chat flutuante global (estilo MMO): Mundo, Comércio, Dúvidas e Guilda, sempre a um toque.
// Usa a mesma API do chat da Comunidade (/api/social/chat), com censura e limite no servidor.
import { gi } from "./gameicons.js?v=2.0.0-03a89e73";
import { STICKERS, stickerBar, stickerOr } from "./stickers.js?v=2.0.0-03a89e73";
import { cloudSocial, cloudSocialGet } from "./cloud.js?v=2.0.0-03a89e73";

const CH = [["mundo", "globe", "Mundo"], ["comercio", "coin", "Comércio"], ["duvidas", "book", "Dúvidas"], ["guild", "guild", "Guilda"]];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const hhmm = (at) => { const d = new Date(at); return isNaN(d) ? "" : d.toTimeString().slice(0, 5); };

export function chatIcon(k) { return k === "globe" ? gi("wave", 18) : gi(k, 18); }

export function mountChatDock({ isOnline, toast = () => {}, sound }) {
  const doc = globalThis.document;
  if (!doc?.createElement || doc.getElementById?.("chat-dock")) return null;
  const st = { open: false, ch: "mundo", msgs: {}, seen: {}, hasGuild: false, timer: 0, busy: false };
  const root = doc.createElement("div");
  root.id = "chat-dock";
  root.className = "chat-dock";
  doc.body?.appendChild?.(root);

  function unread() {
    return CH.reduce((n, [k]) => n + Math.max(0, (st.msgs[k]?.length || 0) - (st.seen[k] || 0)), 0);
  }
  function draw() {
    if (!isOnline()) { root.hidden = true; return; }
    root.hidden = false;
    const list = st.msgs[st.ch] || [];
    const tabs = CH.filter(([k]) => k !== "guild" || st.hasGuild);
    const u = unread();
    root.classList.toggle("open", st.open);
    // Guarda o que está sendo digitado: a lista é redesenhada a cada atualização.
    const old = root.querySelector?.("#cd-text"), typed = old ? old.value : "", hadFocus = old && doc.activeElement === old, sel = old ? [old.selectionStart, old.selectionEnd] : null;
    root.innerHTML = st.open
      ? `<section class="cd-panel" role="dialog" aria-label="Chat global">
          <header class="cd-head">${tabs.map(([k, ic, n]) => `<button class="cd-tab ${st.ch === k ? "on" : ""}" data-cd="ch:${k}" title="${n}" aria-label="${n}">${chatIcon(ic)}<span>${n}</span></button>`).join("")}
            <button class="cd-x" data-cd="close" title="Fechar" aria-label="Fechar chat">✕</button></header>
          <div class="cd-list" id="cd-list">${list.map((m) => `<div class="cd-msg${m.user === st.me ? " me" : ""}${m.system ? " sys" : ""}"><b>${m.tag ? `<i>[${esc(m.tag)}]</i>` : ""}${m.king ? '<span title="Rei do Rio: lidera o ranking">👑</span>' : ""}${esc(m.user)}<small>${m.lv ? " Nv " + esc(m.lv) : ""} · ${hhmm(m.at)}</small></b><p data-raw>${stickerOr(m.text, esc(m.text))}</p></div>`).join("") || `<p class="cd-empty">${gi("chat", 34)}<br>Diga olá para o mundo!</p>`}</div>
          ${st.stk ? stickerBar('data-cd="stk:') : ""}
          <form class="cd-form" data-cd-form><button type="button" class="cd-stk${st.stk ? " on" : ""}" data-cd="bar" title="Figurinhas" aria-label="Figurinhas"><img src="assets/art/figurinha/oi.webp" alt="" width="30" height="30"></button><input id="cd-text" maxlength="200" autocomplete="off" placeholder="Mensagem para ${esc(CH.find((c) => c[0] === st.ch)?.[2] || "")}…" aria-label="Mensagem"><button type="submit" title="Enviar" aria-label="Enviar">${gi("wave", 20)}</button></form>
        </section>`
      : `<button class="cd-fab" data-cd="open" title="Chat global" aria-label="Abrir chat global">${gi("chat", 30)}${u ? `<b class="cd-badge">${u > 99 ? "99+" : u}</b>` : ""}</button>`;
    const box = root.querySelector?.("#cd-list");
    if (box) box.scrollTop = box.scrollHeight;
    const inp = root.querySelector?.("#cd-text");
    if (inp && typed) inp.value = typed;
    if (inp && hadFocus) { inp.focus(); if (sel) try { inp.setSelectionRange(sel[0], sel[1]); } catch {} }
  }
  async function load(ch = st.ch) {
    if (!isOnline() || st.busy) return;
    st.busy = true;
    try {
      const r = await cloudSocialGet("chat", "ch=" + ch);
      if (r?.status === 200) {
        const prev = st.msgs[ch]?.length || 0, next = r.json.messages || [];
        st.msgs[ch] = next;
        if (r.json.me) st.me = r.json.me;
        if (st.open && st.ch === ch) st.seen[ch] = next.length;
        else if (st.seen[ch] === undefined) st.seen[ch] = next.length;
        else if (next.length > prev && prev) sound?.("message");
      }
      if (!st.guildChecked) {
        st.guildChecked = true;
        const g = await cloudSocialGet("guild");
        st.hasGuild = !!g?.json?.mine;
      }
    } catch { /* offline: tenta no próximo ciclo */ }
    st.busy = false;
    draw();
  }
  function schedule() {
    clearTimeout(st.timer);
    st.timer = setTimeout(async () => { await load(); schedule(); }, st.open ? 5000 : 30000);
  }
  root.addEventListener?.("click", (e) => {
    const b = e.target.closest?.("[data-cd]");
    if (!b) return;
    const [op, arg] = b.dataset.cd.split(":");
    if (op === "open") { st.open = true; st.seen[st.ch] = st.msgs[st.ch]?.length || 0; draw(); load(); schedule(); setTimeout(() => root.querySelector?.("#cd-text")?.focus?.(), 50); }
    if (op === "close") { st.open = false; draw(); schedule(); }
    if (op === "bar") { st.stk = !st.stk; draw(); }
    if (op === "stk" && STICKERS[arg]) { st.stk = false; draw(); cloudSocial("chat", { ch: st.ch, text: `:${arg}:` }).then((r) => (r?.status === 200 ? load() : toast(r?.json?.error || "Não foi possível enviar agora."))); }
    if (op === "ch") { st.ch = arg; st.seen[arg] = st.msgs[arg]?.length || 0; draw(); load(arg); }
  });
  root.addEventListener?.("submit", async (e) => {
    e.preventDefault();
    const input = root.querySelector("#cd-text"), text = input.value.trim();
    if (!text) return;
    input.disabled = true;
    const r = await cloudSocial("chat", { ch: st.ch, text });
    input.disabled = false;
    if (r?.status !== 200) { toast(r?.json?.error || "Não foi possível enviar agora."); return; }
    input.value = "";
    await load();
    root.querySelector("#cd-text")?.focus?.();
  });
  root.addEventListener?.("keydown", (e) => { if (e.key === "Escape" && st.open) { st.open = false; draw(); } e.stopPropagation(); });
  draw();
  load();
  schedule();
  return { refresh: () => { draw(); }, state: st };
}
