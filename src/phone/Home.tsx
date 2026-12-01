import { useState } from "react";
import gamepadIcon from "@/assets/icons/streamline/games.svg";
import { WIDGETS } from "@/desktop/widgets";
import type { WidgetId } from "@/desktop/windowsReducer";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import AppIcon from "./AppIcon";
import EditableTile from "./EditableTile";
import {
  addTile,
  cleanLayout,
  cycleSize,
  DEFAULT_LAYOUT,
  hiddenTiles,
  HOME_KEY,
  moveTile,
  removeTile,
  sizeOf,
  TILE_SIZES,
  type HomeLayout,
  type TileId,
} from "./homeLayout";
import { TILE_DEFS } from "./HomeTiles";
import type { Route } from "./usePhoneRoute";

/** Apps with an icon on home (the rest open from their tile, or from the games folder). */
const ICON_APPS: WidgetId[] = ["todo", "calendar", "sketch", "images", "video", "pet", "settings", "account", "about"];
const SMALL_BTN = "bevel-btn rounded-[3px] border-2 border-border bg-surface px-3 py-1 text-xs text-ink";

/** Phone home: live widget tiles (yours to arrange), then app icons. */
export default function Home({ onOpen }: { onOpen: (route: Exclude<Route, null>) => void }) {
  const [raw, setRaw] = useLocalStorage<unknown>(HOME_KEY, DEFAULT_LAYOUT);
  const layout = cleanLayout(raw);
  const update = (fn: (l: HomeLayout) => HomeLayout) => setRaw((r: unknown) => fn(cleanLayout(r)));
  const [editing, setEditing] = useState(false);
  const [dragging, setDragging] = useState<TileId | null>(null);
  const icons = WIDGETS.filter((w) => ICON_APPS.includes(w.id));
  const hidden = hiddenTiles(layout);

  return (
    <main className="flex min-h-full flex-col gap-2.5 px-3.5 pt-4 pb-6">
      <h1 className="sr-only">studylofi</h1>
      <div className="grid grid-flow-row-dense grid-cols-2 gap-2.5" aria-label="Widgets" role="group">
        {layout.tiles.map((id, i) => (
          <EditableTile
            key={id}
            id={id}
            label={TILE_DEFS[id].label}
            index={i}
            size={sizeOf(layout, id)}
            onResize={TILE_SIZES[id].length > 1 ? () => update((l) => cycleSize(l, id)) : null}
            editing={editing}
            dragging={dragging === id}
            onDragStart={setDragging}
            onDragOver={(target) => update((l) => moveTile(l, dragging ?? id, l.tiles.indexOf(target)))}
            onDragEnd={() => setDragging(null)}
            onMove={(tile, to) => update((l) => moveTile(l, tile, to))}
            onRemove={(tile) => update((l) => removeTile(l, tile))}
          >
            {TILE_DEFS[id].render(onOpen, sizeOf(layout, id))}
          </EditableTile>
        ))}
      </div>
      {editing && hidden.length > 0 && (
        <section aria-label="Hidden widgets" className="flex flex-wrap gap-1.5 rounded-[12px] border-2 border-dashed border-border bg-surface/70 p-2">
          {hidden.map((id) => (
            <button key={id} type="button" className={SMALL_BTN} onClick={() => update((l) => addTile(l, id))}>
              + {TILE_DEFS[id].label}
            </button>
          ))}
        </section>
      )}
      <div className="flex justify-end">
        <button type="button" className={SMALL_BTN} aria-pressed={editing} onClick={() => setEditing((e) => !e)}>
          {editing ? "done" : "edit widgets"}
        </button>
      </div>
      <nav aria-label="Apps" className="mt-1 grid grid-cols-4 gap-x-2 gap-y-3">
        {icons.map((w) => (
          <AppIcon key={w.id} label={w.label} icon={w.icon} onOpen={() => onOpen(w.id)} />
        ))}
        <AppIcon label="Games" icon={gamepadIcon} onOpen={() => onOpen("games-folder")} />
      </nav>
    </main>
  );
}
