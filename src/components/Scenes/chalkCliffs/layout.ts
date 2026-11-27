/** Scene size (art pixels), 16:9 like vapor wave. */
export const W = 320;
export const H = 180;
export const HORIZON = 80;

/** Grass edge along the cliff top: land lies right of it. Swings toward the viewer. */
export const edge = (y: number) => 204 - (y - HORIZON) * 0.3 + 2 * Math.sin(y * 0.2);
/** Width of the white cliff face: grows toward the viewer, with sharp peaks between the dips. */
export const faceW = (y: number) => (4 + (y - HORIZON) * 0.78) * (0.62 + 0.38 * Math.abs(Math.sin(y * 0.11)));
/** Where the cliff face meets the shingle. */
export const beach = (y: number) => edge(y) - faceW(y);
/** Skyline of the downs above the cliffs, rising to the right. */
export const downs = (x: number) => HORIZON - 2 - (x - 204) * 0.1 - 2 * Math.sin(x * 0.04);
/** Top of the foreground meadow. */
export const meadow = (x: number) => 150 + 0.05 * (x - 160) + 4 * Math.sin(x * 0.025 + 1);

/** Sky ramp, zenith to horizon. */
export const SKY = ["#1d55c8", "#2a66d0", "#3a78d6", "#4f8bdc", "#67a0e2", "#86b6e8", "#a6c9ee"] as const;
/** Sea ramp: deep far water to turquoise shallows. */
export const SEA = ["#1a3f8f", "#1d55a8", "#2070b8", "#2590b8", "#30aab0", "#58c2a6"] as const;
/** Grass ramp, sunlit and far to shaded and near. */
export const GRASS = ["#c9c77a", "#a9aa5c", "#8a9a44", "#6d7f36", "#56682c", "#435224", "#344019"] as const;
/** Cloud ramp [shadow, body, lit, rim]. */
export const CLOUD = ["#9db4dc", "#d4e0f2", "#eef3fb", "#ffffff"] as const;
/** Haze bank on the horizon, top to bottom. */
export const HAZE = ["#d3e0f3", "#b9cdea", "#9fb8e0"] as const;

export const C = {
  horizon: "#86aee0",
  chalk: "#f6f4ec",
  chalkShade: "#d6d9dc",
  chalkDeep: "#aeb6c0",
  shingle: "#7d7466",
  pebble: "#a39784",
  foam: "#ffffff",
  glint: "#ffffff",
  path: "#a8936a",
  pathShade: "#86744f",
  bush: "#2e3a1c",
  bushLit: "#435224",
  gorse: "#e8c84a",
  flower: "#f3e3a3",
  windGrass: "#e6d98a",
  gull: "#f4f6fb",
  gullShade: "#8a97ad",
} as const;
