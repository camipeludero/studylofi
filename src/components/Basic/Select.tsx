import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import MaskIcon from "./MaskIcon";

export type SelectOption = {
  value: string;
  label: string;
  /** e.g. a font family, applied to the label */
  style?: CSSProperties;
  /** shown on the right of the option */
  hint?: ReactNode;
  /** dashed line above (an action, like "Custom font…") */
  divider?: boolean;
};

type SelectProps = {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
};

/** Pixel-style listbox dropdown with full keyboard support. */
export default function Select({ label, options, value, onChange }: SelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const selected = options.find((o) => o.value === value) ?? options[0]!;

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const choose = (index: number) => {
    const option = options[index];
    hide();
    if (option) onChange(option.value);
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, id]);

  const onListKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1;
    const keys: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => Math.min(last, a + 1)),
      ArrowUp: () => setActive((a) => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => hide(),
      Tab: () => hide(false),
    };
    const action = keys[e.key];
    if (!action) return;
    if (e.key !== "Tab") e.preventDefault();
    action();
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className="field flex w-full items-center justify-between gap-2 border-2 border-primary bg-surface px-2 py-1 text-left text-ink"
      >
        <span className="truncate" style={selected.style}>
          {selected.label}
        </span>
        <MaskIcon src={chevronIcon} className={`size-4 transition-transform ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>

      {open && (
        <ul
          ref={list}
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKeyDown}
          className="dropdown-panel absolute top-full right-0 left-0 z-20 mt-1 max-h-64 overflow-y-auto border-2 border-border bg-surface py-1 text-ink focus:outline-none"
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={`menu-item flex cursor-pointer items-center justify-between gap-3 px-2 py-1.5 data-[active=true]:bg-highlight ${
                o.divider ? "mt-1 border-t-2 border-dashed border-primary" : ""
              }`}
            >
              <span className="truncate" style={o.style}>
                {o.value === value && <span aria-hidden="true">✓ </span>}
                {o.label}
              </span>
              {o.hint && (
                <span aria-hidden="true" className="shrink-0 text-primary tabular-nums" style={o.style}>
                  {o.hint}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
