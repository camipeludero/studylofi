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
