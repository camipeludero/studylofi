import { describe, expect, it } from "vitest";
import { ACCESSORIES, ACCESSORY_IDS, dress } from "./accessories";
import { PET_SPRITES, SPECIES } from "./sprites";

describe("accessories", () => {
  it("no accessory leaves the sprite as it is", () => {
    expect(dress(PET_SPRITES.cat, "cat", undefined)).toBe(PET_SPRITES.cat);
  });

  it("every accessory fits on every pet, in both frames, at the same size", () => {
    for (const species of SPECIES)
      for (const id of ACCESSORY_IDS) {
        const dressed = dress(PET_SPRITES[species], species, id);
        const [a, b] = dressed.frames;
        expect(a!.length).toBe(b!.length);
        expect(a!.length).toBe(PET_SPRITES[species].frames[0]!.length + 5);
        expect(a!.every((r) => r.length === 24)).toBe(true);
        const keys = Object.keys(ACCESSORIES[id].palette);
        expect(a!.some((r) => keys.some((k) => r.includes(k)))).toBe(true);
        expect(dressed.palette.e).toBe(PET_SPRITES[species].palette.e);
      }
  });

  it("the accessory sits right above the head", () => {
    const rows = dress(PET_SPRITES.frog, "frog", "flower").frames[0]!;
    // frog head top is row 2 (+5 room): the flower's bottom row is just above it
    expect(rows[6]).toContain("P");
    expect(rows[7]![15]).toBe("o");
  });
});
