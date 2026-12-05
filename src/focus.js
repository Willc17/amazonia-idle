// Descriptors survive re-rendered buttons without keeping detached DOM nodes.
export function focusDescriptor(el) {
  if (!el) return null;
  for (const key of ["id", "data-action", "data-tab", "data-bag", "data-auto"] ) {
    const value = key === "id" ? el.id : el.getAttribute?.(key);
    if (value) return { key, value };
  }
  return null;
}
export function restoreFocus(root, descriptor) {
  if (!descriptor) return false;
  const list = descriptor.key === "id" ? [root.getElementById?.(descriptor.value)]
    : [...(root.querySelectorAll?.("[" + descriptor.key + "]") || [])];
  const el = list.find(e => e && (descriptor.key === "id" || e.getAttribute(descriptor.key) === descriptor.value) && !e.disabled);
  el?.focus?.({preventScroll:true});
  return !!el;
}
// O04: intenção de interface efêmera (detalhes abertos, campos editados, rolagem) que sobrevive a um redesenho.
// Chaves estáveis (texto do resumo, id/data-auto, classe); nunca guarda nós nem vai para o save.
const fieldKey = (el) => el.id ? "#" + el.id : el.getAttribute?.("data-auto") ? "auto:" + el.getAttribute("data-auto") : null;
export function captureUi(root) {
  if (!root?.querySelectorAll) return null;
  const open = [...root.querySelectorAll("details[open] > summary")].map((s) => s.textContent.trim());
  const fields = [];
  for (const el of root.querySelectorAll("input, select, textarea")) {
    const key = fieldKey(el);
    if (!key || el.type === "hidden") continue;
    const v = el.type === "checkbox" ? el.checked : el.value;
    const dflt = el.type === "checkbox" ? el.defaultChecked : el.tagName === "SELECT" ? [...el.options].find((o) => o.defaultSelected)?.value ?? el.options[0]?.value : el.defaultValue;
    if (v !== dflt) fields.push({ key, v, check: el.type === "checkbox" });
  }
  const scroll = [...root.querySelectorAll(".cap-list, .win-body, .bag-grid2, .bag-detail")].filter((e) => e.scrollTop).map((e) => ({ cls: e.className.split(" ")[0], top: e.scrollTop }));
  return { open, fields, scroll };
}
export function restoreUi(root, snap) {
  if (!snap || !root?.querySelectorAll) return;
  for (const s of root.querySelectorAll("details > summary")) if (snap.open.includes(s.textContent.trim())) s.parentElement.open = true;
  for (const f of snap.fields) {
    const el = [...root.querySelectorAll("input, select, textarea")].find((e) => fieldKey(e) === f.key);
    if (!el || el.disabled) continue;
    if (f.check) el.checked = f.v;
    else if (el.tagName !== "SELECT" || [...el.options].some((o) => o.value === f.v && !o.disabled)) el.value = f.v;
  }
  for (const s of snap.scroll) {
    const el = root.querySelector("." + s.cls);
    if (el) el.scrollTop = s.top;
  }
}
