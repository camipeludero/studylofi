import { SYNC_EVENT, writeStorage } from "@/hooks/useLocalStorage";
import { isSynced, SYNCED_KEYS } from "./keys";
import type { Doc } from "./merge";

export const META_KEY = "studylofi.sync.meta";

/** Device-only bookkeeping: which account this device syncs with, and when each synced key changed. */
export type Meta = { userId: string | null; pending?: boolean; times: Record<string, number> };

export function readMeta(): Meta {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) return { userId: null, times: {}, ...(JSON.parse(raw) as Partial<Meta>) };
  } catch {
    // unreadable: start fresh
  }
  return { userId: null, times: {} };
}

export function writeMeta(meta: Meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // storage full or blocked
  }
}

/** This device's synced values (t = 0 when we don't know how old a value is). */
export function readLocal(): Doc {
  const { times } = readMeta();
  const doc: Doc = {};
  for (const key of SYNCED_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) doc[key] = { v: JSON.parse(raw), t: times[key] ?? 0 };
    } catch {
      // skip unreadable values
    }
  }
  return doc;
}

let applying = false;

/** Take these keys from the account; open widgets update live. */
export function applyLocal(doc: Doc, keys: string[]) {
  if (!keys.length) return;
  const meta = readMeta();
  applying = true;
  try {
    for (const key of keys) {
      const entry = doc[key];
      if (!entry || !isSynced(key)) continue;
      writeStorage(key, entry.v);
      meta.times[key] = entry.t;
    }
  } finally {
    applying = false;
  }
  writeMeta(meta);
}

/** Every local change to a synced key: stamp its time, then tell the caller. */
export function watchLocal(onChange: (key: string) => void) {
  const handler = (e: Event) => {
    const key = (e as CustomEvent<string>).detail;
    if (applying || !isSynced(key)) return;
    const meta = readMeta();
    meta.times[key] = Date.now();
    writeMeta(meta);
    onChange(key);
  };
  window.addEventListener(SYNC_EVENT, handler);
  return () => window.removeEventListener(SYNC_EVENT, handler);
}
