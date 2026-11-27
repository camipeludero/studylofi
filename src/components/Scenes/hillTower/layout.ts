/** Scene size (art pixels), 16:9. */
export const W = 320;
export const H = 180;

/** Distant peaks [x, top y, slope]: a big snowy one right of centre and a few lesser ones. */
export const PEAKS = [
  [-10, 66, 0.55],
  [34, 58, 0.6],
  [78, 70, 0.7],
  [128, 64, 0.55],
  [196, 36, 0.62],
  [246, 60, 0.6],
  [300, 54, 0.58],
] as const;

/** The peak whose slope is highest at x (the one in front there). */
export const peakAt = (x: number) => {
  let best: { p: (typeof PEAKS)[number]; y: number } = { p: PEAKS[0], y: Infinity };
  for (const p of PEAKS) {
    const y = p[1] + Math.abs(x - p[0]) * p[2] + 1.5 * Math.sin(x * 0.7 + p[0]);
    if (y < best.y) best = { p, y };
  }
  return best;
};
/** Range skyline. */
export const range = (x: number) => peakAt(x).y;

/** Rolling valley bands, far to near: [skyline(x)] each overlapping the one behind. */
export const BANDS = [
  (x: number) => 96 + 4 * Math.sin(x * 0.03 + 1) + 2 * Math.sin(x * 0.09),
  (x: number) => 104 + 5 * Math.sin(x * 0.025 + 3) + 2 * Math.sin(x * 0.07 + 1),
  (x: number) => 113 + 6 * Math.sin(x * 0.02 + 5) + 2 * Math.sin(x * 0.06 + 2),
] as const;

/** River in the valley: centre x and half-width at row y (y from RIVER_TOP down). */
export const RIVER_TOP = 101;
export const river = (y: number) => {
  const k = y - RIVER_TOP;
  return { cx: 168 - k * 3.4 + 7 * Math.sin(k * 0.22), half: 0.8 + k * 0.42 };
};

/** Foreground meadow: a knoll on the left for the tower, rising to the tree on the right. */
export const meadow = (x: number) => 150 - 38 * Math.exp(-(((x - 84) / 46) ** 2)) - 14 * Math.exp(-(((x - 300) / 50) ** 2)) + 2 * Math.sin(x * 0.08);

/** Dirt path from the bottom edge up to the tower door: centre and half-width at s = 0 (near) .. 1 (door). */
export const path = (s: number) => ({
  x: 196 - 108 * s + 18 * Math.sin(s * Math.PI),
  y: 182 - 66 * s,
  half: 2 + 24 * (1 - s) ** 1.5,
});

/** Tower: centre x, base y, body half-width and height. */
export const TOWER = { x: 88, base: 116, half: 8, h: 40 };
/** Tree on the right: trunk base and canopy centre. */
export const TREE = { x: 278, base: 176, cx: 274, cy: 48 };

export const SKY = ["#3c6ec2", "#4c82cc", "#5f98d6", "#7aaede", "#9bc4e4", "#bdd8e6", "#dfe8dc", "#f1ecc8"] as const;
/** [shadow, body, lit, rim]: cool shadow, warm sunlit tops. */
export const CLOUD = ["#a9b4da", "#dce3f0", "#f8f2d8", "#fffbea"] as const;
/** Far range [shade, body, lit, snow]. */
export const RANGE = ["#7c94c8", "#93acd6", "#b2c6e2", "#eef0ec"] as const;
/** Valley bands far to near, each [lit, body, shade]: hazy blue-green to warm green. */
export const VALE = [
  ["#c4dcb4", "#a2c4b0", "#86aaa8"],
  ["#cfe08e", "#9cc47a", "#74a47a"],
  ["#dce67a", "#a8cc5a", "#6e9e52"],
] as const;
/** Foreground grass ramp, sunlit to violet shade. */
export const GRASS = ["#e6ea86", "#bcd65e", "#8fbc4c", "#679c46", "#4a7c44", "#3b5e46", "#38445a"] as const;

export const C = {
  water: "#8ab8e2",
  waterLit: "#e6eed8",
  waterDeep: "#5f88c8",
  bank: "#5b8a5a",
  dirt: "#e2c08c",
  dirtMid: "#c49a70",
  dirtShade: "#946e62",
  dirtDeep: "#6c5266",
  stone: "#ecdcbc",
  stoneMid: "#c6b09c",
  stoneShade: "#8c7c90",
  stoneDeep: "#5a4c70",
  roof: "#e0644e",
  roofMid: "#b04046",
  roofShade: "#742c48",
  window: "#33294a",
  windowLit: "#f6d47a",
  ivy: "#5e9a48",
  ivyLit: "#9cc85a",
  flag: "#f2d264",
  pole: "#4a3c58",
  rock: "#a8a8c4",
  rockMid: "#7c7ca6",
  rockShade: "#55547c",
  rockDeep: "#3c3a5c",
  leafHi: "#e2e676",
  leafLit: "#a6cc4c",
  leaf: "#6a9e42",
  leafShade: "#44743e",
  leafDeep: "#2e4c42",
  trunk: "#8a6264",
  trunkMid: "#5e4256",
  trunkDeep: "#3a2c48",
  flower: "#fff2c0",
  flowerPink: "#f2a0b8",
  bird: "#3a3456",
  wing: "#fff4d2",
} as const;
