import MaskIcon from "@/components/Basic/MaskIcon";

/** A home-screen app icon: pixel icon (at its 32px grid) in a bordered square, name below. */
export default function AppIcon({ label, icon, onOpen }: { label: string; icon: string; onOpen: () => void }) {
  return (
    <button type="button" aria-label={`Open ${label}`} onClick={onOpen} className="flex flex-col items-center gap-1 text-ink">
      <span className="flex size-13 items-center justify-center rounded-[12px] border-2 border-border bg-surface text-primary shadow-[3px_3px_0_var(--color-border)]">
        <MaskIcon src={icon} className="size-8" />
      </span>
      <span className="max-w-full truncate text-[0.7rem] font-bold lowercase">{label}</span>
    </button>
  );
}
