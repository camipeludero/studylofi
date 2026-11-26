import { useEffect, useRef, useState } from "react";
import CustomIcon from "@/components/Basic/CustomIcon";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";
import type { WidgetId } from "./windowsReducer";

const PANEL = "absolute flex min-w-40 flex-col border-3 border-border bg-white py-1 text-sm text-primary";
const ITEM = "flex w-full items-center justify-between gap-4 px-4 py-2 text-left hover:bg-pink-soft focus-visible:bg-pink-soft focus-visible:outline-none";

export default function StartMenu() {
  const { dispatch } = useWindowManager();
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    setToolsOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const launch = (id: WidgetId) => {
    dispatch({ type: "open", id });
    close();
  };

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className={`flex items-center gap-2 border-2 border-border px-3 py-1 text-sm font-bold text-primary ${open ? "bg-pink-soft" : "bg-white"}`}
      >
        <CustomIcon name="grid" />
        Start
      </button>

      {open && (
        <div role="menu" aria-label="Start" className={`bottom-full left-0 mb-2 ${PANEL}`}>
          <div className="relative" onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={toolsOpen}
              className={ITEM}
              onClick={() => setToolsOpen(true)}
            >
              Widgets <span aria-hidden="true">▸</span>
            </button>
            {toolsOpen && (
              <div role="menu" aria-label="Widgets" className={`bottom-0 left-full ${PANEL}`}>
                {WIDGETS.filter((w) => w.isTool).map((w) => (
                  <button key={w.id} type="button" role="menuitem" className={ITEM} onClick={() => launch(w.id)}>
                    {w.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {WIDGETS.filter((w) => !w.isTool).map((w) => (
            <button key={w.id} type="button" role="menuitem" className={ITEM} onClick={() => launch(w.id)}>
              {w.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
