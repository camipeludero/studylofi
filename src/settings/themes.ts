// Palettes from the Figma "Theme - *" frames; values must match src/index.css.
export const THEMES = [
  { id: "moss", label: "moss", swatches: ["#98a484", "#c2cb9c", "#d0debd", "#f4f7eb"] },
  { id: "pink", label: "pink", swatches: ["#bdb0f5", "#e57fc8", "#ff5c94", "#ffffff"] },
  { id: "classic", label: "classic", swatches: ["#212121", "#a5a5a5", "#d4d4d4", "#f4f4f4"] },
  { id: "beige", label: "beige", swatches: ["#9b6d5e", "#c68354", "#d0ab99", "#e9dbce"] },
  { id: "midnight", label: "midnight", swatches: ["#222e3e", "#6982aa", "#b4cce8", "#d8dbea"] },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "moss";
export const THEME_KEY = "studylofi.theme";

export const isThemeId = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);
