/** Scene size (art pixels) and shared geometry. */
export const W = 256;
export const H = 160;

export type Arch = { cx: number; r: number; top: number; bottom: number };

/** Two arched windows side by side; glass ends at the sill. */
export const WINDOWS: Arch[] = [
  { cx: 98, r: 22, top: 14, bottom: 100 },
  { cx: 158, r: 22, top: 14, bottom: 100 },
];
export const SILL = { x0: 66, x1: 190, y: 100, h: 6 };
export const FRAME = 3;
export const LANTERN = { x: 124, y: 88, w: 8, h: 12 };
/** Glass area bounding box (rain only needs to cover this). */
export const GLASS_BOX = { x0: 74, x1: 182, y0: 12, y1: 100 };

/** Is pixel (x, y) inside the arch, grown by `pad` pixels? */
export function inArch(x: number, y: number, a: Arch, pad = 0) {
  const r = a.r + pad;
  const cy = a.top + a.r;
  if (y > a.bottom + pad || y < a.top - pad) return false;
  const dx = x + 0.5 - a.cx;
  if (y >= cy) return Math.abs(dx) < r;
  const dy = y + 0.5 - cy;
  return dx * dx + dy * dy < r * r;
}

export const inGlass = (x: number, y: number) => WINDOWS.some((a) => inArch(x, y, a) && y < a.bottom);

export const C = {
  skyTop: "#c6e6de",
  skyBottom: "#94c3b9",
  hillFar: "#a9d2c8",
  treeFar: "#86b5aa",
  treeNear: "#6f9f94",
  rain: "#f2fffb",
  wall: "#2b4438",
  wallLight: "#36543f",
  wallDark: "#223a2e",
  frame: "#4c3b30",
  frameLight: "#735a47",
  frameDark: "#2f241d",
  sillTop: "#a3bd98",
  sillFace: "#708f6e",
  sillShadow: "#1d3128",
  leaf: "#4f8150",
  leafLight: "#8fc274",
  leafDark: "#36603f",
  stem: "#3d6343",
  fern: "#2d5446",
  fernLight: "#3d6a55",
  grass: "#2c4f41",
  lavender: "#8c78bf",
  lavenderDark: "#5f5294",
  glow: "#ffd47a",
} as const;
