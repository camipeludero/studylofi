import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import type { TileId, TileSize } from "./homeLayout";

type Props = {
  id: TileId;
  label: string;
  index: number;
  size: TileSize;
  /** null when the tile has only one size */
  onResize: (() => void) | null;
  editing: boolean;
  dragging: boolean;
  onDragStart: (id: TileId) => void;
  onDragOver: (target: TileId) => void;
  onDragEnd: () => void;
  onMove: (id: TileId, to: number) => void;
  onRemove: (id: TileId) => void;
  children: ReactNode;
};

/** A tile in the home grid. While editing: drag (touch or mouse) or arrow keys to move, ⤡ to resize, ✕ to hide. */
export default function EditableTile(props: Props) {
  const { id, label, index, size, editing, dragging, children } = props;

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    props.onDragStart(id);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-tile]")?.dataset.tile;
    if (target && target !== id) props.onDragOver(target as TileId);
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    props.onMove(id, index + step);
  };

  return (
    <div data-tile={id} className={`relative ${size === "small" ? "" : "col-span-2"} ${editing ? "tile-wiggle" : ""} ${dragging ? "z-30 scale-[1.03] opacity-80" : ""}`}>
      {children}
      {editing && (
        <>
          <button
            type="button"
            aria-label={`Move ${label} (drag, or arrow keys)`}
            className="absolute inset-0 z-20 cursor-grab touch-none rounded-[12px] border-2 border-dashed border-primary bg-surface/10"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={props.onDragEnd}
            onPointerCancel={props.onDragEnd}
            onKeyDown={key}
          />
          <button
            type="button"
            aria-label={`Hide ${label}`}
            onClick={() => props.onRemove(id)}
            className="bevel-btn absolute -top-2 -left-2 z-30 flex size-7 items-center justify-center rounded-full border-2 border-border bg-surface text-xs text-ink"
          >
            ✕
          </button>
          {props.onResize && (
            <button
              type="button"
              aria-label={`Resize ${label} (now ${size})`}
              onClick={props.onResize}
              className="bevel-btn absolute -right-2 -bottom-2 z-30 flex size-7 items-center justify-center rounded-full border-2 border-border bg-surface text-xs text-ink"
            >
              ⤡
            </button>
          )}
        </>
      )}
    </div>
  );
}
