import { useEffect, useRef, useState } from "react";
import moreIcon from "@/assets/icons/more.svg";
import MaskIcon from "../Basic/MaskIcon";

type TodoProgressProps = {
  done: number;
  total: number;
  hidden: boolean;
  onToggleHidden: () => void;
  onDeleteAll: () => void;
};

const ITEM = "menu-item w-full px-3 py-1.5 text-left text-xs whitespace-nowrap hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none";

/** "n / total" bar plus an options menu (hide progress, delete all with a confirm step). */
export default function TodoProgress({ done, total, hidden, onToggleHidden, onDeleteAll }: TodoProgressProps) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setConfirming(false);
  };

  return (
    <div className="flex items-center gap-2 px-4 pt-1 text-xs text-ink">
      {!hidden && (
        <>
          <div
            role="progressbar"
            aria-label="Tasks done"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            className="sunken h-2.5 flex-1 overflow-hidden border-2 border-primary bg-surface"
          >
            <div className="h-full bg-primary transition-[width]" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>
          <span className="tabular-nums">
            {done}/{total}
          </span>
        </>
      )}
      <div ref={root} className="relative ml-auto">
        <button
          type="button"
          aria-label="Todo options"
          aria-haspopup="menu"
          aria-expanded={open}
          className="bevel-btn flex size-6 items-center justify-center text-primary"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <MaskIcon src={moreIcon} className="size-4" />
        </button>
        {open && (
          <div role="menu" className="start-panel absolute right-0 bottom-full z-10 mb-1 flex flex-col border-2 border-border bg-surface py-1">
            <button
              type="button"
              role="menuitem"
              className={ITEM}
              onClick={() => {
                onToggleHidden();
                close();
              }}
            >
              {hidden ? "show progress" : "hide progress"}
            </button>
            <button
              type="button"
              role="menuitem"
              className={ITEM}
              onClick={() => {
                if (!confirming) return setConfirming(true);
                onDeleteAll();
                close();
              }}
            >
              {confirming ? "sure? click to delete all" : "delete all tasks"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
