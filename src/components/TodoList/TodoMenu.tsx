import { useEffect, useRef, useState } from "react";
import moreIcon from "@/assets/icons/more.svg";
import MaskIcon from "../Basic/MaskIcon";

export type MenuEntry = {
  label: string;
  onSelect: () => void;
  /** asks for a second click, showing this label */
  confirm?: string;
};

const ITEM = "menu-item w-full px-3 py-1.5 text-left text-xs whitespace-nowrap hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none";

/** ⋯ options menu; destructive entries need a confirm click. */
export default function TodoMenu({ entries }: { entries: MenuEntry[] }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    setConfirming(null);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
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
          {entries.map((e) => (
            <button
              key={e.label}
              type="button"
              role="menuitem"
              className={ITEM}
              onClick={() => {
                if (e.confirm && confirming !== e.label) return setConfirming(e.label);
                e.onSelect();
                close();
              }}
            >
              {confirming === e.label ? e.confirm : e.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
