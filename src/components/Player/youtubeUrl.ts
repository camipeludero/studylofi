import type { Track } from "./scenes";

const ID = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"]);

/** "90", "90s", "1m30s", "1h2m3s" -> seconds */
function parseTime(value: string | null): number | undefined {
  if (!value) return undefined;
  if (/^\d+s?$/.test(value)) return parseInt(value, 10);
  const m = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!m || !m[0]) return undefined;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/** Extracts a video id (and start time) from any common YouTube link, or a bare id. */
export function parseYouTubeUrl(input: string): Track | null {
  const text = input.trim();
  if (ID.test(text)) return { videoId: text };

  let url: URL;
  try {
    url = new URL(/^https?:\/\//.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  let id: string | undefined;
  if (url.hostname === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0];
  } else if (HOSTS.has(url.hostname)) {
    const [, kind, value] = url.pathname.split("/");
    id = kind === "watch" ? (url.searchParams.get("v") ?? undefined) : ["embed", "live", "shorts", "v"].includes(kind ?? "") ? value : undefined;
  }
  if (!id || !ID.test(id)) return null;

  const start = parseTime(url.searchParams.get("t") ?? url.searchParams.get("start"));
  return start ? { videoId: id, start } : { videoId: id };
}

export const watchUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;
