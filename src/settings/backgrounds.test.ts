import { describe, expect, it } from "vitest";
import { BACKGROUNDS, resolveBackground, THEME_BACKGROUND } from "./backgrounds";
import { THEMES } from "./themes";

describe("backgrounds", () => {
  it("every theme has a default scene that exists", () => {
    for (const t of THEMES) {
      expect(BACKGROUNDS.some((b) => b.id === THEME_BACKGROUND[t.id])).toBe(true);
    }
  });

  it("auto follows the theme; an explicit choice wins", () => {
    for (const t of THEMES) expect(resolveBackground("auto", t.id).id).toBe(THEME_BACKGROUND[t.id]);
    expect(resolveBackground("pattern", "moss").id).toBe("pattern");
  });

  it("every canvas scene has a picker thumbnail", () => {
    for (const b of BACKGROUNDS.filter((b) => b.scene)) expect(b.thumb, b.id).toBeTruthy();
  });

  it("unknown ids fall back to the pattern", () => {
    expect(resolveBackground("deleted-scene", "midnight").id).toBe("pattern");
  });
});
