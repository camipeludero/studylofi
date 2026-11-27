// radio-browser.info is a free, community-run directory; mirrors are tried in order.
const MIRRORS = ["de1", "fi1", "nl1"].map((host) => `https://${host}.api.radio-browser.info`);

/**
 * Current stream URL for a station. Uses /json/url/{uuid}, which also counts a play for the
 * station (radio-browser asks clients to do this). Only https streams work on an https site.
 */
export async function resolveStream(stationId: string, signal?: AbortSignal): Promise<string> {
  let httpOnly = false;
  for (const base of MIRRORS) {
    let url: string | undefined;
    try {
      const res = await fetch(`${base}/json/url/${stationId}`, { signal });
      if (!res.ok) continue;
      url = ((await res.json()) as { url?: string }).url;
    } catch (e) {
      if (signal?.aborted) throw e;
      continue; // try the next mirror
    }
    if (url?.startsWith("https://")) return url;
    if (url) httpOnly = true;
  }
  throw new Error(httpOnly ? "This station only streams over http" : "Couldn't reach the radio directory");
}
