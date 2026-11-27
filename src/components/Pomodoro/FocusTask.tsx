import { useStoredRaw } from "@/hooks/useStoredValue";
import { completeFocused, FOCUS_KEY, focusedTask, parseFocus, readLists, setFocus } from "../TodoList/focus";
import { LISTS_KEY } from "../TodoList/lists";

const BTN = "bevel-btn shrink-0 border-2 border-primary bg-surface px-1.5 py-0.5 text-xs text-ink";

/** The task picked with "focus on this" in the to-do list, with done / stop. */
export default function FocusTask() {
  const focus = parseFocus(useStoredRaw(FOCUS_KEY));
  const task = focusedTask(readLists(useStoredRaw(LISTS_KEY)), focus);
  if (!focus || !task) return null;
  return (
    <div className="flex max-w-full items-center gap-2 text-xs" role="group" aria-label="Focus task">
      <span className="truncate">
        <span className="opacity-70">focusing on: </span>
        <span className="font-bold">{task.task}</span>
      </span>
      <button
        type="button"
        className={BTN}
        aria-label={`Mark "${task.task}" done`}
        title="mark done"
        onClick={() => completeFocused(focus)}
      >
        ✓
      </button>
      <button
        type="button"
        className={BTN}
        aria-label="Stop focusing on this task"
        title="stop"
        onClick={() => setFocus(null)}
      >
        ✕
      </button>
    </div>
  );
}
