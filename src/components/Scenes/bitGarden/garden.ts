import { between, line, px, rng, type Ctx } from "../pixel";
import { GROUND, H, INK, PAPER, STALKS, W, dither } from "./layout";

/** Dotted side borders, like an old desktop window pattern. */
export function paintBorders(ctx: Ctx) {
  for (const x of [0, W - 6]) dither(ctx, x, 0, 6, H);
}

/** Black soil with white specks, pebbles and roots under each stalk. */
export function paintSoil(ctx: Ctx) {
  const r = rng(201);
  px(ctx, 0, GROUND, INK, W, H - GROUND);
  for (let i = 0; i < 90; i++) px(ctx, between(r, 0, W), between(r, GROUND + 4, H), PAPER);
  for (let i = 0; i < 8; i++) {
    const [x, y] = [between(r, 10, W - 10), between(r, GROUND + 10, H - 6)];
    px(ctx, x, y, PAPER, 3, 2);
    px(ctx, x + 1, y - 1, PAPER);
  }
  for (const s of STALKS)
    for (let k = -3; k <= 3; k++) {
      let [x, y] = [s.x + k, GROUND];
      for (let step = 0; step < 30 - Math.abs(k) * 4; step++) {
        px(ctx, x, y, PAPER);
        y += 1;
        if (step % 5 === 4) x += Math.sign(k) || (r() < 0.5 ? -1 : 1);
      }
    }
}

type Blade = { x: number; h: number; p: number; tall: boolean };

/** Grass and tall reeds swaying along the ground line. */
export function createGrass(seed = 211) {
  const r = rng(seed);
  const blades: Blade[] = [];
  for (let x = 6; x < W - 6; x += between(r, 2, 4)) blades.push({ x: Math.round(x), h: Math.round(between(r, 3, 8)), p: r() * 6, tall: r() < 0.08 });
  return (ctx: Ctx, t: number) => {
    for (const b of blades) {
      const h = b.tall ? b.h * 4 : b.h;
      const sway = Math.round(Math.sin(t * 1.2 + b.x * 0.05 + b.p * 0.2) * (b.tall ? 2 : 1));
      line(ctx, b.x, GROUND, b.x + sway, GROUND - h, INK);
      if (b.tall) {
        px(ctx, b.x + sway - 1, GROUND - h - 3, INK, 3, 4);
        px(ctx, b.x + sway, GROUND - h - 2, PAPER, 1, 2);
      }
    }
  };
}

/** A worm inching back and forth through the soil. */
export function drawWorm(ctx: Ctx, t: number) {
  const span = 60;
  const p = (t * 0.08) % 2;
  const head = 30 + (p < 1 ? p : 2 - p) * span;
  const dir = p < 1 ? 1 : -1;
  for (let i = 0; i < 9; i++) {
    const x = Math.round(head - dir * i * 1.5);
    const y = Math.round(GROUND + 26 + Math.sin(t * 4 - i * 0.8) * 1.5);
    px(ctx, x, y, PAPER, 2, 2);
  }
  px(ctx, Math.round(head + dir), GROUND + 26, INK);
}
