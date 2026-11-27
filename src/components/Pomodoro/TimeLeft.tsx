import CustomIcon from "../Basic/CustomIcon";
import { formatCountdown } from "@/lib/time";
import type { Phase } from "./pomodoroReducer";

// sizes use cqmin (window width) so the timer scales up when resized or maximized (focus mode)
const CENTER = "bevel-btn flex items-center justify-center";

type TimeLeftProps = {
  timeLeft: number;
  phase: Phase;
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
};

export default function TimeLeft({ timeLeft, phase, isRunning, onToggle, onReset }: TimeLeftProps) {
  return (
    <div className="flex flex-col items-center">
      <h3 className="text-[clamp(2.5rem,18cqmin,20rem)] leading-none tabular-nums" role="timer">
        {formatCountdown(timeLeft)}
      </h3>
      <p className="mt-[clamp(0.25rem,1cqmin,1rem)] text-[clamp(0.875rem,3cqmin,2rem)]">{phase}</p>
      <div className="mt-[clamp(0.5rem,3cqmin,2.5rem)] flex items-center justify-center gap-[clamp(1rem,4cqmin,3rem)]">
        <button
          type="button"
          className={`size-[clamp(3rem,12cqmin,7rem)] bg-primary ${CENTER}`}
          aria-label={isRunning ? "Pause timer" : "Start timer"}
          onClick={onToggle}
        >
          <CustomIcon name={isRunning ? "stop" : "play"} color="var(--color-surface)" className="size-[50%]" />
        </button>
        <button type="button" className={`size-[clamp(2rem,8cqmin,4.5rem)] ${CENTER}`} aria-label="Reset" onClick={onReset}>
          <CustomIcon name="undo" className="size-[60%]" />
        </button>
      </div>
    </div>
  );
}
