import { describe, expect, it } from "vitest";
import { isSceneId, nextIndex, prevIndex, SCENES } from "./scenes";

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

describe("scenes", () => {
  it("has the Figma scenes with valid video ids", () => {
    expect(SCENES.map((s) => s.id)).toEqual(["lofi", "anime", "games", "cottage-core", "nature", "city", "minimal"]);
    for (const scene of SCENES) {
      expect(scene.tracks.length).toBeGreaterThan(0);
      for (const t of scene.tracks) expect(t.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
  });

  it("recognises video set ids", () => {
    expect(isSceneId("games")).toBe(true);
    expect(isSceneId("favorites")).toBe(false);
    expect(isSceneId("disco")).toBe(false);
  });
});
