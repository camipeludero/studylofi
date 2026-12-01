/** Which home tiles show, in order. Synced, so every phone shows the same home. */
export const TILES = ["weather", "quote", "clock", "radio", "focus", "habits", "calendar", "images", "pet", "timeLeft"] as const;
export type TileId = (typeof TILES)[number];

/** small = half width, wide = full width, big = full width and taller. */
export type TileSize = "small" | "wide" | "big";
/** Sizes each tile supports; the first is its default. */
export const TILE_SIZES: Record<TileId, TileSize[]> = {
  weather: ["small", "wide"],
  quote: ["small", "wide", "big"],
  clock: ["wide", "small"],
  radio: ["wide", "small"],
  focus: ["small", "wide"],
  habits: ["small", "wide", "big"],
  calendar: ["small", "wide", "big"],
  images: ["small", "wide", "big"],
  pet: ["small", "wide"],
  timeLeft: ["wide", "small"],
};

export const HOME_KEY = "studylofi.phone.home";
export type HomeLayout = { tiles: TileId[]; sizes: Partial<Record<TileId, TileSize>> };
export const DEFAULT_LAYOUT: HomeLayout = { tiles: [...TILES], sizes: {} };

const isTile = (v: unknown): v is TileId => TILES.includes(v as TileId);

/** Tolerates missing or broken storage; drops unknown and repeated tiles, and sizes a tile can't take. */
export function cleanLayout(v: unknown): HomeLayout {
  const raw = v as Partial<HomeLayout> | null;
  const tiles = Array.isArray(raw?.tiles) ? [...new Set(raw.tiles.filter(isTile))] : DEFAULT_LAYOUT.tiles;
  const sizes: HomeLayout["sizes"] = {};
  for (const [id, size] of Object.entries(raw?.sizes ?? {})) {
    if (isTile(id) && TILE_SIZES[id].includes(size)) sizes[id] = size;
  }
  return { tiles, sizes };
}

export const sizeOf = (layout: HomeLayout, id: TileId): TileSize => layout.sizes[id] ?? TILE_SIZES[id][0]!;

/** The next size this tile supports (wraps around). */
export function cycleSize(layout: HomeLayout, id: TileId): HomeLayout {
  const options = TILE_SIZES[id];
  const next = options[(options.indexOf(sizeOf(layout, id)) + 1) % options.length]!;
  return { ...layout, sizes: { ...layout.sizes, [id]: next } };
}

export const hiddenTiles = (layout: HomeLayout) => TILES.filter((t) => !layout.tiles.includes(t));

export function moveTile(layout: HomeLayout, id: TileId, to: number): HomeLayout {
  const from = layout.tiles.indexOf(id);
  const target = Math.max(0, Math.min(layout.tiles.length - 1, to));
  if (from < 0 || from === target) return layout;
  const tiles = layout.tiles.filter((t) => t !== id);
  tiles.splice(target, 0, id);
  return { ...layout, tiles };
}

export const removeTile = (layout: HomeLayout, id: TileId): HomeLayout => ({ ...layout, tiles: layout.tiles.filter((t) => t !== id) });

export const addTile = (layout: HomeLayout, id: TileId): HomeLayout =>
  layout.tiles.includes(id) ? layout : { ...layout, tiles: [...layout.tiles, id] };
