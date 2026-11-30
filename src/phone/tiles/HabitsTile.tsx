import { isDone, isDue, todayProgress, visible } from "@/components/Habits/habitLogic";
import { tick, useHabits } from "@/components/Habits/habitsStore";
import { useNow } from "@/hooks/useNow";
import { dayKey } from "@/lib/days";
import type { TileSize } from "../homeLayout";
import Tile from "./Tile";


/** Today's habits, ticked right from home (same coins as habits.exe). */
export default function HabitsTile({ size, onOpen }: { size: TileSize; onOpen: () => void }) {
  const big = size === "big";
  const today = dayKey(useNow(60_000));
  const [habits, update] = useHabits();
  const due = visible(habits).filter((h) => !h.archived && isDue(h, today));
  const { done, total } = todayProgress(habits, today);
  const toggle = (id: string) => {
    const next = tick(habits, id, today, today);
    update(() => next);
  };

  return (
    <Tile label="habits" onOpen={onOpen} className={`p-2.5 ${big ? "h-60" : "h-28"}`}>
      <span className="flex justify-between text-[0.65rem]">
        <span>habits</span>
        {total > 0 && (
          <span className="font-bold tabular-nums">
            {done}/{total}
          </span>
        )}
      </span>
      {due.length === 0 && <span className="m-auto text-xs opacity-80">{habits.length ? "rest day ♥" : "add habits"}</span>}
      <ul className="mt-1 flex flex-col gap-1">
        {due.slice(0, big ? 8 : 3).map((h) => (
          <li key={h.id}>
            <label className="flex items-center gap-1.5 text-xs">
              <input type="checkbox" className="peer sr-only" checked={isDone(h, today)} onChange={() => toggle(h.id)} />
              <span aria-hidden="true" className="size-3.5 shrink-0 border-2 border-border bg-surface peer-checked:bg-bar peer-focus-visible:outline-2" />
              <span className="truncate peer-checked:text-muted peer-checked:line-through">{h.name}</span>
            </label>
          </li>
        ))}
      </ul>
    </Tile>
  );
}
