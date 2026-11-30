import { use, type ReactNode } from "react";
import { PomodoroContext } from "./pomodoro.context";
import { usePomodoroTimer } from "./usePomodoro";

export type PomodoroTimer = ReturnType<typeof usePomodoroTimer>;

/** One timer for the whole app: the pomodoro window, the phone's focus tile and the tab title share it. */
export function PomodoroProvider({ children }: { children: ReactNode }) {
  return <PomodoroContext value={usePomodoroTimer()}>{children}</PomodoroContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePomodoro() {
  const ctx = use(PomodoroContext);
  if (!ctx) throw new Error("usePomodoro must be used inside PomodoroProvider");
  return ctx;
}
