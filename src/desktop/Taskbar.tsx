import Clock from "./Clock";
import StartMenu from "./StartMenu";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";
import { getActiveId } from "./windowsReducer";

export default function Taskbar() {
  const { state, dispatch } = useWindowManager();
  const activeId = getActiveId(state);

  return (
    <footer className="taskbar relative z-[1000] flex h-11 shrink-0 items-center gap-2 border-t-3 border-border bg-taskbar px-2">
      <StartMenu />
      <nav aria-label="Open windows" className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
        {WIDGETS.filter((w) => state.windows[w.id].open).map((w) => {
          const active = w.id === activeId;
          return (
            <button
              key={w.id}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch({ type: "taskbar", id: w.id })}
              className={`bevel-btn shrink-0 border-2 border-border px-3 py-1 text-xs whitespace-nowrap text-ink ${active ? "bg-highlight" : "bg-surface"}`}
            >
              {w.title}
            </button>
          );
        })}
      </nav>
      <Clock />
    </footer>
  );
}
