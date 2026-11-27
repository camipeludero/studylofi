/** Scene size, horizon, utility-pole geometry and palette. */
export const W = 256;
export const H = 160;
export const HORIZON = 118;
export const SUN = { x: 70, r: 14 };
export const RAIL_Y = 140;

export type Pole = { x: number; base: number; top: number; arm: number };

/** Poles recede from the near right toward the horizon on the left. */
export const POLES: Pole[] = [
  { x: 40, h: 16 },
  { x: 66, h: 24 },
  { x: 100, h: 36 },
  { x: 148, h: 56 },
  { x: 218, h: 92 },
].map(({ x, h }) => {
  const base = HORIZON + Math.round((h / 92) * 34);
  return { x, base, top: base - h, arm: Math.max(3, Math.round(h * 0.16)) };
});

/** Attachment point of wire k (-1, 0, 1) on pole i; past the last pole, wires run off-screen. */
export function anchor(i: number, k: number) {
  const p = POLES[i];
  if (!p) {
    const last = POLES[POLES.length - 1]!;
    return { x: W + 70, y: last.top - 30 + k * 6 };
  }
  return { x: p.x + k * p.arm, y: p.top + 2 + (k === 0 ? 3 : 0) };
}

/** Point on the sagging wire k between pole i and the next one; t = 0..1. */
export function wirePoint(i: number, k: number, t: number) {
  const a = anchor(i, k);
  const b = anchor(i + 1, k);
  const sag = Math.hypot(b.x - a.x, b.y - a.y) * 0.07;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * sag };
}

export const C = {
  skyTop: "#9fb2bf",
  skyMid: "#e9b8a6",
  skyLow: "#f7dcc0",
  sun: "#fff1d6",
  cloudFar: "#c3aab0",
  cloudFarLight: "#d9c3c3",
  cloud: "#e2a698",
  cloudLight: "#f4cbb6",
  cloudShade: "#c4867f",
  town: "#b88c82",
  townDark: "#a07a74",
  field: "#b48a7d",
  fieldDark: "#8d6a65",
  rail: "#6e4f4a",
  ink: "#5a4142",
  window: "#ffd69a",
} as const;
