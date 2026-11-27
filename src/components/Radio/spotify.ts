export const SPOTIFY_TYPES = ["track", "album", "playlist", "artist", "episode", "show"] as const;
export type SpotifyType = (typeof SPOTIFY_TYPES)[number];
export type SpotifyLink = { type: SpotifyType; id: string };

const ID = /^[A-Za-z0-9]{22}$/;
const isType = (v: string | undefined): v is SpotifyType => SPOTIFY_TYPES.includes(v as SpotifyType);

/** Reads open.spotify.com links (incl. /intl-xx/ and /embed/) and spotify: URIs. */
export function parseSpotifyLink(input: string): SpotifyLink | null {
  const text = input.trim();
  const uri = text.match(/^spotify:([a-z]+):([A-Za-z0-9]+)$/);
  if (uri) return isType(uri[1]) && ID.test(uri[2]!) ? { type: uri[1], id: uri[2]! } : null;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.hostname !== "open.spotify.com") return null;
  const parts = url.pathname.split("/").filter((p) => p && !p.startsWith("intl-") && p !== "embed");
  const [type, id] = parts;
  return isType(type) && id && ID.test(id) ? { type, id } : null;
}

export const spotifyEmbedUrl = ({ type, id }: SpotifyLink) => `https://open.spotify.com/embed/${type}/${id}`;
