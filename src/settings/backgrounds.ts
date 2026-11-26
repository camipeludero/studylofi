import mossPoster from "@/assets/scenes/moss-poster.png";
import mossThumb from "@/assets/scenes/moss-thumb.png";
import mossVideo from "@/assets/scenes/moss.mp4";
import type { ThemeId } from "./themes";

/**
 * Desktop backgrounds ("scenes"). "pattern" = the theme's own wallpaper (grid, dots, stars...).
 * Pixel-art images/videos; see src/assets/scenes/CREDITS.md.
 */
export type Background = {
  id: string;
  label: string;
  /** still image URL (also the video's poster / reduced-motion fallback); undefined for the theme pattern */
  src?: string;
  /** looping, muted video */
  video?: string;
  /** small preview for Settings */
  thumb?: string;
  /** artist credit shown in Settings */
  credit?: string;
};

export const BACKGROUNDS: Background[] = [
  { id: "pattern", label: "pattern" },
  { id: "rainy-window", label: "rainy window", video: mossVideo, src: mossPoster, thumb: mossThumb, credit: "mimi moss" },
];

export type BackgroundId = string;
/** "auto" follows the theme's default scene */
export type BackgroundChoice = "auto" | BackgroundId;

export const BACKGROUND_KEY = "studylofi.background";

/** Each theme's matching scene; falls back to its pattern until an image exists. */
export const THEME_BACKGROUND: Record<ThemeId, BackgroundId> = {
  moss: "rainy-window",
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
