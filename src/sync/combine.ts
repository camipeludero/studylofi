import { HABITS_KEY, mergeHabits } from "@/components/Habits/habitLogic";

/**
 * Keys whose two copies are combined instead of the newer one replacing the other
 * (e.g. habit ticks made on two devices the same day both survive).
 */
export const COMBINERS: Record<string, (local: unknown, remote: unknown) => unknown> = {
  [HABITS_KEY]: mergeHabits,
};
