import { describe, expect, it } from "vitest";
import { BLOCKS_DEFAULTS, cleanBlocks, cleanSnake, SNAKE_DEFAULTS } from "./gameOptions";

describe("game options", () => {
  it("falls back to defaults for missing or invalid values", () => {
    expect(cleanSnake(null)).toEqual(SNAKE_DEFAULTS);
    expect(cleanSnake({ size: "huge" as never, pace: "fast", wrap: "yes" as never })).toEqual({ ...SNAKE_DEFAULTS, pace: "fast" });
    expect(cleanBlocks({ ghost: false })).toEqual({ ...BLOCKS_DEFAULTS, ghost: false });
    expect(cleanBlocks({ pace: "warp" as never })).toEqual(BLOCKS_DEFAULTS);
  });
});
