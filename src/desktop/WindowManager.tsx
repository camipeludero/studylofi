import { createContext, use, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { createInitialState, restoreState, windowsReducer, type WidgetId, type WindowsAction, type WindowsState } from "./windowsReducer";

export const WINDOWS_KEY = "studylofi.windows";
const DEFAULT_OPEN: WidgetId[] = ["video", "music", "todo", "pomodoro"];

type WindowManager = { state: WindowsState; dispatch: Dispatch<WindowsAction> };

const WindowManagerContext = createContext<WindowManager | null>(null);

function load(): WindowsState {
  const fallback = createInitialState(DEFAULT_OPEN);
  try {
    const raw = localStorage.getItem(WINDOWS_KEY);
    return raw === null ? fallback : restoreState(JSON.parse(raw), fallback);
  } catch {
    return fallback;
  }
}

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(windowsReducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(WINDOWS_KEY, JSON.stringify(state));
    } catch {
      // storage unavailable; layout just won't persist
    }
  }, [state]);

  return <WindowManagerContext value={{ state, dispatch }}>{children}</WindowManagerContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWindowManager() {
  const ctx = use(WindowManagerContext);
  if (!ctx) throw new Error("useWindowManager must be used inside WindowManagerProvider");
  return ctx;
}
