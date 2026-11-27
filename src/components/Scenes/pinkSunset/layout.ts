/** Scene size, horizon, sun and palette. */
export const W = 256;
export const H = 160;
export const HORIZON = 112;
export const SUN = { x: 176, y: HORIZON - 3, r: 11 };
export const LEDGE = 146;

export const C = {
  skyTop: "#6f5d9e",
  skyMid: "#c58cbd",
  skyLow: "#f8b8a6",
  skyHorizon: "#ffbe9c",
  sun: "#fffaf0",
  cloud: "#a982b5",
  cloudLit: "#ffc4b2",
  cloudFar: "#e3a2b8",
  seaTop: "#ef9fb6",
  seaBottom: "#7c5e9c",
  glint: "#fff4e4",
  far: "#9a6f9f",
  ledge: "#4c3a5c",
  ledgeLight: "#6d5480",
  ink: "#3a2b48",
  leaf: "#6f9a6a",
  leafLight: "#9cc48a",
  glass: "#f2a4c4",
  bulb: "#fff1c4",
} as const;
