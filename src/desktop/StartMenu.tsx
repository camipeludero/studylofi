import { useEffect, useRef, useState } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import widgetsIcon from "@/assets/icons/widgets.svg";
import CustomIcon from "@/components/Basic/CustomIcon";
import MaskIcon from "@/components/Basic/MaskIcon";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";
import type { WidgetId } from "./windowsReducer";

const PANEL = "start-panel absolute flex min-w-40 flex-col border-3 border-border bg-surface py-1 text-sm text-ink";
const ITEM = "menu-item flex w-full items-center gap-2.5 px-3 py-2 text-left whitespace-nowrap hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none";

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
        className={`bevel-btn flex items-center gap-2 border-2 border-border px-3 py-1 text-sm text-ink ${open ? "bg-highlight" : "bg-surface"}`}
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
              <MaskIcon src={widgetsIcon} />
              <span className="flex-1">Widgets</span>
              <MaskIcon src={chevronIcon} className="size-4" />
            </button>
            {toolsOpen && (
              <div role="menu" aria-label="Widgets" className={`bottom-0 left-full ${PANEL}`}>
                {WIDGETS.filter((w) => w.isTool).map((w) => (
                  <button key={w.id} type="button" role="menuitem" className={ITEM} onClick={() => launch(w.id)}>
                    <MaskIcon src={w.icon} />
                    {w.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {WIDGETS.filter((w) => !w.isTool).map((w) => (
            <button key={w.id} type="button" role="menuitem" className={ITEM} onClick={() => launch(w.id)}>
              <MaskIcon src={w.icon} />
              {w.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
