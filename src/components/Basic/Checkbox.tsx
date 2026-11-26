import type { ReactNode } from "react";

const BOX = [
  "check-box relative size-4 shrink-0 border-2 border-primary bg-surface",
  "group-hover:bg-highlight peer-focus-visible:outline-2 peer-focus-visible:outline-border",
  "after:absolute after:top-[-1px] after:left-[3px] after:box-content after:hidden after:h-2 after:w-1 after:rotate-45",
  "after:border-0 after:border-r-2 after:border-b-2 after:border-solid after:border-primary peer-checked:after:block",
].join(" ");

type CheckboxProps = { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode };

/** Square pixel-style checkbox; the native input stays accessible. */
export default function Checkbox({ checked, onChange, children }: CheckboxProps) {
  return (
    <label className="group flex cursor-pointer items-center gap-2">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" className={BOX} />
      {children}
    </label>
  );
}
