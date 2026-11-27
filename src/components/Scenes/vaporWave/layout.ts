/** Scene size (art pixels): 16:9, a little larger than the other scenes so the foam has room. */
export const W = 320;
export const H = 180;
export const HORIZON = 131;
export const SUN = { x: 216, y: 110, r: 28 };
export const FUJI = { x: 214, base: HORIZON + 1, w: 58, h: 22 };

/** Sky ramp, top to horizon. */
export const SKY = ["#d54bb2", "#e05abd", "#ea6ac7", "#f27dd1", "#f891da", "#fca6e2"] as const;
/** Sun bands, top to bottom: pink white into warm yellow. */
export const SUN_RAMP = ["#fff2fb", "#ffdcf0", "#ffc3d2", "#ffbf96", "#ffd98a"] as const;

/** Cloud ramp [shadow, body, lit, rim]: light tops, shaded flat bottoms. */
export const CLOUD = ["#ee80d0", "#f8a2de", "#ffc6ec", "#ffe6f7"] as const;

export const C = {
  halo: "#ffc0ea",
  snow: "#f7f1ff",
  snowShade: "#c4b8ee",
  rock: "#3f7fae",
  rockDark: "#28507e",
  navy: "#152f5c",
  deep: "#1f5486",
  teal: "#2b8fb0",
  aqua: "#6fe0ee",
  foam: "#fbf4ff",
  foamShade: "#cdbcf0",
  /** outline where foam meets the sky */
  line: "#3a4c9c",
} as const;
