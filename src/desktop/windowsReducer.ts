export const WIDGET_IDS = ["music", "video", "pomodoro", "todo", "habits", "sketch", "clock", "calendar", "quotes", "images", "weather", "games", "paint", "snake", "blocks", "sudoku", "double", "pet", "account", "settings", "about"] as const;
export type WidgetId = (typeof WIDGET_IDS)[number];

export type Point = { x: number; y: number };
/** Windows fit their content; height (when set by resizing) caps it. */
export type Size = { width: number; height?: number };
export type ResizeEdge = "e" | "s" | "se";

export type WindowState = {
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  /** null = use the widget's default position */
  position: Point | null;
  /** null = use the widget's default size */
  size: Size | null;
};

export type WindowsState = {
  windows: Record<WidgetId, WindowState>;
  /** Open windows, back to front. */
  order: WidgetId[];
};

export type WindowsAction =
  | { type: "open" | "close" | "minimize" | "focus" | "toggleMaximize" | "taskbar"; id: WidgetId }
  | { type: "move"; id: WidgetId; position: Point }
  | { type: "resize"; id: WidgetId; size: Size };

const closed: WindowState = { open: false, minimized: false, maximized: false, position: null, size: null };

/** `openIds` order is the initial stacking order (last = on top). */
export function createInitialState(openIds: readonly WidgetId[]): WindowsState {
  const windows = Object.fromEntries(
    WIDGET_IDS.map((id) => [id, { ...closed, open: openIds.includes(id) }]),
  ) as Record<WidgetId, WindowState>;
  return { windows, order: [...new Set(openIds)] };
}

/** Topmost open, non-minimized window. */
export function getActiveId(state: WindowsState): WidgetId | null {
  for (let i = state.order.length - 1; i >= 0; i--) {
    const id = state.order[i]!;
    if (!state.windows[id].minimized) return id;
  }
  return null;
}

const toFront = (order: WidgetId[], id: WidgetId) => [...order.filter((o) => o !== id), id];

const update = (state: WindowsState, id: WidgetId, patch: Partial<WindowState>, order = state.order): WindowsState => ({
  windows: { ...state.windows, [id]: { ...state.windows[id], ...patch } },
  order,
});

export function windowsReducer(state: WindowsState, action: WindowsAction): WindowsState {
  const { id } = action;
  switch (action.type) {
    case "open":
    case "focus":
      return update(state, id, { open: true, minimized: false }, toFront(state.order, id));
    case "close":
      return update(state, id, { open: false, minimized: false, maximized: false }, state.order.filter((o) => o !== id));
    case "minimize":
      return update(state, id, { minimized: true });
    case "toggleMaximize":
      return update(state, id, { maximized: !state.windows[id].maximized, minimized: false }, toFront(state.order, id));
    case "move":
      return update(state, id, { position: action.position });
    case "resize":
      return update(state, id, { size: action.size });
    case "taskbar":
      if (state.windows[id].minimized || getActiveId(state) !== id) return windowsReducer(state, { type: "focus", id });
      return windowsReducer(state, { type: "minimize", id });
  }
}

const isBool = (v: unknown) => typeof v === "boolean";
const isPoint = (v: unknown): v is Point =>
  typeof v === "object" && v !== null && Number.isFinite((v as Point).x) && Number.isFinite((v as Point).y);
const isSize = (v: unknown): v is Size =>
  typeof v === "object" &&
  v !== null &&
  Number.isFinite((v as Size).width) &&
  ((v as Size).height === undefined || Number.isFinite((v as Size).height));

/** Rebuilds a valid state from untrusted persisted data, falling back per field. */
export function restoreState(raw: unknown, fallback: WindowsState): WindowsState {
  if (typeof raw !== "object" || raw === null) return fallback;
  const data = raw as { windows?: Record<string, Partial<WindowState>>; order?: unknown };

  const windows = { ...fallback.windows };
  for (const id of WIDGET_IDS) {
    const w = data.windows?.[id];
    if (!w || !isBool(w.open) || !isBool(w.minimized) || !isBool(w.maximized)) continue;
    windows[id] = {
      open: w.open,
      minimized: w.minimized,
      maximized: w.maximized,
      position: isPoint(w.position) ? w.position : null,
      size: isSize(w.size) ? w.size : null,
    };
  }

  const persistedOrder = Array.isArray(data.order) ? data.order : [];
  const order = [...new Set(persistedOrder)].filter(
    (id): id is WidgetId => WIDGET_IDS.includes(id as WidgetId) && windows[id as WidgetId].open,
  );
  for (const id of WIDGET_IDS) if (windows[id].open && !order.includes(id)) order.push(id);

  return { windows, order };
}

export function clampPosition(p: Point, area: { width: number; height: number }): Point {
  return {
    x: Math.round(Math.min(Math.max(0, p.x), Math.max(0, area.width - 120))),
    y: Math.round(Math.min(Math.max(0, p.y), Math.max(0, area.height - 40))),
  };
}

/** Where a helper window (a widget's settings) opens: right of its window, left when there's no room. */
export function beside(anchor: Point, anchorWidth: number, width: number, area: { width: number }, gap = 12): Point {
  const right = anchor.x + anchorWidth + gap;
  const left = anchor.x - width - gap;
  const x = right + width <= area.width ? right : left >= 0 ? left : Math.max(0, area.width - width);
  return { x: Math.round(x), y: anchor.y };
}

const clamp = (n: number, min: number, max: number) => Math.round(Math.min(Math.max(n, min), Math.max(min, max)));

/** New size after dragging a resize handle by (dx, dy), kept within min/max. */
export function resizeBy(
  start: { width: number; height: number; fixedHeight?: number },
  delta: { dx: number; dy: number },
  edge: ResizeEdge,
  min: { width: number; height: number },
  max: { width: number; height: number },
): Size {
  const width = edge === "s" ? Math.round(start.width) : clamp(start.width + delta.dx, min.width, max.width);
  // dragging only the right edge keeps the height as it was (possibly fit-to-content)
  const height = edge === "e" ? start.fixedHeight : clamp(start.height + delta.dy, min.height, max.height);
  return height === undefined ? { width } : { width, height };
}
