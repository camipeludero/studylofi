import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const DRAG_START = 4; // px before a press becomes a drag
const KEY_STEP = 0.02; // arrow keys move 2% of the floor

type Props = {
  id: string;
  /** left edge in px */
  x: number;
  w: number;
  floorWidth: number;
  label: string;
  title?: string;
  pressed?: boolean;
  front?: boolean;
  /** click (not drag): use the toy */
  onActivate?: () => void;
  /** dropped: new left edge as a fraction of the floor */
  onPlace: (spot: number) => void;
  children: ReactNode;
};

/** Something on the desktop floor: click to use it, drag (or arrow keys) to move it along the taskbar. */
export default function FloorItem({
  id,
  x,
  w,
  floorWidth,
  label,
  title,
  pressed,
  front,
  onActivate,
  onPlace,
  children,
}: Props) {
  const [drag, setDrag] = useState<{ startX: number; from: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const clamp = (left: number) => Math.max(0, Math.min(floorWidth - w, left));

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDrag({ startX: e.clientX, from: x, left: x, moved: false });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < DRAG_START) return;
    setDrag({ ...drag, moved: true, left: clamp(drag.from + dx) });
  };
  const up = () => {
    if (drag?.moved) {
      dragged.current = true;
      onPlace(drag.left / floorWidth);
    }
    setDrag(null);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const step = (e.key === "ArrowLeft" ? -KEY_STEP : KEY_STEP) * floorWidth;
    onPlace(clamp(x + step) / floorWidth);
  };

  return (
    <button
      type="button"
      data-item={id}
      aria-label={label}
      aria-pressed={pressed}
      title={title ?? label}
      className={`pointer-events-auto absolute bottom-0 touch-none ${drag?.moved ? "cursor-grabbing" : onActivate ? "cursor-pointer" : "cursor-grab"} ${front ? "z-10" : ""}`}
      style={{ left: drag?.moved ? drag.left : x, width: w }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => setDrag(null)}
      onKeyDown={key}
      onClick={() => {
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        onActivate?.();
      }}
    >
      {children}
    </button>
  );
}
