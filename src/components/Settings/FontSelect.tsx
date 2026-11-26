import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import MaskIcon from "../Basic/MaskIcon";

export type FontOption = { value: string; label: string; family: string };

const ADD = "__add-custom";
const ADD_ITEM: FontOption = { value: ADD, label: "Custom font…", family: "inherit" };

type FontSelectProps = {
  options: FontOption[];
  value: string;
  onChange: (value: string) => void;
  /** "Custom font…" chosen: show the URL input */
  onAddCustom: () => void;
};

/** Listbox dropdown that renders every option in its own font. */
export default function FontSelect({ options, value, onChange, onAddCustom }: FontSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const items = [...options, ADD_ITEM];
  const selected = options.find((o) => o.value === value) ?? options[0]!;

  const show = () => {
    setActive(Math.max(0, items.findIndex((i) => i.value === value)));
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const choose = (index: number) => {
    const item = items[index];
    hide();
    if (!item) return;
    if (item.value === ADD) onAddCustom();
    else onChange(item.value);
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
    const last = items.length - 1;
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
        aria-label="Font"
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
        <span className="truncate" style={{ fontFamily: selected.family }}>
          {selected.label}
        </span>
        <MaskIcon src={chevronIcon} className={`size-4 transition-transform ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>

      {open && (
        <ul
          ref={list}
          role="listbox"
          aria-label="Font"
          tabIndex={-1}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKeyDown}
          className="dropdown-panel absolute top-full right-0 left-0 z-20 mt-1 max-h-64 overflow-y-auto border-2 border-border bg-surface py-1 text-ink focus:outline-none"
        >
          {items.map((item, i) => (
            <li
              key={item.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={item.value === value}
              data-active={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={`menu-item flex cursor-pointer items-center justify-between gap-3 px-2 py-1.5 data-[active=true]:bg-highlight ${
                item.value === ADD ? "mt-1 border-t-2 border-dashed border-primary" : ""
              }`}
            >
              <span className="truncate" style={{ fontFamily: item.family }}>
                {item.value === value && <span aria-hidden="true">✓ </span>}
                {item.label}
              </span>
              {item.value !== ADD && (
                <span aria-hidden="true" className="shrink-0 text-primary tabular-nums" style={{ fontFamily: item.family }}>
                  25:05
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
