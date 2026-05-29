// Storage wrapper that survives private-mode Safari, quota errors, and
// disabled localStorage in classroom environments. Never throws.

const STORAGE_KEY = 'voltis.v2';

let memoryFallback = null;

function storage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadState() {
  const s = storage();
  if (s) {
    try {
      const raw = s.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (parsed.schemaVersion !== 2) return null;
      return parsed;
    } catch {
      try { s.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      return null;
    }
  }
  return memoryFallback;
}

export function saveState(state) {
  const payload = { schemaVersion: 2, ...state };
  const s = storage();
  if (s) {
    try {
      s.setItem(STORAGE_KEY, JSON.stringify(payload));
      return;
    } catch {
      // fall through to memory fallback
    }
  }
  memoryFallback = payload;
}

export function clearState() {
  memoryFallback = null;
  const s = storage();
  if (s) {
    try { s.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }
}
