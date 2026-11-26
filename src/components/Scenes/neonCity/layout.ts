/** Scene size (art pixels) and palette. */
export const W = 256;
export const H = 160;

export const C = {
  skyTop: "#160a3a",
  skyMid: "#3b1a86",
  skyLow: "#8a2a9e",
  cloud: "#3a1d7e",
  cloudLight: "#5530a8",
  far: "#3a1f78",
  farLit: "#7b6ad9",
  mid: "#251450",
  midEdge: "#3b2585",
  near: "#140a2c",
  nearEdge: "#22134a",
  black: "#0a0518",
  cyan: "#6fe0ee",
  pink: "#ff6ec7",
  rose: "#f7a8d8",
  gold: "#ffd88a",
  red: "#ff4d6d",
} as const;

export const NEON = [C.cyan, C.pink, C.rose, C.gold] as const;
