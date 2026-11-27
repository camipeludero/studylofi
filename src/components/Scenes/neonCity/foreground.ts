import { between, px, rng, type Ctx } from "../pixel";
import { H, INK, PAPER, W, frame, lit } from "./layout";

/** Lit window: paper with an ink cross mullion. Dark window: ink with a paper sill. */
function pane(ctx: Ctx, x: number, y: number, w: number, h: number, on: boolean) {
  if (!on) {
    px(ctx, x - 1, y + h, PAPER, w + 2, 1);
    return;
  }
  px(ctx, x, y, PAPER, w, h);
  px(ctx, x + Math.floor(w / 2), y, INK, 1, h);
  px(ctx, x, y + Math.floor(h / 2), INK, w, 1);
}

const ROOF = 50;

/** Ink building with a paper outline on its exposed edges and a grid of framed windows. */
function block(ctx: Ctx, x: number, top: number, w: number, sides: { left?: boolean; right?: boolean }) {
  px(ctx, x, top, INK, w, H - top);
  px(ctx, x, top, PAPER, w, 1);
  if (sides.left) px(ctx, x, top, PAPER, 1, H - top);
  if (sides.right) px(ctx, x + w - 1, top, PAPER, 1, H - top);
}

/** Dark framing buildings, rooftop clutter and cables. */
export function paintForeground(ctx: Ctx) {
  const r = rng(81);
  // left block: ledge, framed windows, AC unit and antennas
  block(ctx, 0, ROOF + 2, 44, { right: true });
  px(ctx, 0, ROOF, PAPER, 46, 2);
  px(ctx, 0, ROOF + 1, INK, 45, 1);
  for (let y = 60; y < H - 4; y += 10) for (let x = 5; x < 38; x += 8) pane(ctx, x, y, 5, 6, r() < 0.55);
  frame(ctx, 8, ROOF - 7, 11, 7);
  for (let x = 10; x < 17; x += 2) px(ctx, x, ROOF - 5, PAPER, 1, 3);
  for (const x of [4, 40]) {
    px(ctx, x, ROOF - 12, PAPER, 1, 12);
    px(ctx, x - 2, ROOF - 9, PAPER, 5, 1);
  }
  // right tower: balconies with railings, water tank on top
  block(ctx, 216, 58, W - 216, { left: true });
  for (let y = 66; y < H; y += 16) {
    px(ctx, 205, y, PAPER, 12, 2);
    px(ctx, 205, y + 1, INK, 11, 1);
    px(ctx, 205, y - 6, PAPER, 12, 1);
    for (let x = 205; x < 217; x += 3) px(ctx, x, y - 6, PAPER, 1, 6);
    for (let x = 222; x < W - 4; x += 8) pane(ctx, x, y - 11, 5, 6, r() < 0.55);
  }
  frame(ctx, 228, 44, 16, 12);
  for (const y of [47, 51]) px(ctx, 229, y, PAPER, 14, 1);
  px(ctx, 226, 42, PAPER, 20, 2);
  for (const x of [230, 241]) px(ctx, x, 56, PAPER, 1, 2);
  // cables: ink line with a paper highlight so they read over light and dark towers
  for (const [x0, y0, x1, y1, sag] of [
    [44, 108, 206, 114, 9],
  ] as const)
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag);
      px(ctx, x, y, INK);
      if (lit(x, y, 0.5)) px(ctx, x, y - 1, PAPER);
    }
}

// cat on the left roof, seen from behind, watching the city
const CAT = [
  ".P.....P.",
  ".PP...PP.",
  ".PPPPPPP.",
  ".PPPPPPP.",
  ".PPPPPPP.",
  "..PPPPP..",
  ".PPPPPPP.",
  "PPPPPPPPP",
  "PPPPPPPPP",
  "PPPPPPPPP",
  "PPPPPPPPP",
  ".PPPPPPP.",
];
const TAILS = [
  [[9, 11], [10, 11], [11, 10], [12, 9], [12, 8]],
  [[9, 11], [10, 11], [11, 11], [12, 10], [13, 9]],
  [[9, 11], [10, 11], [11, 11], [12, 11], [13, 10]],
] as const;

/** Rooftop cat: solid paper silhouette; the tail swishes through three frames. */
export function drawCat(ctx: Ctx, t: number) {
  const [x0, y0] = [24, ROOF - CAT.length];
  // ear tips twitch now and then
  const twitch = Math.floor(t * 0.7) % 5 === 0 && Math.floor(t * 8) % 2 === 0;
  CAT.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "." || (twitch && y === 0 && x === 7)) return;
      px(ctx, x0 + x, y0 + y, PAPER);
    }),
  );
  const f = [0, 1, 2, 1][Math.floor(t * 3) % 4]!;
  for (const [dx, dy] of TAILS[f]!) px(ctx, x0 + dx, y0 + dy, PAPER);
}

type Car = { lane: number; x: number; speed: number; dir: 1 | -1 };

/** Flying cars: paper body with an ink window, headlight, dotted light trail. */
export function createTraffic(seed = 91) {
  const r = rng(seed);
  const cars: Car[] = [
    { lane: 78, x: between(r, 0, W), speed: 26, dir: 1 },
    { lane: 88, x: between(r, 0, W), speed: 18, dir: -1 },
    { lane: 104, x: between(r, 0, W), speed: 34, dir: 1 },
    { lane: 70, x: between(r, 0, W), speed: 14, dir: -1 },
  ];
  return (ctx: Ctx, dt: number) => {
    for (const c of cars) {
      c.x += c.speed * c.dir * dt;
      if (c.x > W + 40) c.x = -40;
      if (c.x < -40) c.x = W + 40;
      const x = Math.round(c.x);
      for (let i = 4; i < 16; i += i < 8 ? 2 : 3) px(ctx, x - c.dir * i, c.lane + 1, PAPER);
      px(ctx, x - 3, c.lane - 1, INK, 7, 4);
      px(ctx, x - 2, c.lane, PAPER, 5, 2);
      px(ctx, x - 1 + (c.dir > 0 ? 1 : 0), c.lane, INK, 2, 1);
      px(ctx, x + c.dir * 4, c.lane + 1, PAPER);
    }
  };
}
