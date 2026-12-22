import { fresh, validate, offline } from "./engine.js?v=2.0.0-13251ee6";
export const SAVE_KEY = "amazonia-v1";
export const BACKUP_KEY = "amazonia-backup";
const CLOCK_KEY = "amazonia-clock";
function read(storage, key) {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}
function decode(raw) {
  return raw ? validate(JSON.parse(raw)) : null;
}
export function watermark(storage) {
  const value = Number(read(storage, CLOCK_KEY));
  return Number.isSafeInteger(value) && value >= 0 && value <= 4102444800000
    ? value
    : 0;
}
export function persist(storage, state, now = Date.now()) {
  state.last = Math.max(
    state.last,
    Number.isFinite(now) && now >= 0 ? now : state.last,
  );
  try {
    const old = read(storage, SAVE_KEY);
    // Corrupt primary data must never overwrite a recoverable backup.
    let validOld = false;
    try {
      validOld = !!decode(old);
    } catch {}
    if (validOld) storage.setItem(BACKUP_KEY, old);
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    // Primary already contains its high-water mark if this optional write fails.
    try {
      storage.setItem(
        CLOCK_KEY,
        String(Math.max(watermark(storage), state.last)),
      );
    } catch {}
    return true;
  } catch {
    return false;
  }
}
export function load(
  storage,
  now = Date.now(),
  rng = Math.random,
  { readOnly = false } = {},
) {
  let state = fresh(),
    notice = "";
  state.last = now;
  const raw = read(storage, SAVE_KEY);
  try {
    if (raw) state = decode(raw);
  } catch {
    try {
      const backup = decode(read(storage, BACKUP_KEY));
      if (backup) {
        state = backup;
        notice = "Save principal inválido. Backup recuperado automaticamente.";
      } else
        notice =
          "Save inválido e nenhum backup válido. Uma nova jornada foi iniciada.";
    } catch {
      notice = "Save e backup inválidos. Uma nova jornada foi iniciada.";
    }
  }
  if (readOnly)
    return {
      state,
      report: { attempts: 0, coins: 0, seconds: 0, results: [] },
      ok: true,
      notice: "Jornada aberta em outra aba. Esta visualização está pausada.",
    };
  // A persistent clock watermark also protects restoration of stale backups.
  state.last = Math.max(state.last, watermark(storage));
  const before = JSON.stringify(state);
  let report = offline(state, now, rng);
  const ok = persist(storage, state, Math.max(now, state.last));
  if (!ok && report.attempts) {
    // Never grant a repeatable offline reward when its receipt cannot be saved.
    state = validate(JSON.parse(before));
    state.last = Math.max(now, state.last);
    report = { attempts: 0, coins: 0, seconds: 0 };
    notice =
      "Progresso ausente não aplicado: armazenamento bloqueado. Exporte seu save.";
  }
  return { state, report, ok, notice };
}
export function restore(raw, current, storage, now = Date.now()) {
  const restored = validate(typeof raw === "string" ? JSON.parse(raw) : raw);
  // Importing/restoring is a replacement, never another offline reward source.
  restored.last = Math.max(now, current.last, watermark(storage));
  return restored;
}
