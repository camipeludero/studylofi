/** Scene size and a fixed palette: every pixel is one of these (no alpha blending). */
export const W = 256;
export const H = 160;

/** Night sky, top to the glowing city line. */
export const SKY = ["#0f0628", "#170a3a", "#21104e", "#2d1663", "#3d1c78", "#53228a", "#6e2896", "#8e309c", "#b03c9c"] as const;
/** Clouds lit from below by the city: [shadow, body, lit, rim]. */
export const CLOUD_HIGH = ["#1a0c40", "#25125a", "#3a1a78", "#6a2a96"] as const;
export const CLOUD_LOW = ["#2c1468", "#3d1c80", "#6a2a9a", "#c04aa6"] as const;

/** Tower body ramps per depth: [lit edge, body, shade, deep]. */
export const FAR = ["#5a3a9e", "#43288a", "#381f78", "#2e1a66"] as const;
export const MID = ["#3f2a88", "#2a1858", "#21124a", "#190d3a"] as const;
export const NEAR = ["#2c1a5a", "#170c34", "#120a2a", "#0d0720"] as const;

export const C = {
  black: "#08041a",
  ink: "#0d0720",
  haze: "#9a3a9e",
  star: "#f2e6ff",
  starDim: "#8f78c8",
  cyan: "#6fe0ee",
  cyanHot: "#d4fbff",
  cyanDim: "#2f7ab0",
  pink: "#ff6ec7",
  pinkHot: "#ffd0ee",
  pinkDim: "#a43a9a",
  rose: "#f7a8d8",
  gold: "#ffd88a",
  goldDim: "#a8706e",
  violet: "#a08cff",
  violetDim: "#5a46a8",
  red: "#ff4d6d",
  redDim: "#8a2a5e",
  winFar: "#8a78d8",
  winOff: "#2a1a52",
} as const;

/** Neon colour with its dim halo partner. */
export const NEON = {
  cyan: [C.cyan, C.cyanDim],
  pink: [C.pink, C.pinkDim],
  gold: [C.gold, C.goldDim],
  rose: [C.rose, C.pinkDim],
} as const;
export type NeonName = keyof typeof NEON;

export const WINDOW_LIGHTS = [C.cyan, C.pink, C.gold, C.rose] as const;
