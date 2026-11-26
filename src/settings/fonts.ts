// Built-in fonts. Families are in the Google Fonts link in index.html (files only download when used)
// and mapped to data-font in index.css; `family` is used for previews.
export const FONTS = [
  { id: "space-mono", label: "Space Mono", family: '"Space Mono", monospace' },
  { id: "vt323", label: "VT323", family: '"VT323", monospace' },
  { id: "dotgothic", label: "DotGothic16", family: '"DotGothic16", monospace' },
  { id: "silkscreen", label: "Silkscreen", family: '"Silkscreen", monospace' },
  { id: "tiny5", label: "Tiny5", family: '"Tiny5", monospace' },
  { id: "jersey", label: "Jersey 10", family: '"Jersey 10", monospace' },
  { id: "press-start", label: "Press Start 2P", family: '"Press Start 2P", monospace' },
] as const;

/** A built-in font id, or "custom" for a user-supplied font URL. */
export type FontId = (typeof FONTS)[number]["id"] | "custom";

export const DEFAULT_FONT: FontId = "space-mono";
export const FONT_KEY = "studylofi.font";

export const isFontId = (v: unknown): v is FontId => v === "custom" || FONTS.some((f) => f.id === v);
