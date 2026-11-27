import { useRef, useState } from "react";
import CustomIcon from "../Basic/CustomIcon";
import { MAX_NAME, type TodoListType } from "./lists";

type Props = {
  lists: TodoListType[];
  activeId: string;
  /** list whose name is being edited */
  editingId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onEdit: (id: string | null) => void;
  onRename: (id: string, name: string) => void;
};

const TAB = "bevel-btn max-w-28 shrink-0 truncate border-2 border-primary px-2 py-0.5 text-xs";

/** One tab per list; double-click a tab to rename it. */
export default function ListTabs({ lists, activeId, editingId, onSelect, onAdd, onEdit, onRename }: Props) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto px-2 pt-2 pb-1" role="tablist" aria-label="Lists">
      {lists.map((l) =>
        l.id === editingId ? (
          <NameInput key={l.id} name={l.name} onDone={(name) => (name === null ? onEdit(null) : onRename(l.id, name))} />
        ) : (
          <button
            key={l.id}
            type="button"
            role="tab"
            aria-selected={l.id === activeId}
            title={`${l.name} (double-click to rename)`}
            className={`${TAB} ${l.id === activeId ? "bg-highlight" : "bg-surface"}`}
            onClick={() => onSelect(l.id)}
            onDoubleClick={() => onEdit(l.id)}
          >
            {l.name}
          </button>
        ),
      )}
      <button type="button" aria-label="New list" title="New list" className="bevel-btn flex size-6 shrink-0 items-center justify-center text-primary" onClick={onAdd}>
        <CustomIcon name="plus" />
      </button>
    </div>
  );
}

/** Enter or blur saves, Escape cancels (null). */
function NameInput({ name, onDone }: { name: string; onDone: (name: string | null) => void }) {
  const [value, setValue] = useState(name);
  const done = useRef(false);
  // Enter/Escape unmount the input, which can also fire blur: report once
  const finish = (result: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(result);
  };
  return (
    <input
      autoFocus
      aria-label="List name"
      maxLength={MAX_NAME}
      className="field w-24 shrink-0 border-2 border-primary bg-surface px-2 py-0.5 text-xs text-ink"
      value={value}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => finish(value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish(value);
        if (e.key === "Escape") finish(null);
      }}
    />
  );
}
