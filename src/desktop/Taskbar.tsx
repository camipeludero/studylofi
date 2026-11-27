import { useState } from "react";
import SyncIcon from "@/account/SyncIcon";
import Clock from "./Clock";
import StartMenu from "./StartMenu";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";
import { getActiveId, type WidgetId } from "./windowsReducer";

export default function Taskbar() {
  const { state, dispatch } = useWindowManager();
  const activeId = getActiveId(state);
  const open = WIDGETS.filter((w) => state.windows[w.id].open);
  // windows hidden by "show desktop", restored on the next click (like Windows)
  const [stashed, setStashed] = useState<WidgetId[]>([]);

  const showDesktop = () => {
    const visible = state.order.filter((id) => !state.windows[id].minimized);
    if (visible.length > 0) {
      visible.forEach((id) => dispatch({ type: "minimize", id }));
      setStashed(visible);
    } else {
      // restore back-to-front so the previous top window ends up on top again
      stashed.filter((id) => state.windows[id].open).forEach((id) => dispatch({ type: "focus", id }));
      setStashed([]);
    }
  };

  return (
    <footer className="taskbar relative z-[1000] flex h-11 shrink-0 items-center gap-2 border-t-3 border-border bg-taskbar pl-2">
      <StartMenu />
      {/* never scrolls: tabs shrink and truncate, like the Windows taskbar (py leaves room for theme shadows) */}
      <nav aria-label="Open windows" className="flex min-w-0 flex-1 gap-2 overflow-hidden py-1 pr-1">
        {open.map((w) => {
          const active = w.id === activeId;
          return (
            <button
              key={w.id}
              type="button"
              aria-pressed={active}
              title={w.title}
              onClick={() => dispatch({ type: "taskbar", id: w.id })}
              className={`bevel-btn min-w-8 flex-[0_1_auto] truncate border-2 border-border px-3 py-1 text-xs whitespace-nowrap text-ink ${active ? "bg-highlight" : "bg-surface"}`}
            >
              {w.title}
            </button>
          );
        })}
      </nav>
      <SyncIcon />
      <Clock />
      <button
        type="button"
        aria-label="Show desktop"
        title="Show desktop"
        onClick={showDesktop}
        className="h-full w-3 shrink-0 border-l-2 border-border hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none"
      />
    </footer>
  );
}
