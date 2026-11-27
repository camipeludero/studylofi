import { MOODS, type MoodId, type Station } from "./stations";

/** Stations for a mood; "favorites" is the user's saved stations ("spotify" has none: it plays in an embed). */
export function stationsFor(moodId: MoodId, favorites: readonly Station[]): readonly Station[] {
  if (moodId === "favorites") return favorites.length ? favorites : MOODS[0].stations;
  return (MOODS.find((m) => m.id === moodId) ?? MOODS[0]).stations;
}
