import CustomIcon from "../Basic/CustomIcon";
import { formatCountdown } from "@/lib/time";
import type { Phase } from "./pomodoroReducer";

// sizes use cqi (window width) so the timer scales up when resized or maximized (focus mode)
const ROUND_BTN = "flex items-center justify-center rounded-full border-2 border-primary bg-[ButtonFace] text-primary";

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
      <h3 className="text-[clamp(2.5rem,18cqi,20rem)] leading-none font-bold tabular-nums" role="timer">
        {formatCountdown(timeLeft)}
      </h3>
      <p className="mt-[clamp(0.25rem,1cqi,1rem)] text-[clamp(0.875rem,3cqi,2rem)]">{phase}</p>
      <div className="mt-[clamp(0.5rem,3cqi,2.5rem)] flex items-center justify-center gap-[clamp(1rem,4cqi,3rem)]">
        <button
          type="button"
          className={`size-[clamp(3rem,12cqi,7rem)] ${ROUND_BTN}`}
          aria-label={isRunning ? "Pause timer" : "Start timer"}
          onClick={onToggle}
        >
          <CustomIcon name={isRunning ? "stop" : "play"} className="size-[50%]" />
        </button>
        <button type="button" className={`size-[clamp(2rem,8cqi,4.5rem)] ${ROUND_BTN}`} aria-label="Reset" onClick={onReset}>
          <CustomIcon name="undo" className="size-[60%]" />
        </button>
      </div>
    </div>
  );
}
