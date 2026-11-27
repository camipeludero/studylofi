import { useSyncExternalStore } from "react";
import { SYNC_EVENT } from "./useLocalStorage";

function subscribe(onChange: () => void) {
  window.addEventListener(SYNC_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SYNC_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Read-only view of a stored value (raw JSON string, or null); never writes a default. */
export function useStoredRaw(key: string) {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(key));
}
