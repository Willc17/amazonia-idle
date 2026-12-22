// Development server entry only. Normal index/build never imports this module.
// Override the page's Storage accessor BEFORE importing any game modules.
const params = new URLSearchParams(location.search);
if (location.hostname !== "127.0.0.1" || params.get("qa") !== "layout" || document.querySelector('meta[name="build"]')?.content !== "dev")
  throw Error("QA requires the explicit local development entry");
const profile = await fetch("/qa-profile.json").then(r => {
  if (!r.ok) throw Error("QA fixture unavailable");
  return r.json();
});
const data = new Map([
  ["amazonia-v1", JSON.stringify(profile)],
  ["amazonia-idle-lang", params.get("qa-lang") === "en" ? "en" : "pt"],
]);
const memory = {
  getItem: key => data.get(String(key)) ?? null,
  setItem(key, value) {
    data.set(String(key), String(value));
    if (key === "amazonia-idle-lang") {
      const url = new URL(location.href);
      url.searchParams.set("qa-lang", value === "en" ? "en" : "pt");
      history.replaceState(null, "", url);
    }
  },
  removeItem: key => data.delete(String(key)),
  clear: () => data.clear(),
  key: index => [...data.keys()][index] ?? null,
  get length() { return data.size; },
};
Object.defineProperty(window, "localStorage", { configurable: true, value: memory });
await import("./app.js?v=2.0.0-14b7aeb7");
document.querySelector("header .local").textContent = "QA isolado · memória";
