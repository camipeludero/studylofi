// Swatches shown in Settings; values must match src/index.css.
// Palettes from the Figma "Theme - *" frames, except moss (olive pixel-app references), classic (early Macintosh), vaporwave, midnight and beige (moodboard references).
export const THEMES = [
  { id: "moss", label: "moss", swatches: ["#2e3a1c", "#5b6a37", "#a9aa7c", "#f3e3a3"] },
  { id: "pink", label: "pink", swatches: ["#bdb0f5", "#e57fc8", "#ff5c94", "#ffffff"] },
  { id: "classic", label: "classic", swatches: ["#000000", "#808080", "#d0d0d0", "#ffffff"] },
  { id: "beige", label: "beige", swatches: ["#6e4f3a", "#c47a2c", "#b9c0cd", "#f7f0e1"] },
  { id: "midnight", label: "midnight", swatches: ["#0b1240", "#2338a8", "#9ec5ff", "#dbe8ff"] },
  { id: "vaporwave", label: "vaporwave", swatches: ["#3b2585", "#7b6ad9", "#6fe0ee", "#f7a8d8"] },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "moss";
export const THEME_KEY = "studylofi.theme";

export const isThemeId = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);
