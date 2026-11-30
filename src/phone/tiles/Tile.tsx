import type { ReactNode } from "react";

const BASE = "tile relative overflow-hidden rounded-[12px] border-2 border-border shadow-[3px_3px_0_var(--color-border)]";
const LOOK = { light: "bg-surface text-ink", dark: "bg-bar text-on-bar" };

type TileProps = {
  label: string;
  children: ReactNode;
  className?: string;
  dark?: boolean;
  /** tapping the tile (outside its own buttons) opens this */
  onOpen?: () => void;
};

/** A home-screen widget. The whole tile opens its app; inner buttons sit above that. */
export default function Tile({ label, children, className = "", dark = false, onOpen }: TileProps) {
  return (
    <section aria-label={label} className={`${BASE} ${LOOK[dark ? "dark" : "light"]} ${className}`}>
      {onOpen && <button type="button" aria-label={`Open ${label}`} onClick={onOpen} className="absolute inset-0 z-0" />}
      <div className="pointer-events-none relative z-10 flex h-full flex-col [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_label]:pointer-events-auto">
        {children}
      </div>
    </section>
  );
}
