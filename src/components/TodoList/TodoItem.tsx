import { useRef, useState } from "react";
import editIcon from "@/assets/icons/edit.svg";
import CustomIcon from "../Basic/CustomIcon";
import MaskIcon from "../Basic/MaskIcon";
import type { TodoType } from "./todos";

const INDICATOR = [
  "check-box absolute top-0.5 left-0 size-5 rounded-[2px] border-2 border-primary bg-surface",
  "group-hover:bg-highlight peer-focus-visible:bg-highlight peer-checked:bg-surface!",
  "after:absolute after:top-0 after:left-[5px] after:box-content after:hidden after:h-3 after:w-1 after:rotate-45",
  "after:border-0 after:border-r-2 after:border-b-2 after:border-solid after:border-primary peer-checked:after:block",
].join(" ");
const ICON_BTN = "flex size-6 shrink-0 items-center justify-center opacity-40 hover:opacity-100 focus-visible:opacity-100";

type TodoItemProps = {
  todo: TodoType;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, task: string) => void;
};

export function TodoItem({ todo, onToggle, onRemove, onEdit }: TodoItemProps) {
  const { id, task, completed } = todo;
  const [editing, setEditing] = useState(false);

  return (
    <li className="flex items-start justify-between gap-1">
      {editing ? (
        <EditField
          task={task}
          onDone={(text) => {
            if (text !== null) onEdit(id, text);
            setEditing(false);
          }}
        />
      ) : (
        <label className="group relative mb-2 flex flex-1 cursor-pointer pt-0.5 pl-8" onDoubleClick={() => setEditing(true)}>
          <input className="peer absolute -z-10 opacity-0" type="checkbox" checked={completed} onChange={() => onToggle(id)} />
          <p className="text-ink peer-checked:text-muted peer-checked:line-through">{task}</p>
          <div className={INDICATOR}></div>
        </label>
      )}
      {!editing && (
        <button type="button" className={ICON_BTN} aria-label={`Edit "${task}"`} title="Edit" onClick={() => setEditing(true)}>
          <MaskIcon src={editIcon} className="size-4 text-ink" />
        </button>
      )}
      <button type="button" className={ICON_BTN} aria-label={`Delete "${task}"`} onClick={() => onRemove(id)}>
        <CustomIcon name="close" />
      </button>
    </li>
  );
}

/** Enter or blur saves, Escape cancels (null). */
function EditField({ task, onDone }: { task: string; onDone: (text: string | null) => void }) {
  const [value, setValue] = useState(task);
  const done = useRef(false);
  const finish = (text: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(text);
  };
  return (
    <input
      autoFocus
      aria-label="Edit task"
      className="field mb-2 min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-0.5 text-ink"
      value={value}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => finish(value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish(value);
        if (e.key === "Escape") {
          e.stopPropagation();
          finish(null);
        }
      }}
    />
  );
}
