import { useState, type DragEvent } from "react";
import { addHabit, archiveHabit, moveHabit, removeHabit, renameHabit, setDays, visible, type Habit } from "../Habits/habitLogic";
import { SUGGESTIONS, useHabits } from "../Habits/habitsStore";
import { dayKey } from "@/lib/days";

const BTN = "bevel-btn border-2 border-primary bg-surface px-1.5 py-0.5 text-xs text-ink disabled:opacity-40";
// Monday first; values are Date.getDay()
const WEEK = [
  [1, "M", "Monday"],
  [2, "T", "Tuesday"],
  [3, "W", "Wednesday"],
  [4, "T", "Thursday"],
  [5, "F", "Friday"],
  [6, "S", "Saturday"],
  [0, "S", "Sunday"],
] as const;
const ALL = WEEK.map(([d]) => d);
const DRAG_TYPE = "application/x-studylofi-habit";

/** Empty `days` means every day; dropping the last day isn't allowed. */
function nextDays(days: number[], day: number) {
  const on = days.length ? days : ALL;
  const next = on.includes(day) ? on.filter((d) => d !== day) : [...on, day];
  if (!next.length) return days;
  return next.length === ALL.length ? [] : next;
}

type Edit = (fn: (habits: Habit[]) => Habit[]) => void;

type EditorProps = { habit: Habit; index: number; update: Edit };

/** Drag a habit by its grip to reorder (arrow keys on the grip work too). */
function HabitEditor({ habit, index, update }: EditorProps) {
  const [confirm, setConfirm] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const now = Date.now;
  const days = habit.days.length ? habit.days : ALL;
  const move = (id: string, to: number) => update((hs) => moveHabit(hs, id, to, now()));
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dragged = e.dataTransfer.getData(DRAG_TYPE);
    if (dragged && dragged !== habit.id) move(dragged, index);
  };
  return (
    <li
      className={`flex gap-1 border-b border-dashed pb-2 ${dragOver ? "border-t-2 border-t-primary" : "border-t-2 border-t-transparent"} border-b-primary/30 ${habit.archived ? "opacity-60" : ""}`}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={drop}
    >
      <button
        type="button"
        draggable
        aria-label={`Reorder "${habit.name}" (drag, or arrow keys)`}
        title="Drag to reorder"
        className="cursor-grab self-start px-0.5 pt-1 text-xs leading-none text-primary opacity-60 hover:opacity-100 focus-visible:opacity-100"
        onDragStart={(e) => {
          e.dataTransfer.setData(DRAG_TYPE, habit.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          move(habit.id, index + (e.key === "ArrowUp" ? -1 : 1));
        }}
      >
        ⋮⋮
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <input
          key={habit.name}
          aria-label={`Name of "${habit.name}"`}
          defaultValue={habit.name}
          className="field border-2 border-primary bg-surface px-2 py-0.5 text-ink"
          onBlur={(e) => update((hs) => renameHabit(hs, habit.id, e.target.value, now()))}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
        <div className="flex flex-wrap items-center gap-1">
          <div className="flex gap-0.5" role="group" aria-label={`Days for "${habit.name}"`}>
            {WEEK.map(([d, short, long]) => (
              <button
                key={d}
                type="button"
                aria-label={long}
                aria-pressed={days.includes(d)}
                className={`size-6 border-2 border-primary text-xs ${days.includes(d) ? "bg-primary text-surface" : "bg-surface text-ink"}`}
                onClick={() => update((hs) => setDays(hs, habit.id, nextDays(habit.days, d), now()))}
              >
                {short}
              </button>
            ))}
          </div>
          <span className="text-[0.625rem] opacity-70">{habit.days.length ? `${habit.days.length}× a week` : "every day"}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          <button type="button" className={BTN} onClick={() => update((hs) => archiveHabit(hs, habit.id, !habit.archived, now()))}>
            {habit.archived ? "unarchive" : "archive"}
          </button>
          <button
            type="button"
            className={BTN}
            onBlur={() => setConfirm(false)}
            onClick={() => (confirm ? update((hs) => removeHabit(hs, habit.id, now())) : setConfirm(true))}
          >
            {confirm ? "sure? click to delete" : "delete"}
          </button>
        </div>
      </div>
    </li>
  );
}

/** Settings > habits: add, rename, weekdays, order, archive, delete. Ticking lives in habits.exe. */
export default function HabitSettings() {
  const [habits, update] = useHabits();
  const [draft, setDraft] = useState("");
  const list = visible(habits);
  const add = (name: string) => {
    update((hs) => addHabit(hs, name, crypto.randomUUID(), dayKey(new Date()), Date.now()));
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-2">
      {list.length === 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs opacity-70">No habits yet. Pick one to start, or add your own:</p>
          <div className="flex flex-wrap gap-1">
            {SUGGESTIONS.map((name) => (
              <button key={name} type="button" className={BTN} onClick={() => add(name)}>
                + {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <ul className="flex flex-col gap-2" aria-label="Habits">
        {list.map((h, i) => (
          <HabitEditor key={h.id} habit={h} index={i} update={update} />
        ))}
      </ul>
      <form
        className="flex gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          add(draft);
        }}
      >
        <input
          aria-label="Add a habit"
          placeholder="New habit..."
          className="field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-0.5 text-ink placeholder:text-primary"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className={BTN} aria-label="Add habit">
          add
        </button>
      </form>
    </div>
  );
}
