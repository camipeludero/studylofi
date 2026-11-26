import type { ThemeId } from "./themes";

/**
 * Desktop backgrounds ("scenes"). "pattern" = the theme's own wallpaper (grid, dots, stars...).
 * Image backgrounds are CC0/CC-BY pixel art; see src/assets/scenes/CREDITS.md.
 */
export type Background = {
  id: string;
  label: string;
  /** image URL; undefined for the theme pattern */
  src?: string;
  /** small preview for Settings */
  thumb?: string;
};

export const BACKGROUNDS: Background[] = [{ id: "pattern", label: "pattern" }];

export type BackgroundId = string;
/** "auto" follows the theme's default scene */
export type BackgroundChoice = "auto" | BackgroundId;

export const BACKGROUND_KEY = "studylofi.background";

/** Each theme's matching scene; falls back to its pattern until an image exists. */
export const THEME_BACKGROUND: Record<ThemeId, BackgroundId> = {
  moss: "pattern",
  pink: "pattern",
  classic: "pattern",
  beige: "pattern",
  midnight: "pattern",
  vaporwave: "pattern",
};

export const findBackground = (id: BackgroundId) => BACKGROUNDS.find((b) => b.id === id);

export function resolveBackground(choice: BackgroundChoice, theme: ThemeId): Background {
  const id = choice === "auto" ? THEME_BACKGROUND[theme] : choice;
  return findBackground(id) ?? BACKGROUNDS[0]!;
}
