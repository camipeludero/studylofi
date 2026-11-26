import type { ReactNode } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import MaskIcon from "../Basic/MaskIcon";

type SectionProps = { title: string; open: boolean; onToggle: (open: boolean) => void; children: ReactNode };

/** Collapsible settings group (native details/summary for keyboard + screen reader support). */
export default function Section({ title, open, onToggle, children }: SectionProps) {
  return (
    <details
      open={open}
      onToggle={(e) => onToggle(e.currentTarget.open)}
      className="group/section border-b-2 border-dashed border-primary/40 pb-3 last:border-b-0"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-1 text-xs tracking-wider text-primary uppercase focus-visible:outline-2 focus-visible:outline-border [&::-webkit-details-marker]:hidden">
        {title}
        <MaskIcon src={chevronIcon} className="size-4 transition-transform group-open/section:rotate-90" />
      </summary>
      <fieldset className="mt-2">
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  );
}
