import { useState, type ReactNode } from "react";
import { BAR } from "@/components/Basic/Window";
import { AppSettingsContext } from "./phone.context";

const BAR_BTN =
  "win-btn inline-flex size-9 shrink-0 items-center justify-center rounded-[3px] border-2 border-border bg-surface text-sm text-ink";

type AppScreenProps = {
  title: string;
  onBack: () => void;
  /** this app's own settings, behind ⚙ in the title bar */
  settings?: { title: string; content: ReactNode };
  children: ReactNode;
};

/** An app full screen: title bar with back (and ⚙ when it has settings), the widget fills the rest. */
export default function AppScreen({ title, onBack, settings, children }: AppScreenProps) {
  const [showSettings, setShowSettings] = useState(false);
  return (
    <section aria-label={title} className="win flex h-full flex-col overflow-hidden bg-surface text-primary">
      <div className={`win-header ${BAR} h-12 gap-2`}>
        <button type="button" aria-label="Back to home" onClick={onBack} className={BAR_BTN}>
          ◀
        </button>
        <p className="flex-1 truncate">{showSettings && settings ? `${title} · settings` : title}</p>
        {settings && (
          <button
            type="button"
            aria-label={`${settings.title} settings`}
            aria-pressed={showSettings}
            onClick={() => setShowSettings((s) => !s)}
            className={BAR_BTN}
          >
            ⚙
          </button>
        )}
      </div>
      {showSettings && settings ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 text-sm text-ink">
          {settings.content}
          <button type="button" onClick={() => setShowSettings(false)} className="bevel-btn mt-2 self-end rounded-[3px] border-2 border-border bg-surface px-3 py-1 text-xs">
            done
          </button>
        </div>
      ) : (
        // a size container, like a maximized window: widgets scale to the screen
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden [container-type:size]">
          <AppSettingsContext value={settings ? () => setShowSettings(true) : null}>{children}</AppSettingsContext>
        </div>
      )}
    </section>
  );
}
