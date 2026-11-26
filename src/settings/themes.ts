// Swatches shown in Settings; values must match src/index.css.
// Palettes from the Figma "Theme - *" frames, except moss (olive pixel-app references), classic (Windows 95), vaporwave and midnight (pixel night references).
export const THEMES = [
  { id: "moss", label: "moss", swatches: ["#2e3a1c", "#5b6a37", "#a9aa7c", "#f3e3a3"] },
  { id: "pink", label: "pink", swatches: ["#bdb0f5", "#e57fc8", "#ff5c94", "#ffffff"] },
  { id: "classic", label: "classic", swatches: ["#000080", "#008080", "#c0c0c0", "#ffffff"] },
  { id: "beige", label: "beige", swatches: ["#9b6d5e", "#c68354", "#d0ab99", "#e9dbce"] },
  { id: "midnight", label: "midnight", swatches: ["#0b1240", "#2338a8", "#9ec5ff", "#dbe8ff"] },
  { id: "vaporwave", label: "vaporwave", swatches: ["#3b2585", "#7b6ad9", "#6fe0ee", "#f7a8d8"] },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "moss";
export const THEME_KEY = "studylofi.theme";

export const isThemeId = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);
