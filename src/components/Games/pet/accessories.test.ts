import { describe, expect, it } from "vitest";
import { ACCESSORIES, ACCESSORY_IDS, dress, headTop, petFrames } from "./accessories";
import { PET_ART } from "./petArt";
import { adopt } from "./petLogic";
import { POSES, SPECIES } from "./sprites";

describe("accessories", () => {
  it("no accessory leaves the frame as it is", () => {
    const rows = PET_ART.cat.poses.idle;
    expect(dress(rows, "cat", undefined)).toBe(rows);
  });

  it("finds the top of the head in every pose of every pet", () => {
    for (const s of SPECIES)
      for (const pose of POSES) {
        const frames = pose === "walk" ? PET_ART[s].poses.walk : [PET_ART[s].poses[pose]];
        for (const rows of frames) expect(headTop(rows, s), `${s} ${pose}`).not.toBeNull();
      }
  });

  it("every accessory fits on every pet in every pose, all frames the same size", () => {
    for (const s of SPECIES)
      for (const id of ACCESSORY_IDS)
        for (const pose of POSES) {
          const frames = petFrames({ ...adopt(s, "x", 0), wear: id }, pose);
          const keys = Object.keys(ACCESSORIES[id].palette);
          for (const f of frames) {
            expect(f.rows).toHaveLength(PET_ART[s].poses.idle.length + 5);
            expect(f.rows.every((r) => r.length === PET_ART[s].poses.idle[0]!.length)).toBe(true);
            expect(f.rows.some((r) => keys.some((k) => r.includes(k))), `${s} ${id} ${pose}`).toBe(true);
            for (const k of keys) expect(f.palette[k]).toBe(ACCESSORIES[id].palette[k]);
          }
        }
  });

  it("the hat follows the head: lower when the pet eats than when it stands", () => {
    const top = (pose: "idle" | "eat") => {
      const rows = petFrames({ ...adopt("cat", "x", 0), wear: "crown" }, pose)[0]!.rows;
      return rows.findIndex((r) => r.includes("Y"));
    };
    expect(top("eat")).toBeGreaterThan(top("idle"));
  });

  it("a coat changes the colors, not the shape", () => {
    const orange = petFrames(adopt("cat", "x", 0, "orange"), "idle")[0]!;
    const black = petFrames(adopt("cat", "x", 0, "black"), "idle")[0]!;
    expect(black.rows).toEqual(orange.rows);
    expect(black.palette.b).not.toBe(orange.palette.b);
    expect(petFrames(adopt("cat", "x", 0, "nope"), "idle")[0]!.palette.b).toBe(PET_ART.cat.palette.b);
  });
});
