import type { ReactNode } from "react";
import { BAR } from "@/components/Basic/Window";

const BACK_BTN =
  "win-btn inline-flex size-9 items-center justify-center rounded-[3px] border-2 border-border bg-surface text-sm text-ink";

/** An app full screen: title bar with back, the widget fills the rest. */
export default function AppScreen({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <section aria-label={title} className="win flex h-full flex-col overflow-hidden bg-surface text-primary">
      <div className={`win-header ${BAR} h-12 gap-2`}>
        <button type="button" aria-label="Back to home" onClick={onBack} className={BACK_BTN}>
          ◀
        </button>
        <p className="flex-1 truncate">{title}</p>
      </div>
      {/* a size container, like a maximized window: widgets scale to the screen */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden [container-type:size]">{children}</div>
    </section>
  );
}
