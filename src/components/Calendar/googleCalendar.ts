import { fromGoogle, type CalEvent, type GoogleEvent } from "./calendarLogic";

/**
 * Optional Google Calendar connection (read-only, free). Needs an OAuth client ID from Google Cloud
 * in VITE_GOOGLE_CLIENT_ID; without it the calendar is just a calendar.
 * Browser-only: Google Identity Services hands the page a 1-hour access token, no server involved.
 */
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
/** Read events only. The narrowest scope that lists a calendar's events. */
const SCOPE = "https://www.googleapis.com/auth/calendar.events.readonly";
const GIS_SRC = "https://accounts.google.com/gsi/client";

export const googleConfigured = Boolean(CLIENT_ID);

/** Kept on this device only. `token` is short-lived; `expires` is epoch ms. */
export type GoogleLink = { token: string; expires: number };
export const GOOGLE_KEY = "studylofi.calendar.google";
export const isLive = (link: GoogleLink | null, now = Date.now()): link is GoogleLink => Boolean(link && link.expires > now);

type TokenResponse = { access_token?: string; expires_in?: number; error?: string };
type TokenClient = { requestAccessToken(options?: { prompt?: string }): void };
type Gis = {
  accounts: {
    oauth2: {
      initTokenClient(config: {
        client_id: string;
        scope: string;
        callback: (res: TokenResponse) => void;
        error_callback?: (err: { type?: string }) => void;
      }): TokenClient;
      revoke(token: string, done?: () => void): void;
    };
  };
};

declare global {
  interface Window {
    google?: Gis;
  }
}

let gis: Promise<Gis> | null = null;

function loadGis(): Promise<Gis> {
  gis ??= new Promise<Gis>((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve(window.google);
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.onload = () => (window.google ? resolve(window.google) : reject(new Error("Google sign-in didn't load")));
    script.onerror = () => {
      gis = null;
      reject(new Error("Couldn't reach Google"));
    };
    document.head.append(script);
  });
  return gis;
}

/** Warm up the sign-in script, so the popup opens straight from the click. */
export const prepareGoogle = () => void (googleConfigured && loadGis().catch(() => {}));

/**
 * Opens Google's popup and resolves with a fresh token. Call from a click.
 * `again`: the user already agreed once, so skip the consent screen when Google allows.
 */
export async function connectGoogle(again = false): Promise<GoogleLink> {
  if (!CLIENT_ID) throw new Error("Google Calendar isn't set up");
  const { accounts } = await loadGis();
  return new Promise<GoogleLink>((resolve, reject) => {
    accounts.oauth2
      .initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        callback: (res) =>
          res.access_token
            ? resolve({ token: res.access_token, expires: Date.now() + (res.expires_in ?? 3600) * 1000 - 60_000 })
            : reject(new Error(res.error === "access_denied" ? "Google Calendar access wasn't granted" : "Couldn't connect to Google")),
        error_callback: (err) => reject(new Error(err.type === "popup_closed" ? "Sign-in was closed" : "Couldn't open Google sign-in")),
      })
      .requestAccessToken({ prompt: again ? "" : "consent" });
  });
}

/** Takes back the access the user gave. Best effort: the token expires within the hour anyway. */
export function disconnectGoogle(link: GoogleLink | null) {
  if (link) window.google?.accounts.oauth2.revoke(link.token);
}

export class GoogleAuthError extends Error {}

/** Events of the main calendar between two local days (`to` exclusive). */
export async function fetchEvents(token: string, from: Date, to: Date, signal?: AbortSignal): Promise<CalEvent[]> {
  const params = new URLSearchParams({
    timeMin: from.toISOString(),
    timeMax: to.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "250",
    fields: "items(id,summary,htmlLink,status,start,end)",
  });
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  if (res.status === 401 || res.status === 403) throw new GoogleAuthError("Google Calendar needs reconnecting");
  if (!res.ok) throw new Error(`Google Calendar error (${res.status})`);
  const data = (await res.json()) as { items?: GoogleEvent[] };
  return fromGoogle(data.items ?? []);
}
