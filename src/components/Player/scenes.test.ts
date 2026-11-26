import { describe, expect, it } from "vitest";
import { isSceneId, nextIndex, prevIndex, SCENES, shuffleIndex } from "./scenes";

describe("track navigation", () => {
  it("wraps forward", () => {
    expect(nextIndex(0, 3)).toBe(1);
    expect(nextIndex(2, 3)).toBe(0);
  });

  it("wraps backward", () => {
    expect(prevIndex(1, 3)).toBe(0);
    expect(prevIndex(0, 3)).toBe(2);
  });
});

describe("shuffleIndex", () => {
  it("never repeats the current track", () => {
    for (const r of [0, 0.2, 0.5, 0.99]) {
      expect(shuffleIndex(2, 5, () => r)).not.toBe(2);
    }
  });

  it("covers every other track", () => {
    const picks = new Set([0, 0.25, 0.5, 0.75].map((r) => shuffleIndex(1, 5, () => r)));
    expect(picks).toEqual(new Set([0, 2, 3, 4]));
  });

  it("handles a single track", () => {
    expect(shuffleIndex(0, 1)).toBe(0);
  });
});

describe("scenes", () => {
  it("has the Figma scenes with valid video ids", () => {
    expect(SCENES.map((s) => s.id)).toEqual(["lofi", "anime", "games", "cottage-core", "nature", "city", "minimal"]);
    for (const scene of SCENES) {
      expect(scene.tracks.length).toBeGreaterThan(0);
      for (const t of scene.tracks) expect(t.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
  });

  it("recognises scene ids including favorites", () => {
    expect(isSceneId("games")).toBe(true);
    expect(isSceneId("favorites")).toBe(true);
    expect(isSceneId("disco")).toBe(false);
  });
});
