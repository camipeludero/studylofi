import { use } from "react";
import { WindowManagerContext } from "@/desktop/windowManager.context";
import { AppSettingsContext } from "@/phone/phone.context";
import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { dayKey } from "@/lib/days";
import { WindowFooter } from "../Basic/Window";
import { OPEN_SECTIONS_KEY } from "../Settings/Settings";
import TodoProgress from "../TodoList/TodoProgress";
import { isDue, todayProgress, visible } from "./habitLogic";
import HabitRow from "./HabitRow";
import { tick, useHabits } from "./habitsStore";

const SMALL_BTN = "bevel-btn border-2 border-primary bg-surface px-2 py-0.5 text-xs text-ink";

export default function Habits() {
  const today = dayKey(useNow(60_000));
  const [habits, update] = useHabits();
  const wm = use(WindowManagerContext);
  const openAppSettings = use(AppSettingsContext);

  const active = visible(habits).filter((h) => !h.archived);
  const dueToday = active.filter((h) => isDue(h, today));
  const notToday = active.filter((h) => !isDue(h, today));
  const { done, total } = todayProgress(habits, today);

  // computed outside the state updater: paying coins writes storage, which updates other widgets
  const toggle = (id: string, day: string) => {
    const next = tick(habits, id, day, today);
    update(() => next);
  };

  const editInSettings = () => {
    if (openAppSettings) return openAppSettings();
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
          <div className="flex flex-auto flex-col items-center justify-center gap-1 py-4 text-center">
            <p className="font-bold">No habits yet</p>
            <p className="text-xs opacity-70">Add them in Settings &gt; habits</p>
          </div>
        ) : (
          <div className="min-h-0 flex-auto overflow-y-auto">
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
        <div className="flex items-center gap-2 text-xs">
          {total > 0 && <TodoProgress done={done} total={total} label="Habits done today" />}
          {wm && (
            <button type="button" className={`${SMALL_BTN} ml-auto`} onClick={editInSettings}>
              {active.length ? "edit" : "add habits"}
            </button>
          )}
        </div>
      </div>
      <WindowFooter>{footer}</WindowFooter>
    </>
  );
}
