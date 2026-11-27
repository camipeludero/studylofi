import bitGardenThumb from "@/assets/scenes/bit-garden-thumb.png";
import chalkCliffsThumb from "@/assets/scenes/chalk-cliffs-thumb.png";
import duskWiresThumb from "@/assets/scenes/dusk-wires-thumb.png";
import hillTowerThumb from "@/assets/scenes/hill-tower-thumb.png";
import pinkSunsetThumb from "@/assets/scenes/pink-sunset-thumb.png";
import neonCityThumb from "@/assets/scenes/neon-city-thumb.png";
import nightHarborThumb from "@/assets/scenes/night-harbor-thumb.png";
import rainyArchesThumb from "@/assets/scenes/rainy-arches-thumb.png";
import synthCityThumb from "@/assets/scenes/synth-city-thumb.png";
import vaporWaveThumb from "@/assets/scenes/vapor-wave-thumb.png";
import { bitGarden } from "@/components/Scenes/bitGarden";
import { chalkCliffs } from "@/components/Scenes/chalkCliffs";
import { duskWires } from "@/components/Scenes/duskWires";
import { hillTower } from "@/components/Scenes/hillTower";
import { neonCity } from "@/components/Scenes/neonCity";
import { nightHarbor } from "@/components/Scenes/nightHarbor";
import { pinkSunset } from "@/components/Scenes/pinkSunset";
import { rainyWindow } from "@/components/Scenes/rainyWindow";
import { synthCity } from "@/components/Scenes/synthCity";
import { vaporWave } from "@/components/Scenes/vaporWave";
import type { SceneRenderer } from "@/components/Scenes/SceneCanvas";
import type { ThemeId } from "./themes";

/**
 * Desktop backgrounds ("scenes"). "pattern" = the theme's own wallpaper (grid, dots, stars...).
 * All scenes are original (drawn in code, no third-party art); see src/assets/scenes/CREDITS.md.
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
  { id: "synth-city", label: "synth city", scene: synthCity, thumb: synthCityThumb },
  { id: "hill-tower", label: "hill tower", scene: hillTower, thumb: hillTowerThumb },
  { id: "chalk-cliffs", label: "chalk cliffs", scene: chalkCliffs, thumb: chalkCliffsThumb },
  { id: "rainy-arches", label: "rainy arches", scene: rainyWindow, thumb: rainyArchesThumb },
  { id: "night-harbor", label: "night harbor", scene: nightHarbor, thumb: nightHarborThumb },
  { id: "neon-city", label: "neon city", scene: neonCity, thumb: neonCityThumb },
  { id: "vapor-wave", label: "vapor wave", scene: vaporWave, thumb: vaporWaveThumb },
  { id: "dusk-wires", label: "dusk wires", scene: duskWires, thumb: duskWiresThumb },
  { id: "pink-sunset", label: "pink sunset", scene: pinkSunset, thumb: pinkSunsetThumb },
  { id: "bit-garden", label: "1-bit garden", scene: bitGarden, thumb: bitGardenThumb },
];

export type BackgroundId = string;
/** "auto" follows the theme's default scene */
export type BackgroundChoice = "auto" | BackgroundId;

export const BACKGROUND_KEY = "studylofi.background";

/** Each theme's matching scene; falls back to its pattern until an image exists. */
export const THEME_BACKGROUND: Record<ThemeId, BackgroundId> = {
  moss: "rainy-arches",
  pink: "pink-sunset",
  classic: "bit-garden",
  beige: "dusk-wires",
  midnight: "night-harbor",
  vaporwave: "vapor-wave",
};

export const findBackground = (id: BackgroundId) => BACKGROUNDS.find((b) => b.id === id);

export function resolveBackground(choice: BackgroundChoice, theme: ThemeId): Background {
  const id = choice === "auto" ? THEME_BACKGROUND[theme] : choice;
  return findBackground(id) ?? BACKGROUNDS[0]!;
}
