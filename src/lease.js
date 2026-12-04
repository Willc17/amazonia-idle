const KEY = "amazonia-lease",
  TTL = 12000;
function current(storage) {
  try {
    const value = JSON.parse(storage?.getItem(KEY) || "null");
    return value &&
      typeof value.owner === "string" &&
      Number.isFinite(value.until)
      ? value
      : null;
  } catch {
    return null;
  }
}
export function acquireLease(storage, owner, now = Date.now()) {
  try {
    const prior = current(storage);
    if (
      prior &&
      prior.owner !== owner &&
      prior.until > now &&
      prior.until - now < TTL * 3
    )
      return { owned: false, supported: true };
    storage.setItem(KEY, JSON.stringify({ owner, until: now + TTL }));
    return { owned: current(storage)?.owner === owner, supported: true };
  } catch {
    return { owned: true, supported: false };
  }
}
export function renewLease(storage, owner, now = Date.now()) {
  const lease = current(storage);
  if (lease && lease.owner !== owner) return { owned: false, supported: true };
  return acquireLease(storage, owner, now);
}
export function releaseLease(storage, owner) {
  try {
    if (current(storage)?.owner === owner)
      storage.setItem(KEY, JSON.stringify({ owner: "", until: 0 }));
  } catch {}
}
