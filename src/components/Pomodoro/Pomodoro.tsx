import { WindowFooter } from "../Basic/Window";
import LengthControl from "./LengthControl";
import TimeLeft from "./TimeLeft";
import { usePomodoro } from "./usePomodoro";

export default function Pomodoro() {
  const { phase, lengths, timeLeft, isRunning, toggle, reset, adjust } = usePomodoro();

  return (
    <>
      <div className="flex flex-auto flex-col items-center justify-center gap-[clamp(0.75rem,4cqi,4rem)] px-4 py-3">
        <TimeLeft timeLeft={timeLeft} phase={phase} isRunning={isRunning} onToggle={toggle} onReset={reset} />
        <div className="flex justify-center gap-[clamp(1.5rem,12cqi,10rem)]">
          <LengthControl label="Session" minutes={lengths.session} onChange={(d) => adjust("session", d)} />
          <LengthControl label="Break" minutes={lengths.break} onChange={(d) => adjust("break", d)} />
        </div>
      </div>
      <WindowFooter />
    </>
  );
}
