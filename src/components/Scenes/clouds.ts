import { bayer, between, layer, paintPixels, rng, type Ctx } from "./pixel";

/** One drifting band of clouds; `colors` = [shadow, body, lit, rim], lit from below. */
export type CloudStrip = {
  seed: number;
  formations: number;
  y: [number, number];
  rx: [number, number];
  ry: [number, number];
  streaks: number;
  colors: readonly string[];
  speed: number;
};

/** Flat-bottomed cloud mask: clusters of wide half-ellipses plus one-pixel streaks. Wraps in x. */
function cloudMask(s: CloudStrip, w: number, h: number) {
  const r = rng(s.seed);
  const mask = new Uint8Array(w * h);
  const set = (x: number, y: number) => {
    if (y >= 0 && y < h) mask[y * w + (((x % w) + w) % w)] = 1;
  };
  for (let f = 0; f < s.formations; f++) {
    const [fx, fy] = [between(r, 0, w), Math.round(between(r, ...s.y))];
    const n = Math.round(between(r, 3, 6));
    for (let i = 0; i < n; i++) {
      const rx = between(r, ...s.rx);
      const ry = between(r, ...s.ry);
      const cx = fx + between(r, -24, 24);
      const cy = fy - Math.round(between(r, 0, ry));
      for (let dy = -Math.ceil(ry); dy <= 0; dy++)
        for (let dx = -Math.ceil(rx); dx <= rx; dx++) if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) set(Math.round(cx + dx), cy + dy);
    }
  }
  for (let i = 0; i < s.streaks; i++) {
    const [x, y, len] = [Math.round(between(r, 0, w)), Math.round(between(r, s.y[0], s.y[1] + 4)), Math.round(between(r, 8, 36))];
    for (let k = 0; k < len; k++) set(x + k, y);
  }
  return mask;
}

/** Shade the mask from its own shape: rim on the bottom edge and row ends, lit band, shadowed top. */
function paintStrip(ctx: Ctx, s: CloudStrip, w: number, h: number) {
  const mask = cloudMask(s, w, h);
  const at = (x: number, y: number) => y >= 0 && y < h && mask[y * w + (((x % w) + w) % w)] === 1;
  const [shadow, body, lit, rim] = s.colors;
  paintPixels(ctx, 0, 0, w, h, (x, y) => {
    if (!at(x, y)) return null;
    let below = 0;
    while (below < 4 && at(x, y + below + 1)) below++;
    let above = 0;
    while (above < 3 && at(x, y - above - 1)) above++;
    const end = !at(x - 1, y) || !at(x + 1, y);
    if (below === 0 || (end && below < 2)) return rim!;
    if (below <= 2) return lit!;
    if (below === 3) return bayer(x, y) < 0.5 ? lit! : body!;
    if (above === 0) return shadow!;
    return body!;
  });
}

/** Pre-paints each strip once; the drawer scrolls them at whole-pixel offsets, wrapping seamlessly. */
export function createCloudStrips(strips: readonly CloudStrip[], w: number, h: number) {
  const layers = strips.map((s) => {
    const { canvas, ctx } = layer(w, h);
    paintStrip(ctx, s, w, h);
    return { canvas, speed: s.speed };
  });
  return (ctx: Ctx, t: number) => {
    for (const l of layers) {
      const off = Math.floor(t * l.speed) % w;
      ctx.drawImage(l.canvas, -off, 0);
      ctx.drawImage(l.canvas, w - off, 0);
    }
  };
}

/** One drifting puffy cloud: position, width, drift speed (px/s) and shape seed. */
export type PuffCloud = { x: number; y: number; w: number; speed: number; seed: number };

/**
 * Puffy cloud sprite: a tall middle dome with smaller domes either side on a flat base with
 * rounded ends. `colors` = [shadow, body, lit, rim]: rim on top, lit band, body, dithered
 * shadow along the base.
 */
export function puffCloud(w: number, seed: number, colors: readonly string[]) {
  const r = rng(seed);
  const h = Math.round(w * 0.45);
  const { canvas, ctx } = layer(w, h);
  const bumps = [
    [0.14, 0.13],
    [0.32, 0.21],
    [0.52, 0.27],
    [0.72, 0.19],
    [0.87, 0.12],
  ].map(([x, rad]) => ({ x: x! * w, rad: rad! * w * between(r, 0.9, 1.1) }));
  // each bump: round on top, a wider squashed ellipse below so the base is flat
  const inside = (x: number, y: number) =>
    y < h &&
    y >= 0 &&
    bumps.some((b) => {
      const cy = h - 2 - b.rad * 0.35;
      const dy = y + 0.5 - cy;
      return Math.hypot(x + 0.5 - b.x, dy < 0 ? dy : (dy / (h - cy)) * b.rad * 0.62) < b.rad;
    });
  const [shadow, body, lit, rim] = colors;
  paintPixels(ctx, 0, 0, w, h, (x, y) => {
    if (!inside(x, y)) return null;
    let above = 0;
    while (above < 4 && inside(x, y - above - 1)) above++;
    if (above === 0) return rim!;
    if (above <= 2) return lit!;
    if (y >= h - 2) return y === h - 1 || bayer(x, y) < 0.5 ? shadow! : body!;
    return above === 3 && bayer(x, y) < 0.5 ? lit! : body!;
  });
  return canvas;
}

/** Pre-renders each cloud; the drawer drifts them right in whole pixels, wrapping around. */
export function createPuffClouds(clouds: readonly PuffCloud[], colors: readonly string[], width: number) {
  const sprites = clouds.map((c) => ({ c, canvas: puffCloud(c.w, c.seed, colors) }));
  return (ctx: Ctx, t: number) => {
    for (const { c, canvas } of sprites) ctx.drawImage(canvas, Math.floor(((c.x + t * c.speed) % (width + c.w)) - c.w), c.y);
  };
}
