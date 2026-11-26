import { describe, expect, it } from "vitest";
import { startFor } from "./useYouTubePlayer";

describe("startFor", () => {
  const track = { videoId: "abc", start: 92 };

  it("uses the track start on first mount", () => {
    expect(startFor(track, null)).toBe(92);
    expect(startFor({ videoId: "x" }, null)).toBe(0);
  });

  it("resumes the same video where it left off (whole seconds)", () => {
    expect(startFor(track, { videoId: "abc", time: 301.7 })).toBe(301);
  });

  it("ignores a saved position from another video", () => {
    expect(startFor(track, { videoId: "other", time: 301 })).toBe(92);
  });
});
