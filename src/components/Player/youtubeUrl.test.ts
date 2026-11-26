import { describe, expect, it } from "vitest";
import { parseYouTubeUrl, watchUrl } from "./youtubeUrl";

const ID = "jfKfPfyJRdk";

describe("parseYouTubeUrl", () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?feature=share&v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}&list=abc`,
    `https://youtu.be/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}?si=xyz`,
    `https://www.youtube.com/shorts/${ID}`,
    `youtube.com/watch?v=${ID}`,
    `  ${ID}  `,
  ])("reads the id from %s", (url) => {
    expect(parseYouTubeUrl(url)).toEqual({ videoId: ID });
  });

  it.each([
    ["t=90", 90],
    ["t=90s", 90],
    ["t=1m30s", 90],
    ["t=1h2m3s", 3723],
    ["start=45", 45],
  ])("reads the start time from %s", (query, start) => {
    expect(parseYouTubeUrl(`https://www.youtube.com/watch?v=${ID}&${query}`)).toEqual({ videoId: ID, start });
  });

  it("reads t= on short links", () => {
    expect(parseYouTubeUrl(`https://youtu.be/${ID}?t=12`)).toEqual({ videoId: ID, start: 12 });
  });

  it.each([
    "",
    "not a link",
    "https://vimeo.com/123456",
    "https://www.youtube.com/watch?v=short",
    "https://www.youtube.com/@LofiGirl",
    `https://evil.com/watch?v=${ID}`,
    "https://www.youtube.com/playlist?list=PL123",
  ])("rejects %s", (url) => {
    expect(parseYouTubeUrl(url)).toBeNull();
  });
});

describe("watchUrl", () => {
  it("builds a canonical link", () => {
    expect(watchUrl(ID)).toBe(`https://www.youtube.com/watch?v=${ID}`);
  });
});
