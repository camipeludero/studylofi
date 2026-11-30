import { useEffect, useReducer, useRef } from "react";
import { earn, FOCUS_DONE_EVENT, REWARDS } from "@/components/Games/pet/wallet";
import { readStorage, SYNC_EVENT, writeStorage } from "@/hooks/useLocalStorage";
import { formatCountdown } from "@/lib/time";
import bellSound from "@/sounds/bell.wav";
import { createInitialState, getTimeLeft, pomodoroReducer, restoreLengths, type Phase } from "./pomodoroReducer";

const TICK_MS = 250;
export const LENGTHS_KEY = "studylofi.pomodoro.lengths";
const APP_TITLE = "studylofi";

function loadState() {
  try {
    return createInitialState(restoreLengths(JSON.parse(localStorage.getItem(LENGTHS_KEY) ?? "null")));
  } catch {
    return createInitialState();
  }
}

const canNotify = () => typeof window !== "undefined" && "Notification" in window;

/** The one running timer; mounted once by PomodoroProvider. */
export function usePomodoroTimer() {
  const [state, dispatch] = useReducer(pomodoroReducer, undefined, loadState);
  const bell = useRef<HTMLAudioElement | null>(null);
  const isRunning = state.endAt !== null;
  const timeLeft = getTimeLeft(state);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => dispatch({ type: "tick", now: Date.now() }), TICK_MS);
    return () => clearInterval(id);
  }, [isRunning]);

  // through writeStorage so the change is announced (account sync listens)
  useEffect(() => writeStorage(LENGTHS_KEY, state.lengths), [state.lengths]);

  // lengths synced from another device
  useEffect(() => {
    const onSync = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== LENGTHS_KEY) return;
      dispatch({ type: "setLengths", lengths: restoreLengths(readStorage(LENGTHS_KEY, null)) });
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, []);

  // phase ended: bell + system notification
  useEffect(() => {
    if (state.completed === 0) return;
    // a finished focus session (now on break) pays the pet a few coins
    if (state.phase === "break") {
      earn(REWARDS.focus);
      window.dispatchEvent(new Event(FOCUS_DONE_EVENT));
    }
    bell.current ??= new Audio(bellSound);
    bell.current.currentTime = 0;
    bell.current.play().catch(() => {
      // autoplay blocked; nothing to do
    });
    if (canNotify() && Notification.permission === "granted") {
      const onBreak = state.phase === "break";
      new Notification(onBreak ? "Break time" : "Back to focus", {
        body: onBreak ? `${state.lengths.break} min break. Stretch and drink some water.` : `${state.lengths.session} min session.`,
        tag: "studylofi-pomodoro",
      });
    }
    // only when a phase completes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.completed]);

  // remaining time in the tab title while running
  useEffect(() => {
    if (!isRunning) return;
    document.title = `${formatCountdown(timeLeft)} · ${state.phase} · ${APP_TITLE}`;
  }, [isRunning, timeLeft, state.phase]);
  useEffect(() => {
    if (!isRunning) document.title = APP_TITLE;
    return () => {
      document.title = APP_TITLE;
    };
  }, [isRunning]);

  const toggle = () => {
    // ask once, on the first start (needs a user gesture)
    if (!isRunning && canNotify() && Notification.permission === "default") {
      void Notification.requestPermission().catch(() => {});
    }
    dispatch({ type: isRunning ? "pause" : "start", now: Date.now() });
  };

  return {
    phase: state.phase,
    lengths: state.lengths,
    timeLeft,
    isRunning,
    toggle,
    reset: () => dispatch({ type: "reset" }),
    adjust: (phase: Phase, delta: number) => dispatch({ type: "adjust", phase, delta }),
  };
}
