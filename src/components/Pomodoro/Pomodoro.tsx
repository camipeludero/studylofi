import "../css/Pomodoro.css";
import Window from "../Basic/Window";
import LengthControl from "./LengthControl";
import TimeLeft from "./TimeLeft";
import { usePomodoro } from "./usePomodoro";

export default function Pomodoro() {
  const { phase, lengths, timeLeft, isRunning, toggle, reset, adjust } = usePomodoro();

  return (
    <Window className="pomodoro" title="pomodoro" onClose={reset}>
      <TimeLeft timeLeft={timeLeft} phase={phase} isRunning={isRunning} onToggle={toggle} onReset={reset} />
      <div className="timer-controlls">
        <LengthControl label="Session" minutes={lengths.session} onChange={(d) => adjust("session", d)} />
        <LengthControl label="Break" minutes={lengths.break} onChange={(d) => adjust("break", d)} />
      </div>
    </Window>
  );
}
