/** Scene size (art pixels), horizon and palette. */
export const W = 256;
export const H = 160;
/** Water starts here; everything above is mirrored into it. */
export const HORIZON = 106;
export const MOON = { x: 52, y: 30, r: 9 };
export const BOAT = { x: 92, waterline: 124 };
export const PIER = { x0: 160, deck: 128 };
export const LAMPS = [178, 214, 250].map((x) => ({ x, top: PIER.deck - 20 }));

export const C = {
  skyTop: "#1c1840",
  skyMid: "#352f7a",
  skyLow: "#5f63c2",
  moon: "#f6edcf",
  moonShade: "#cfc6b0",
  cloudFar: "#2b2862",
  cloudFarLight: "#3b3784",
  cloudMid: "#43469a",
  cloudMidLight: "#585dba",
  cloudNear: "#6578d4",
  cloudNearLight: "#86a0ef",
  skyline: "#2a2c6c",
  skylineLight: "#363a86",
  water: "#272a72",
  wood: "#251c3a",
  woodLight: "#3b2f58",
  lamp: "#ffd88a",
} as const;

/** Lit-window colours: mostly warm, a few neon. */
export const WINDOW_COLORS = ["#ffd88a", "#ffd88a", "#ffc46b", "#ff9fd6", "#8ff0ff"] as const;
