export type Track = { videoId: string; start?: number };

/**
 * Curated scenes. Every video was checked to allow embedding (YouTube oEmbed, 2026-11-26).
 * Titles come from the player at runtime, so only ids are stored.
 */
export const SCENES = [
  {
    id: "lofi",
    label: "lofi",
    tracks: [
      { videoId: "jfKfPfyJRdk" }, // Lofi Girl - lofi hip hop radio
      { videoId: "5wRWniH7rt8", start: 92 }, // cherry blossom (jazzhop mix)
      { videoId: "gnZImHvA0ME" }, // Soothing Breeze [asian lofi]
      { videoId: "_tV5LEBDs7w" }, // Cozy Winter
      { videoId: "BTYAsjAVa3I" }, // 3 A.M Study Session
    ],
  },
  {
    id: "anime",
    label: "anime",
    tracks: [
      { videoId: "3jWRrafhO7M" }, // Ghibli jazz & bossa nova
      { videoId: "gnZImHvA0ME" }, // Soothing Breeze [asian lofi]
      { videoId: "5wRWniH7rt8", start: 92 }, // cherry blossom
      { videoId: "jfKfPfyJRdk" }, // Lofi Girl radio
    ],
  },
  {
    id: "games",
    label: "games",
    tracks: [
      { videoId: "YqU0N7N9JSs" }, // Nintendo LoFi 24/7 radio
      { videoId: "GdzrrWA8e7A" }, // Zelda & Chill
      { videoId: "rJlY1uKL87k" }, // Zelda & Chill 2
      { videoId: "ff6ITpz3mgY" }, // study with k.k. (animal crossing)
      { videoId: "pows4hnlzJU" }, // animal crossing lofi mix
      { videoId: "4xDzrJKXOOY" }, // synthwave radio - beats to chill/game to
    ],
  },
  {
    id: "cottage-core",
    label: "cottage-core",
    tracks: [
      { videoId: "1fueZCTYkpA" }, // Morning Coffee
      { videoId: "_tV5LEBDs7w" }, // Cozy Winter
      { videoId: "2gliGzb2_1I" }, // coffee to go! jazzy lofi
      { videoId: "NJuSStkIZBg" }, // Rainy Jazz Cafe
    ],
  },
  {
    id: "nature",
    label: "nature",
    tracks: [
      { videoId: "xNN7iTA57jM" }, // Forest sounds
      { videoId: "WHPEKLQID4U" }, // Ocean waves
      { videoId: "sF80I-TQiW0" }, // lofi rain
      { videoId: "q76bMs-NwRk" }, // gentle night rain
    ],
  },
  {
    id: "city",
    label: "city",
    tracks: [
      { videoId: "lTRiuFIWV54" }, // 1 A.M Study Session
      { videoId: "BTYAsjAVa3I" }, // 3 A.M Study Session
      { videoId: "TURbeWK2wwg" }, // 4 A.M Study Session
      { videoId: "5yx6BWlEVcY" }, // Chillhop radio
      { videoId: "7NOSDKb0HlU" }, // Chillhop lofi radio
    ],
  },
  {
    id: "minimal",
    label: "minimal",
    tracks: [
      { videoId: "Dx5qFachd3A" }, // relaxing jazz piano radio
      { videoId: "mIYzp5rcTvU" }, // classical music for reading
      { videoId: "rUxyKA_-grg" }, // Lofi Girl - beats to sleep/chill to
      { videoId: "DWcJFNfaw9c" }, // lofi hip hop - sleep/chill
    ],
  },
] as const satisfies readonly { id: string; label: string; tracks: readonly Track[] }[];

export type SceneId = (typeof SCENES)[number]["id"] | "favorites";

export const DEFAULT_SCENE: SceneId = "lofi";
export const isSceneId = (v: unknown): v is SceneId => v === "favorites" || SCENES.some((s) => s.id === v);

export const nextIndex = (i: number, length: number) => (i + 1) % length;
export const prevIndex = (i: number, length: number) => (i - 1 + length) % length;

/** Random index different from `current` (when there is more than one track). */
export function shuffleIndex(current: number, length: number, random: () => number = Math.random) {
  if (length <= 1) return 0;
  const pick = Math.floor(random() * (length - 1));
  return pick >= current ? pick + 1 : pick;
}

export const thumbnail = (videoId: string, size: "default" | "hqdefault" = "hqdefault") =>
  `https://i.ytimg.com/vi/${videoId}/${size}.jpg`;
