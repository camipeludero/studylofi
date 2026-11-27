import { describe, expect, it } from "vitest";
import { parseSpotifyLink, spotifyEmbedUrl } from "./spotify";

const ID = "37i9dQZF1DX8Uebhn9wzrS";

describe("parseSpotifyLink", () => {
  it.each([
    [`https://open.spotify.com/playlist/${ID}`, "playlist"],
    [`https://open.spotify.com/playlist/${ID}?si=abc123`, "playlist"],
    [`https://open.spotify.com/intl-es/album/${ID}`, "album"],
    [`https://open.spotify.com/embed/track/${ID}`, "track"],
    [`open.spotify.com/artist/${ID}`, "artist"],
    [`spotify:show:${ID}`, "show"],
    [`spotify:episode:${ID}`, "episode"],
  ])("reads %s", (link, type) => {
    expect(parseSpotifyLink(link)).toEqual({ type, id: ID });
  });

  it.each([
    "",
    "not a link",
    `https://spotify.com/playlist/${ID}`,
    `https://evil.example/playlist/${ID}`,
    `https://open.spotify.com/user/${ID}`,
    "https://open.spotify.com/playlist/short",
    `spotify:user:${ID}`,
  ])("rejects %s", (link) => {
    expect(parseSpotifyLink(link)).toBeNull();
  });
});

describe("spotifyEmbedUrl", () => {
  it("builds the official embed URL", () => {
    expect(spotifyEmbedUrl({ type: "playlist", id: ID })).toBe(`https://open.spotify.com/embed/playlist/${ID}`);
  });
});
