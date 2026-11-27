import type { ReactNode } from "react";
import MaskIcon from "../Basic/MaskIcon";

export const PAD_BTN = "bevel-btn flex size-8 items-center justify-center border-2 border-primary bg-surface text-primary";

/** On-screen control (for touch). Doesn't steal focus from the board, so the game keeps its keys. */
export function PadButton({ label, icon, iconClass = "", onPress }: { label: string; icon: string; iconClass?: string; onPress: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} className={PAD_BTN} onMouseDown={(e) => e.preventDefault()} onClick={onPress}>
      <MaskIcon src={icon} className={`size-4 ${iconClass}`} />
    </button>
  );
}

/** Start / paused / game-over card over the board. */
export function GameOverlay({ title, detail, action, onAction }: { title: string; detail?: ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-surface/70 p-2">
      <div className="win flex flex-col items-center gap-2 border-2 border-primary bg-surface px-4 py-3 text-center text-ink">
        <p className="text-sm font-bold">{title}</p>
        {detail && <p className="text-xs">{detail}</p>}
        <button type="button" className="bevel-btn border-2 border-primary bg-highlight px-3 py-1 text-xs" onClick={onAction}>
          {action}
        </button>
      </div>
    </div>
  );
}
