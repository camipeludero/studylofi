import { use, useState } from "react";
import { WindowManagerContext } from "@/desktop/windowManager.context";
import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { dayKey } from "@/lib/days";
import { WindowFooter } from "../Basic/Window";
import { OPEN_SECTIONS_KEY } from "../Settings/Settings";
import TodoProgress from "../TodoList/TodoProgress";
import { addHabit, isDue, todayProgress, visible } from "./habitLogic";
import HabitRow from "./HabitRow";
import { SUGGESTIONS, tick, useHabits } from "./habitsStore";

const SMALL_BTN = "bevel-btn border-2 border-primary bg-surface px-2 py-0.5 text-xs text-ink";

export default function Habits() {
  const today = dayKey(useNow(60_000));
  const [habits, update] = useHabits();
  const [draft, setDraft] = useState("");
  const wm = use(WindowManagerContext);

  const active = visible(habits).filter((h) => !h.archived);
  const dueToday = active.filter((h) => isDue(h, today));
  const notToday = active.filter((h) => !isDue(h, today));
  const { done, total } = todayProgress(habits, today);

  const add = (name: string) => {
    update((hs) => addHabit(hs, name, crypto.randomUUID(), today, Date.now()));
    setDraft("");
  };

  // computed outside the state updater: paying coins writes storage, which updates other widgets
  const toggle = (id: string, day: string) => {
    const next = tick(habits, id, day, today);
    update(() => next);
  };

  const editInSettings = () => {
    const open = readStorage<string[]>(OPEN_SECTIONS_KEY, []);
    writeStorage(OPEN_SECTIONS_KEY, [...new Set([...open, "habits"])]);
    wm?.dispatch({ type: "open", id: "settings" });
  };

  const footer =
    total === 0 ? (active.length ? "Rest day ♥" : "Small steps, every day ♥") : done === total ? "All done today ♥" : `${total - done} to go today`;

  return (
    <>
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-auto flex-col gap-2 p-3 text-[clamp(0.875rem,1.6cqmin,1.25rem)] text-ink">
        {active.length === 0 ? (
          <div className="flex flex-auto flex-col items-center justify-center gap-2 py-4 text-center">
            <p className="font-bold">No habits yet</p>
            <p className="text-xs opacity-70">Pick one to start, or add your own below</p>
            <div className="flex flex-wrap justify-center gap-1">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className={SMALL_BTN} onClick={() => add(s)}>
                  + {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-auto overflow-y-auto">
            {total > 0 && (
              <div className="flex items-center gap-2 pb-1 text-xs">
                <TodoProgress done={done} total={total} label="Habits done today" />
              </div>
            )}
            <ul aria-label="Today">
              {dueToday.map((h) => (
                <HabitRow key={h.id} habit={h} today={today} onToggle={toggle} />
              ))}
            </ul>
            {notToday.length > 0 && (
              <>
                <p className="pt-2 text-xs tracking-wider text-primary uppercase">not today</p>
                <ul aria-label="Not today">
                  {notToday.map((h) => (
                    <HabitRow key={h.id} habit={h} today={today} onToggle={toggle} />
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
        <form
          className="flex gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            add(draft);
          }}
        >
          <input
            aria-label="New habit"
            placeholder="New habit..."
            className="field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-1 text-ink placeholder:text-primary"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className={SMALL_BTN} aria-label="Add habit">
            add
          </button>
          {wm && (
            <button type="button" className={SMALL_BTN} onClick={editInSettings}>
              edit
            </button>
          )}
        </form>
      </div>
      <WindowFooter>{footer}</WindowFooter>
    </>
  );
}
