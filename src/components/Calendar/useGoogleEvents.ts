import { useEffect, useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { CalEvent } from "./calendarLogic";
import { fetchEvents, GOOGLE_KEY, GoogleAuthError, isLive, type GoogleLink } from "./googleCalendar";

export type GoogleStatus = "off" | "expired" | "loading" | "ready" | "error";

/** Google Calendar events for the days shown (`from`..`to` as day keys), while connected. */
export function useGoogleEvents(from: string, to: string) {
  const [link, setLink] = useLocalStorage<GoogleLink | null>(GOOGLE_KEY, null);
  const [loaded, setLoaded] = useState<{ range: string; events: CalEvent[]; failed: boolean } | null>(null);
  const live = isLive(link);
  const token = live ? link.token : null;
  const range = `${from}:${to}`;

  useEffect(() => {
    if (!token) return;
    const abort = new AbortController();
    const [y, m, d] = from.split("-").map(Number);
    const [y2, m2, d2] = to.split("-").map(Number);
    fetchEvents(token, new Date(y!, m! - 1, d!), new Date(y2!, m2! - 1, d2! + 1), abort.signal)
      .then((events) => setLoaded({ range, events, failed: false }))
      .catch((err: unknown) => {
        if (abort.signal.aborted) return;
        // Google no longer accepts the token: keep "connected" but ask to reconnect
        if (err instanceof GoogleAuthError) setLink((l) => (l ? { ...l, expires: 0 } : l));
        else setLoaded({ range, events: [], failed: true });
      });
    return () => abort.abort();
  }, [token, from, to, range, setLink]);

  const current = loaded?.range === range ? loaded : null;
  const status: GoogleStatus = !link ? "off" : !live ? "expired" : !current ? "loading" : current.failed ? "error" : "ready";
  return { status, events: live ? (current?.events ?? []) : [], setLink };
}
