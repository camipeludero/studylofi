import CustomIcon from "../Basic/CustomIcon";
import { formatCountdown } from "@/lib/time";
import type { Phase } from "./pomodoroReducer";

type TimeLeftProps = {
  timeLeft: number;
  phase: Phase;
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
};

export default function TimeLeft({ timeLeft, phase, isRunning, onToggle, onReset }: TimeLeftProps) {
  return (
    <div className="timer">
      <h3 className="clock" role="timer">
        {formatCountdown(timeLeft)}
      </h3>
      <p>{phase}</p>
      <div className="timer-btns">
        <button type="button" className="pomodoro-btn play" aria-label={isRunning ? "Pause" : "Start"} onClick={onToggle}>
          <CustomIcon name={isRunning ? "stop" : "play"} />
        </button>
        <button type="button" className="pomodoro-btn reset" aria-label="Reset" onClick={onReset}>
          <CustomIcon name="undo" />
        </button>
      </div>
    </div>
  );
}
