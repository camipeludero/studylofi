/** Scene size, key positions and a fixed palette (no blending: every pixel is one of these). */
export const W = 256;
export const H = 160;
export const HORIZON = 110;
export const SUN = { x: 172, y: HORIZON - 3, r: 12 };
export const LEDGE = 144;

/** Sky, top to horizon. */
export const SKY = ["#4a3c76", "#5f4b8c", "#7a5a9f", "#9b68aa", "#bf79b0", "#dd8db0", "#f2a2aa", "#fcb9a4", "#ffcfa6", "#ffe0b4"] as const;
/** Sea, horizon to shore. */
export const SEA = ["#f6c0ae", "#eba3ae", "#d78bad", "#bd78a8", "#9f67a0", "#825895", "#694a86"] as const;

/** Cloud ramps: [shadow, body, lit, rim]. Higher clouds are cooler; low ones catch the sun. */
export const CLOUD_HIGH = ["#55457f", "#6c5592", "#a2709f", "#e79aa6"] as const;
export const CLOUD_MID = ["#8c5f9d", "#b072a6", "#e292a8", "#ffc4a8"] as const;
export const CLOUD_LOW = ["#d98aa9", "#f0a0a8", "#ffc3a6", "#ffe6c2"] as const;

export const C = {
  sun: "#fffaf0",
  halo: "#ffeccc",
  glint: "#fff1d8",
  glintDim: "#ffd2b4",
  waveDark: "#7a5291",
  waveLight: "#f7b9b2",
  star: "#fff2f6",
  starDim: "#cfa9d4",
  far: "#8a5c98",
  farDark: "#6e4b86",
  ink: "#33243f",
  ledgeTop: "#9a7aa8",
  ledgeLight: "#7a5f8e",
  ledge: "#5e4876",
  ledgeDark: "#46355c",
  leaf: "#5f8f62",
  leafLight: "#8fbf7c",
  leafDark: "#3f6650",
  mug: "#fbeef2",
  mugShade: "#e0c3d6",
  tea: "#8d5568",
  heart: "#ff6f9d",
  glass: "#e9a3c6",
  glassLight: "#fff0f6",
  glassEdge: "#b56a96",
  water: "#e46e9c",
  waterDark: "#c2558a",
  book1: "#8b62a3",
  book1Dark: "#6b4a85",
  book2: "#f3dcc8",
  book2Dark: "#d4b8a8",
  book3: "#de6f93",
  book3Dark: "#b4567a",
  pages: "#fff6ec",
  steam: "#fff8fb",
  bulb: "#ffe9a8",
  bulbHot: "#fffbe8",
  bulbHalo: "#ffd59c",
  wire: "#2f2140",
} as const;
