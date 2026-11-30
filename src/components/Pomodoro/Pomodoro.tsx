import { useEffect, useRef } from "react";
import { WindowFooter } from "../Basic/Window";
import FocusTask from "./FocusTask";
import LengthControl from "./LengthControl";
import TimeLeft from "./TimeLeft";
import { usePomodoro } from "./PomodoroContext";

export default function Pomodoro() {
  const { phase, lengths, timeLeft, isRunning, toggle, reset, adjust } = usePomodoro();
  useSpaceToToggle(toggle);

  return (
    <>
      <div className="flex flex-auto flex-col items-center justify-center gap-[clamp(0.75rem,4cqmin,4rem)] px-4 py-3">
        <FocusTask />
        <TimeLeft timeLeft={timeLeft} phase={phase} isRunning={isRunning} onToggle={toggle} onReset={reset} />
        <div className="flex justify-center gap-[clamp(1.5rem,12cqmin,10rem)]">
          <LengthControl label="Session" minutes={lengths.session} onChange={(d) => adjust("session", d)} />
          <LengthControl label="Break" minutes={lengths.break} onChange={(d) => adjust("break", d)} />
        </div>
      </div>
      <WindowFooter />
    </>
  );
}

// Space starts/pauses the timer, unless you're typing or focused on something Space already activates
const INTERACTIVE = "input, textarea, select, button, a, [contenteditable='true'], [role='listbox'], [role='option']";

function useSpaceToToggle(toggle: () => void) {
  const latest = useRef(toggle);
  useEffect(() => {
    latest.current = toggle;
  });
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
      e.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
