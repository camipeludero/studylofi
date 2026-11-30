import { useCallback, useMemo } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { earn, REWARDS } from "@/components/Games/pet/wallet";
import { cleanHabits, HABITS_KEY, isDone, todayProgress, toggleDay, type Habit } from "./habitLogic";

/** Habits shared by the window and Settings (same key, so both stay in sync). */
export function useHabits() {
  const [raw, setRaw] = useLocalStorage<unknown>(HABITS_KEY, []);
  const habits = useMemo(() => cleanHabits(raw), [raw]);
  const update = useCallback((fn: (habits: Habit[]) => Habit[]) => setRaw((r: unknown) => fn(cleanHabits(r))), [setRaw]);
  return [habits, update] as const;
}

export const SUGGESTIONS = ["drink water", "read 20 min", "stretch", "walk outside"];

/** Flip a day's tick; ticking pays coins once per habit and day, plus a bonus when today is all done. */
export function tick(habits: Habit[], id: string, day: string, today: string): Habit[] {
  const wasDone = habits.some((h) => h.id === id && isDone(h, day));
  const next = toggleDay(habits, id, day, Date.now(), today);
  if (wasDone) return next;
  earn(REWARDS.habit, `habit:${id}:${day}`);
  const p = todayProgress(next, today);
  if (p.total && p.done === p.total) earn(REWARDS.allHabits, `habits:all:${today}`);
  return next;
}
