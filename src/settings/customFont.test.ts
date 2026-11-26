import { describe, expect, it } from "vitest";
import { parseFontUrl } from "./customFont";

describe("parseFontUrl", () => {
  it("reads the family from a Google Fonts link", () => {
    expect(parseFontUrl("https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap")).toEqual({
      url: "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap",
      family: "Press Start 2P",
      label: "Press Start 2P",
      kind: "stylesheet",
    });
  });

  it("strips weight/axis specs from the family", () => {
    expect(parseFontUrl(" https://fonts.googleapis.com/css2?family=Inter:wght@400..700 ")).toMatchObject({ family: "Inter" });
  });

  it("accepts direct font files and labels them by file name", () => {
    expect(parseFontUrl("https://example.com/fonts/My%20Pixel.woff2")).toMatchObject({
      kind: "file",
      label: "My Pixel",
      family: "studylofi custom",
    });
    expect(parseFontUrl("https://cdn.test/a.TTF")).toMatchObject({ kind: "file" });
  });

  it("rejects non-https, non-font and non-Google stylesheets", () => {
    expect(parseFontUrl("http://fonts.googleapis.com/css2?family=Inter")).toEqual({ error: "Use an https link" });
    expect(parseFontUrl("not a url")).toHaveProperty("error");
    expect(parseFontUrl("https://evil.example/style.css")).toHaveProperty("error");
    expect(parseFontUrl("https://fonts.googleapis.com/css2")).toEqual({ error: "The Google Fonts link has no family" });
  });
});
