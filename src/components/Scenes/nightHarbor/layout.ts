/** Scene size (art pixels), horizon and palette. */
export const W = 256;
export const H = 160;
/** Water starts here; everything above is mirrored into it. */
export const HORIZON = 106;
export const MOON = { x: 52, y: 30, r: 9 };
export const BOAT = { x: 92, waterline: 124 };
export const PIER = { x0: 160, deck: 128 };
export const LAMPS = [178, 214, 250].map((x) => ({ x, top: PIER.deck - 20 }));

/** Sky ramp, zenith to horizon. Banded with dithered seams. */
export const SKY = ["#141233", "#1c1840", "#262158", "#30296e", "#3b3584", "#48459c", "#5656b0", "#6466c2"] as const;

/** Cloud ramps as [shadow, body, lit, rim], lit from above by the moon. */
export const CLOUD_FAR = ["#1f1a48", "#262158", "#30296e", "#3b3584"] as const;
export const CLOUD_MID = ["#34357c", "#3d3f8e", "#4c51a8", "#6168c2"] as const;
export const CLOUD_NEAR = ["#4d5bb6", "#5a6bc8", "#7184de", "#93a8f2"] as const;

export const C = {
  moon: "#f6edcf",
  moonShade: "#cfc6b0",
  star: "#ffffff",
  starDim: "#b9b4ec",
  skyline: "#232560",
  skylineLight: "#30347a",
  water: "#1d1f58",
  horizon: "#8aa0ef",
  glint: "#93a8f2",
  wood: "#251c3a",
  woodLight: "#3b2f58",
  sail: "#d6d1f5",
  sailShade: "#a49fd9",
  sailDark: "#7f79c4",
  lamp: "#ffd88a",
  lampHalo: "#c9a27e",
  mast: "#ff6b8b",
} as const;

/** Lit-window colours: mostly warm, a few neon. */
export const WINDOW_COLORS = ["#ffd88a", "#ffd88a", "#ffc46b", "#ff9fd6", "#8ff0ff"] as const;
