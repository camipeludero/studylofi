import { describe, expect, it } from "vitest";
import { addTile, cleanLayout, DEFAULT_LAYOUT, hiddenTiles, moveTile, removeTile, TILES } from "./homeLayout";

describe("home layout", () => {
  it("defaults to every tile; tolerates broken storage", () => {
    expect(cleanLayout(null)).toEqual(DEFAULT_LAYOUT);
    expect(cleanLayout({ tiles: "x" })).toEqual(DEFAULT_LAYOUT);
    expect(cleanLayout({ tiles: ["clock", "nope", "clock", "pet"] })).toEqual({ tiles: ["clock", "pet"] });
    expect(cleanLayout({ tiles: [] })).toEqual({ tiles: [] });
  });

  it("moves a tile to a new position", () => {
    const layout = { tiles: TILES.slice(0, 3) };
    expect(moveTile(layout, "clock", 0).tiles).toEqual(["clock", "weather", "quote"]);
    expect(moveTile(layout, "weather", 99).tiles).toEqual(["quote", "clock", "weather"]);
    expect(moveTile(layout, "quote", 1)).toBe(layout);
  });

  it("hides and adds back tiles", () => {
    const hidden = removeTile(DEFAULT_LAYOUT, "quote");
    expect(hiddenTiles(hidden)).toEqual(["quote"]);
    expect(addTile(hidden, "quote").tiles.at(-1)).toBe("quote");
    expect(addTile(DEFAULT_LAYOUT, "clock")).toBe(DEFAULT_LAYOUT);
  });
});
