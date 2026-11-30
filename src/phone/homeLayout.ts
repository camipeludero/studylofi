/** Which home tiles show, in order. Synced, so every phone shows the same home. */
export const TILES = ["weather", "quote", "clock", "radio", "focus", "habits", "images", "pet", "timeLeft"] as const;
export type TileId = (typeof TILES)[number];

export const HOME_KEY = "studylofi.phone.home";
export type HomeLayout = { tiles: TileId[] };
export const DEFAULT_LAYOUT: HomeLayout = { tiles: [...TILES] };

const isTile = (v: unknown): v is TileId => TILES.includes(v as TileId);

/** Tolerates missing or broken storage; drops unknown and repeated tiles. */
export function cleanLayout(v: unknown): HomeLayout {
  const tiles = (v as Partial<HomeLayout> | null)?.tiles;
  if (!Array.isArray(tiles)) return DEFAULT_LAYOUT;
  return { tiles: [...new Set(tiles.filter(isTile))] };
}

export const hiddenTiles = (layout: HomeLayout) => TILES.filter((t) => !layout.tiles.includes(t));

export function moveTile(layout: HomeLayout, id: TileId, to: number): HomeLayout {
  const from = layout.tiles.indexOf(id);
  const target = Math.max(0, Math.min(layout.tiles.length - 1, to));
  if (from < 0 || from === target) return layout;
  const tiles = layout.tiles.filter((t) => t !== id);
  tiles.splice(target, 0, id);
  return { tiles };
}

export const removeTile = (layout: HomeLayout, id: TileId): HomeLayout => ({ tiles: layout.tiles.filter((t) => t !== id) });

export const addTile = (layout: HomeLayout, id: TileId): HomeLayout =>
  layout.tiles.includes(id) ? layout : { tiles: [...layout.tiles, id] };
