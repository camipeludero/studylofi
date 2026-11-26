import { useEffect, useReducer, useRef } from "react";
import bellSound from "@/sounds/bell.wav";
import { getTimeLeft, initialState, pomodoroReducer, type Phase } from "./pomodoroReducer";

const TICK_MS = 250;

export function usePomodoro() {
  const [state, dispatch] = useReducer(pomodoroReducer, initialState);
  const bell = useRef<HTMLAudioElement | null>(null);
  const isRunning = state.endAt !== null;

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => dispatch({ type: "tick", now: Date.now() }), TICK_MS);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (state.completed === 0) return;
    bell.current ??= new Audio(bellSound);
    bell.current.currentTime = 0;
    bell.current.play().catch(() => {
      // autoplay blocked; nothing to do
    });
  }, [state.completed]);

  return {
    phase: state.phase,
    lengths: state.lengths,
    timeLeft: getTimeLeft(state),
    isRunning,
    toggle: () => dispatch({ type: isRunning ? "pause" : "start", now: Date.now() }),
    reset: () => dispatch({ type: "reset" }),
    adjust: (phase: Phase, delta: number) => dispatch({ type: "adjust", phase, delta }),
  };
}
