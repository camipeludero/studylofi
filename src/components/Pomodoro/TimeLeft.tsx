import CustomIcon from "../Basic/CustomIcon";
import { formatCountdown } from "@/lib/time";
import type { Phase } from "./pomodoroReducer";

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
    <div className="flex flex-col items-center justify-center">
      <h3 className="text-[2.5em] font-bold" role="timer">
        {formatCountdown(timeLeft)}
      </h3>
      <p>{phase}</p>
      <div className="my-2 ml-[calc(50%-4rem)] flex items-center justify-between gap-4">
        <button type="button" className={`size-12 ${ROUND_BTN}`} aria-label={isRunning ? "Pause timer" : "Start timer"} onClick={onToggle}>
          <CustomIcon name={isRunning ? "stop" : "play"} />
        </button>
        <button type="button" className={`size-8 ${ROUND_BTN}`} aria-label="Reset" onClick={onReset}>
          <CustomIcon name="undo" />
        </button>
      </div>
    </div>
  );
}
