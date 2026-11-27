/** Scene size (art pixels), 16:9 like vapor wave. */
export const W = 320;
export const H = 180;
export const HORIZON = 78;
/** Where the line of cliffs vanishes into the distance. */
export const X0 = 118;

const far = (x: number) => Math.max(0, x - X0);
/** Sister phase: each whole number is one hump; humps get narrower with distance. */
const phase = (x: number) => 4 * Math.log(1 + far(x) / 40);
/** 0 in a dip between two cliffs, 1 on top of a hump (rounded tops, sharp V dips). */
export const hump = (x: number) => Math.sin(Math.PI * (phase(x) % 1)) ** 0.5;
/** 0..1 across one sister, left to right. */
export const across = (x: number) => phase(x) % 1;

/** Top of the white face (where the grass cap ends). */
export const top = (x: number) => 77 - far(x) * 0.07 + (1 + far(x) * 0.07) * (1 - hump(x));
/** Foot of the face (where it meets the shingle). */
export const bottom = (x: number) => 79 + far(x) * 0.22;
/** Skyline of the downs behind the cliffs: follows the humps, rising toward the viewer. */
export const skyline = (x: number) => top(x) - (2 + far(x) * 0.05 * (0.4 + 0.6 * hump(x))) - far(x) * 0.02;
/** Top of the foreground headland the viewer stands on. */
export const meadow = (x: number) => 146 + (x / W) * 22 + 3 * Math.sin(x * 0.03);

/** Sky ramp, zenith to horizon. */
export const SKY = ["#1d55c8", "#2a66d0", "#3a78d6", "#4f8bdc", "#67a0e2", "#86b6e8", "#a6c9ee"] as const;
/** Sea ramp: deep far water to turquoise chalky shallows. */
export const SEA = ["#1a3f8f", "#1d55a8", "#2070b8", "#2590b8", "#30aab0", "#58c2a6"] as const;
/** Grass ramp, sunlit to shaded. */
export const GRASS = ["#d2cf86", "#b3b562", "#93a24a", "#76883a", "#5c6e2e", "#465624", "#33401a"] as const;
/** Cloud ramp [shadow, body, lit, rim]. */
export const CLOUD = ["#a9bde2", "#d6e2f3", "#eef3fb", "#ffffff"] as const;
/** Distant haze puffs on the horizon [shadow, body, lit]. */
export const HAZE = ["#9fb8e0", "#b9cdea", "#d3e0f3"] as const;

export const C = {
  horizon: "#86aee0",
  chalk: "#f6f4ec",
  chalkShade: "#d6d9dc",
  chalkDeep: "#aeb6c0",
  shingle: "#7d7466",
  pebble: "#a39784",
  foam: "#ffffff",
  glint: "#ffffff",
  bush: "#2e3a1c",
  bushMid: "#3e4d22",
  bushLit: "#5c6e2e",
  gorse: "#e8c84a",
  flower: "#f3e3a3",
  tuft: "#a9b25a",
  tuftLit: "#d2cf86",
  gull: "#f4f6fb",
  gullShade: "#8a97ad",
} as const;
