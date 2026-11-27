import { useEffect, useEffectEvent } from "react";

/** Calls `onTick(now)` every `ms` while `running`; the latest `onTick` is always used. */
export function useGameLoop(running: boolean, ms: number, onTick: (now: number) => void) {
  const tick = useEffectEvent(onTick);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => tick(Date.now()), ms);
    return () => clearInterval(id);
  }, [running, ms]);
}
