import type { ReactNode } from "react";

const BASE = "tile relative overflow-hidden rounded-[12px] border-2 border-border shadow-[3px_3px_0_var(--color-border)]";
const LOOK = { light: "bg-surface text-ink", dark: "bg-bar text-on-bar" };
const WIN_BTN = "size-3.5 rounded-[2px] border-2 border-border bg-surface";

type TileProps = {
  label: string;
  children: ReactNode;
  className?: string;
  dark?: boolean;
  /** shows a little window title bar, e.g. "music.exe" */
  windowTitle?: string;
  /** tapping the tile (outside its own controls) opens this */
  onOpen?: () => void;
};

/** A home-screen widget. The whole tile opens its app; inner controls sit above that. */
export default function Tile({ label, children, className = "", dark = false, windowTitle, onOpen }: TileProps) {
  return (
    <section aria-label={label} className={`${BASE} ${LOOK[dark ? "dark" : "light"]} flex flex-col ${windowTitle ? "rounded-[8px]" : ""}`}>
      {onOpen && <button type="button" aria-label={`Open ${label}`} onClick={onOpen} className="absolute inset-0 z-0" />}
      {windowTitle && (
        <div className="win-header pointer-events-none relative z-10 flex h-6 shrink-0 items-center gap-1 border-b-2 border-border bg-bar px-2 text-[0.7rem] text-on-bar">
          <span className="flex-1 truncate">{windowTitle}</span>
          <span aria-hidden="true" className={WIN_BTN} />
          <span aria-hidden="true" className={WIN_BTN} />
        </div>
      )}
      <div
        className={`pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_label]:pointer-events-auto [&_select]:pointer-events-auto ${className}`}
      >
        {children}
      </div>
    </section>
  );
}
