import { useEffect, useRef, useState } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import gamepadIcon from "@/assets/icons/streamline/games.svg";
import notesIcon from "@/assets/icons/streamline/notes.svg";
import widgetsIcon from "@/assets/icons/streamline/widgets.svg";
import CustomIcon from "@/components/Basic/CustomIcon";
import MaskIcon from "@/components/Basic/MaskIcon";
import { newNote } from "@/components/Notes/notesStore";
import { useWindowManager } from "./WindowManager";
import { WIDGETS, type StartMenuGroup } from "./widgets";
import type { WidgetId } from "./windowsReducer";

/** app icons are drawn on a 32px grid: shown at 32px so the pixels stay sharp */
const APP_ICON = "size-8";
const PANEL = "start-panel absolute flex min-w-40 flex-col border-3 border-border bg-surface py-1 text-sm text-ink";
const SUBMENUS: { group: Exclude<StartMenuGroup, "top">; label: string; icon: string }[] = [
  { group: "widgets", label: "Widgets", icon: widgetsIcon },
  { group: "games", label: "Games", icon: gamepadIcon },
];
const ITEM = "menu-item flex w-full items-center gap-2.5 px-3 py-2 text-left whitespace-nowrap hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none";

export default function StartMenu() {
  const { dispatch } = useWindowManager();
  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState<StartMenuGroup | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    setSubmenu(null);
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
          {SUBMENUS.map(({ group, label, icon }) => (
            <div key={group} className="relative" onMouseEnter={() => setSubmenu(group)} onMouseLeave={() => setSubmenu(null)}>
              <button
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={submenu === group}
                className={ITEM}
                onClick={() => setSubmenu(group)}
              >
                <MaskIcon src={icon} className={APP_ICON} />
                <span className="flex-1">{label}</span>
                <MaskIcon src={chevronIcon} className="size-4" />
              </button>
              {submenu === group && (
                <div role="menu" aria-label={label} className={`bottom-0 left-full ${PANEL}`}>
                  {WIDGETS.filter((w) => w.menu === group).map((w) => (
                    <button key={w.id} type="button" role="menuitem" className={ITEM} onClick={() => launch(w.id)}>
                      <MaskIcon src={w.icon} className={APP_ICON} />
                      {w.label}
                    </button>
                  ))}
                  {group === "widgets" && (
                    <button
                      type="button"
                      role="menuitem"
                      className={ITEM}
                      onClick={() => {
                        newNote();
                        close();
                      }}
                    >
                      <MaskIcon src={notesIcon} className={APP_ICON} />
                      Sticky Note
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          {WIDGETS.filter((w) => w.menu === "top").map((w) => (
            <button key={w.id} type="button" role="menuitem" className={ITEM} onClick={() => launch(w.id)}>
              <MaskIcon src={w.icon} className={APP_ICON} />
              {w.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
