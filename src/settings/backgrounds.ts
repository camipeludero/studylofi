import mossPoster from "@/assets/scenes/moss-poster.png";
import mossThumb from "@/assets/scenes/moss-thumb.png";
import mossVideo from "@/assets/scenes/moss.mp4";
import duskWiresThumb from "@/assets/scenes/dusk-wires-thumb.png";
import neonCityThumb from "@/assets/scenes/neon-city-thumb.png";
import nightHarborThumb from "@/assets/scenes/night-harbor-thumb.png";
import rainyArchesThumb from "@/assets/scenes/rainy-arches-thumb.png";
import { duskWires } from "@/components/Scenes/duskWires";
import { neonCity } from "@/components/Scenes/neonCity";
import { nightHarbor } from "@/components/Scenes/nightHarbor";
import { rainyWindow } from "@/components/Scenes/rainyWindow";
import type { SceneRenderer } from "@/components/Scenes/SceneCanvas";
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
  /** procedural canvas scene (renders a still frame under reduced motion) */
  scene?: SceneRenderer;
  /** small preview for Settings */
  thumb?: string;
  /** artist credit shown in Settings */
  credit?: string;
};

export const BACKGROUNDS: Background[] = [
  { id: "pattern", label: "pattern" },
  { id: "rainy-window", label: "rainy window", video: mossVideo, src: mossPoster, thumb: mossThumb, credit: "mimi moss" },
  { id: "rainy-arches", label: "rainy arches", scene: rainyWindow, thumb: rainyArchesThumb },
  { id: "night-harbor", label: "night harbor", scene: nightHarbor, thumb: nightHarborThumb },
  { id: "neon-city", label: "neon city", scene: neonCity, thumb: neonCityThumb },
  { id: "dusk-wires", label: "dusk wires", scene: duskWires, thumb: duskWiresThumb },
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
  beige: "dusk-wires",
  midnight: "night-harbor",
  vaporwave: "neon-city",
};

export const findBackground = (id: BackgroundId) => BACKGROUNDS.find((b) => b.id === id);

export function resolveBackground(choice: BackgroundChoice, theme: ThemeId): Background {
  const id = choice === "auto" ? THEME_BACKGROUND[theme] : choice;
  return findBackground(id) ?? BACKGROUNDS[0]!;
}
