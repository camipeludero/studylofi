import { describe, expect, it } from "vitest";
import { addTile, cleanLayout, cycleSize, DEFAULT_LAYOUT, hiddenTiles, moveTile, removeTile, sizeOf, TILES } from "./homeLayout";

describe("home layout", () => {
  it("defaults to every tile; tolerates broken storage", () => {
    expect(cleanLayout(null)).toEqual(DEFAULT_LAYOUT);
    expect(cleanLayout({ tiles: "x" })).toEqual(DEFAULT_LAYOUT);
    expect(cleanLayout({ tiles: ["clock", "nope", "clock", "pet"] })).toEqual({ tiles: ["clock", "pet"], sizes: {} });
    expect(cleanLayout({ tiles: [] })).toEqual({ tiles: [], sizes: {} });
    // layouts saved before sizes existed keep their order
    expect(cleanLayout({ tiles: ["pet"] }).tiles).toEqual(["pet"]);
  });

  it("moves a tile to a new position", () => {
    const layout = { tiles: TILES.slice(0, 3), sizes: {} };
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

  it("sizes: defaults per tile, cycles through what a tile supports, drops sizes it can't take", () => {
    expect(sizeOf(DEFAULT_LAYOUT, "clock")).toBe("wide");
    expect(sizeOf(DEFAULT_LAYOUT, "pet")).toBe("small");
    let layout = cycleSize(DEFAULT_LAYOUT, "images");
    expect(sizeOf(layout, "images")).toBe("wide");
    layout = cycleSize(cycleSize(layout, "images"), "images");
    expect(sizeOf(layout, "images")).toBe("small");
    expect(cleanLayout({ tiles: ["pet"], sizes: { pet: "big", clock: "small", nope: "wide" } }).sizes).toEqual({ clock: "small" });
  });
});
