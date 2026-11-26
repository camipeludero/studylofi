// All families are in the Google Fonts link in index.html (files only download when used).
export const FONTS = [
  { id: "space-mono", label: "Space Mono" },
  { id: "vt323", label: "VT323" },
  { id: "dotgothic", label: "DotGothic16" },
  { id: "silkscreen", label: "Silkscreen" },
  { id: "tiny5", label: "Tiny5" },
  { id: "jersey", label: "Jersey 10" },
  { id: "press-start", label: "Press Start 2P" },
] as const;

export type FontId = (typeof FONTS)[number]["id"];

export const DEFAULT_FONT: FontId = "space-mono";
export const FONT_KEY = "studylofi.font";

export const isFontId = (v: unknown): v is FontId => FONTS.some((f) => f.id === v);
