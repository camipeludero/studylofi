import { useEffect, useState } from "react";
import { fetchConditions, type Conditions, type Place, type Unit } from "./weatherApi";

const REFRESH_MS = 15 * 60_000;
export type Reading = Conditions & { at: Date };

/** Current conditions for a place, refreshed every 15 min (and when `refreshes` changes). */
export function useConditions(place: Place | null, unit: Unit, refreshes = 0) {
  const [reading, setReading] = useState<Reading | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!place) return;
    const controller = new AbortController();
    const load = () =>
      fetchConditions(place, unit, controller.signal)
        .then((c) => {
          setReading({ ...c, at: new Date() });
          setError(null);
        })
        .catch((e: unknown) => {
          if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Couldn't load the weather");
        });
    void load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      controller.abort();
      clearInterval(id);
    };
  }, [place, unit, refreshes]);

  return { reading, error };
}
