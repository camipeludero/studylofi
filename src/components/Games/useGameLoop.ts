import { useEffect, useEffectEvent } from "react";

/** Calls `onTick` every `ms` while `running`; the latest `onTick` is always used. */
export function useGameLoop(running: boolean, ms: number, onTick: () => void) {
  const tick = useEffectEvent(onTick);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => tick(), ms);
    return () => clearInterval(id);
  }, [running, ms]);
}
