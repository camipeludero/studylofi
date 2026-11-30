import { addDays, weekday } from "@/lib/days";
import { canTick, isDone, isDue, streak, type Habit } from "./habitLogic";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const BOX =
  "check-box relative size-5 shrink-0 border-2 border-primary bg-surface after:absolute after:top-[-1px] after:left-[5px] after:hidden after:h-3 after:w-1 after:rotate-45 after:border-r-2 after:border-b-2 after:border-primary peer-checked:after:block group-hover:bg-highlight peer-focus-visible:outline-2 peer-focus-visible:outline-border";

type Props = { habit: Habit; today: string; onToggle: (id: string, day: string) => void };

/** A habit: today's checkbox (when due), name, streak and the last 7 days. */
export default function HabitRow({ habit, today, onToggle }: Props) {
  const due = isDue(habit, today);
  const done = isDone(habit, today);
  const n = streak(habit, today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1">
      <label className={`group flex min-w-0 flex-1 items-center gap-2 ${due ? "cursor-pointer" : "opacity-60"}`}>
        {due && <input type="checkbox" className="peer sr-only" checked={done} onChange={() => onToggle(habit.id, today)} />}
        {due && <span aria-hidden="true" className={BOX} />}
        <span className={`min-w-0 truncate ${done ? "text-muted line-through" : "text-ink"}`}>{habit.name}</span>
        {n > 0 && (
          <span className="shrink-0 text-[0.75em] text-primary tabular-nums" title={`${n} day streak`}>
            {n}d streak
          </span>
        )}
      </label>
      <div className="flex gap-1" role="group" aria-label={`${habit.name}, last 7 days`}>
        {week.map((day) => {
          const on = isDone(habit, day);
          const label = `${WEEKDAYS[weekday(day)]} ${day.slice(5)}`;
          return (
            <button
              key={day}
              type="button"
              aria-label={label}
              aria-pressed={on}
              title={isDue(habit, day) ? label : `${label}: not due`}
              disabled={!canTick(habit, day, today)}
              onClick={() => onToggle(habit.id, day)}
              className={`size-3.5 border-2 border-primary disabled:cursor-default ${on ? "bg-primary" : "bg-surface"} ${isDue(habit, day) ? "" : "border-dashed opacity-30"} ${day === today ? "outline-1 outline-offset-1 outline-primary" : ""}`}
            />
          );
        })}
      </div>
    </li>
  );
}
