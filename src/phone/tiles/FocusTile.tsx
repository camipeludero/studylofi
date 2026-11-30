import { usePomodoro } from "@/components/Pomodoro/PomodoroContext";
import { FOCUS_KEY, focusedTask, parseFocus, readLists } from "@/components/TodoList/focus";
import { LISTS_KEY } from "@/components/TodoList/lists";
import { useStoredRaw } from "@/hooks/useStoredValue";
import { formatCountdown } from "@/lib/time";
import Tile from "./Tile";

/** The shared pomodoro: countdown, phase, focused task, start / pause. */
export default function FocusTile({ onOpen }: { onOpen: () => void }) {
  const { phase, timeLeft, isRunning, toggle } = usePomodoro();
  const task = focusedTask(readLists(useStoredRaw(LISTS_KEY)), parseFocus(useStoredRaw(FOCUS_KEY)));
  return (
    <Tile label="focus" dark onOpen={onOpen} className="h-28 p-2.5">
      <span className="text-[0.65rem]">{phase === "break" ? "break" : "focus"}</span>
      <span role="timer" className="text-3xl leading-tight tabular-nums">
        {formatCountdown(timeLeft)}
      </span>
      <div className="mt-auto flex items-center gap-2">
        <button
          type="button"
          aria-label={isRunning ? "Pause timer" : "Start timer"}
          onClick={toggle}
          className="bevel-btn flex size-8 shrink-0 items-center justify-center rounded-[3px] border-2 border-border bg-surface text-xs text-ink"
        >
          {isRunning ? "❚❚" : "▶"}
        </button>
        <span className="truncate text-[0.65rem]">{task?.task ?? "no task picked"}</span>
      </div>
    </Tile>
  );
}
