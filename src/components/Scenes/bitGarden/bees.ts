import { between, px, rng, type Ctx } from "../pixel";
import { INK, PAPER, W } from "./layout";

type Bee = { cx: number; cy: number; rx: number; ry: number; fx: number; fy: number; p: number };

/** Bees on looping paths, leaving a dotted trail. */
export function createBees(seed = 221) {
  const r = rng(seed);
  const bees: Bee[] = Array.from({ length: 3 }, (_, i) => ({
    cx: 50 + i * 75,
    cy: between(r, 64, 92),
    rx: between(r, 24, 40),
    ry: between(r, 8, 16),
    fx: between(r, 0.12, 0.2),
    fy: between(r, 0.25, 0.4),
    p: r() * 10,
  }));
  const at = (b: Bee, t: number) => ({
    x: Math.min(W - 12, Math.max(10, b.cx + Math.sin((t + b.p) * b.fx * Math.PI * 2) * b.rx)),
    y: b.cy + Math.sin((t + b.p) * b.fy * Math.PI * 2) * b.ry,
  });
  return (ctx: Ctx, t: number) => {
    for (const b of bees) {
      for (let k = 1; k <= 5; k++) {
        const q = at(b, t - k * 0.12);
        px(ctx, q.x, q.y, INK);
      }
      const { x, y } = at(b, t);
      const dir = at(b, t + 0.05).x >= x ? 1 : -1;
      const [bx, by] = [Math.round(x) - 3, Math.round(y) - 2];
      px(ctx, bx, by, INK, 7, 5);
      px(ctx, bx + 1, by + 1, PAPER, 5, 3);
      px(ctx, bx + (dir > 0 ? 2 : 3), by + 1, INK, 1, 3);
      px(ctx, bx + (dir > 0 ? 4 : 1), by + 1, INK, 1, 3);
      px(ctx, bx + (dir > 0 ? 7 : -1), by + 2, INK);
      const up = Math.sin(t * 30) > 0;
      px(ctx, bx + 2, by - (up ? 3 : 2), INK, 3, up ? 3 : 2);
      px(ctx, bx + 3, by - (up ? 2 : 1), PAPER, 1, 1);
    }
  };
}
