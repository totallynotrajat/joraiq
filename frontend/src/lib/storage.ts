const storageCache = new Map<string, string | null>();
let listenersAttached = false;

function ensureListeners() {
  if (typeof window === 'undefined' || listenersAttached) return;
  listenersAttached = true;

  window.addEventListener('storage', (e) => {
    if (e.key) {
      storageCache.delete(e.key);
    } else {
      storageCache.clear();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      storageCache.clear();
    }
  });
}

export function getStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  ensureListeners();

  if (!storageCache.has(key)) {
    try {
      storageCache.set(key, window.localStorage.getItem(key));
    } catch {
      return null;
    }
  }
  return storageCache.get(key) ?? null;
}

export function setStorageItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  ensureListeners();
  storageCache.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function removeStorageItem(key: string): void {
  if (typeof window === 'undefined') return;
  ensureListeners();
  storageCache.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}
