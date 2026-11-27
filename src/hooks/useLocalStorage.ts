import { useEffect, useRef, useState } from "react";

/** Fired after a write (detail = key) so hook instances, and account sync, see every change. */
export const SYNC_EVENT = "studylofi:storage";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Read a stored value outside React. */
export const readStorage = read;

/** Write a stored value outside React; hook instances using `key` update too. */
export function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: key }));
  } catch {
    // storage full or blocked
  }
}

/**
 * useState that is initialised from and persisted to localStorage. Instances sharing a key
 * (e.g. a widget and its Settings section) stay in sync, as do other tabs.
 */
export function useLocalStorage<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  const fallbackRef = useRef(fallback);
  useEffect(() => {
    fallbackRef.current = fallback;
  });

  useEffect(() => {
    try {
      const raw = JSON.stringify(value);
      if (localStorage.getItem(key) === raw) return;
      localStorage.setItem(key, raw);
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: key }));
    } catch {
      // storage full or blocked; keep in-memory state
    }
  }, [key, value]);

  useEffect(() => {
    const reload = () =>
      setValue((prev) => {
        const next = read(key, fallbackRef.current);
        return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
      });
    const onSync = (e: Event) => (e as CustomEvent<string>).detail === key && reload();
    const onStorage = (e: StorageEvent) => e.key === key && reload();
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener("storage", onStorage);
    };
  }, [key]);

  return [value, setValue] as const;
}
