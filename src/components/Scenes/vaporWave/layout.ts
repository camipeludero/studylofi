/** Scene size (art pixels): a bit larger than the other scenes so the foam claws have room. */
export const W = 320;
export const H = 200;
export const HORIZON = 152;
export const SUN = { x: 206, y: 132, r: 34 };
export const FUJI = { x: 206, base: HORIZON + 1, w: 64, h: 24 };

/**
 * The big wave is the crescent between two ellipses: inside OUTER, outside HOLLOW.
 * The overlap near the top right becomes the curling lip.
 */
export const OUTER = { x: 96, y: 128, rx: 104, ry: 112 };
export const HOLLOW = { x: 172, y: 134, rx: 60, ry: 90 };
/** The lip's hook: inside LIP_OUT, outside LIP_IN, curling down over the hollow. */
export const LIP_OUT = { x: 166, y: 60, r: 21 };
export const LIP_IN = { x: 174, y: 70, r: 14 };

/** Sky ramp, top to horizon. */
export const SKY = ["#d54bb2", "#e05abd", "#ea6ac7", "#f27dd1", "#f891da", "#fca6e2"] as const;
/** Sun bands, top to bottom: pink white into warm yellow. */
export const SUN_RAMP = ["#fff2fb", "#ffdcf0", "#ffc3d2", "#ffbf96", "#ffd98a"] as const;

export const C = {
  halo: "#ffc0ea",
  cloud: "#fbb3e6",
  cloudLit: "#ffcdf1",
  snow: "#f7f1ff",
  snowShade: "#cbbff0",
  rock: "#2b7f9a",
  rockDark: "#1b4f74",
  navy: "#14335f",
  deep: "#1d5b8a",
  teal: "#2fa3b4",
  aqua: "#6fe0ee",
  foam: "#fbf4ff",
  foamShade: "#dcc8f4",
  pinkFoam: "#f6cdec",
  pink: "#eab0de",
  lavender: "#c597de",
} as const;
