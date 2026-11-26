import { C, GLASS_BOX, H, LANTERN, W, inGlass } from "./layout";
import { between, px, rng, type Ctx } from "./pixel";

const { x0, x1, y0, y1 } = GLASS_BOX;
const r = rng(21);

type Streak = { x: number; y: number; len: number; speed: number; alpha: number };
const newStreak = (y = between(r, y0 - 20, y1)): Streak => {
  const far = r() < 0.5;
  return { x: between(r, x0, x1), y, len: Math.round(between(r, 3, far ? 5 : 8)), speed: far ? between(r, 70, 95) : between(r, 120, 160), alpha: far ? 0.3 : 0.6 };
};
const streaks = Array.from({ length: 90 }, () => newStreak());

/** Rain falling outside, slightly slanted. Drawn under the foreground, so it only shows through glass. */
export function drawRain(ctx: Ctx, dt: number) {
  ctx.fillStyle = C.rain;
  for (const s of streaks) {
    s.y += s.speed * dt;
    s.x -= s.speed * dt * 0.08;
    if (s.y > y1) Object.assign(s, newStreak(y0 - s.len - between(r, 0, 20)));
    ctx.globalAlpha = s.alpha;
    for (let i = 0; i < s.len; i++) ctx.fillRect(Math.round(s.x - i * 0.08), Math.round(s.y - i), 1, 1);
  }
  ctx.globalAlpha = 1;
}

type Drop = { x: number; y: number; wait: number; slide: number };
const newDrop = (): Drop => {
  for (;;) {
    const [x, y] = [Math.round(between(r, x0, x1)), Math.round(between(r, y0 + 10, y1 - 20))];
    if (inGlass(x, y)) return { x, y, wait: between(r, 1, 6), slide: 0 };
  }
};
const drops = Array.from({ length: 10 }, newDrop);

/** Beads on the glass that sit, then slide down in short runs. */
export function drawDrops(ctx: Ctx, dt: number) {
  for (const d of drops) {
    if (d.slide > 0) {
      const step = Math.min(d.slide, 18 * dt);
      d.y += step;
      d.slide -= step;
    } else if ((d.wait -= dt) <= 0) {
      d.slide = between(r, 3, 12);
      d.wait = between(r, 1.5, 5);
    }
    if (d.y >= y1 - 2 || !inGlass(Math.round(d.x), Math.round(d.y))) Object.assign(d, newDrop());
    px(ctx, d.x, d.y, "#f4fffc");
    px(ctx, d.x, d.y + 1, "#79a79d");
  }
}

type Firefly = { ax: number; ay: number; rx: number; ry: number; fx: number; fy: number; p: number; blink: number };
const flies: Firefly[] = Array.from({ length: 16 }, () => ({
  ax: between(r, 10, W - 10),
  ay: between(r, 70, H - 8),
  rx: between(r, 6, 20),
  ry: between(r, 4, 12),
  fx: between(r, 0.05, 0.16),
  fy: between(r, 0.07, 0.2),
  p: r() * 100,
  blink: between(r, 0.25, 0.6),
}));

function glow(ctx: Ctx, x: number, y: number, radius: number, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(255, 214, 122, ${alpha})`);
  g.addColorStop(1, "rgba(255, 214, 122, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** Wandering fireflies that pulse on and off. */
export function drawFireflies(ctx: Ctx, t: number) {
  ctx.globalCompositeOperation = "lighter";
  for (const f of flies) {
    const b = Math.max(0, Math.sin((t + f.p) * f.blink * Math.PI * 2)) ** 2;
    if (b < 0.02) continue;
    const x = Math.round(f.ax + Math.sin((t + f.p) * f.fx * Math.PI * 2) * f.rx);
    const y = Math.round(f.ay + Math.sin((t + f.p) * f.fy * Math.PI * 2 + 1) * f.ry);
    glow(ctx, x + 0.5, y + 0.5, 6, 0.3 * b);
    ctx.globalAlpha = b;
    px(ctx, x, y, "#fff7c2");
    ctx.globalAlpha = 0.45 * b;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, x + dx, y + dy, C.glow);
    ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = "source-over";
}

/** Candle lantern: flickering glass plus warm light on the wall. */
export function drawLantern(ctx: Ctx, t: number) {
  const f = 0.82 + 0.1 * Math.sin(t * 7.1) + 0.08 * Math.sin(t * 13.7 + 2);
  const { x, y, w, h } = LANTERN;
  px(ctx, x + 1, y + 2, `rgb(255, ${190 + 40 * f | 0}, ${110 + 40 * f | 0})`, w - 2, h - 4);
  px(ctx, x + 3, y + 5 - Math.round(f), "#fffbe6", 2, 3);
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, x + w / 2, y + h / 2, 30, 0.22 * f);
  ctx.globalCompositeOperation = "source-over";
}
