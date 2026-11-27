import { useRef, useState, type DragEvent } from "react";
import editIcon from "@/assets/icons/edit.svg";
import CustomIcon from "../Basic/CustomIcon";
import MaskIcon from "../Basic/MaskIcon";
import { dueLabel, type TodoType } from "./todos";

const INDICATOR = [
  "check-box absolute top-0.5 left-0 size-5 rounded-[2px] border-2 border-primary bg-surface",
  "group-hover:bg-highlight peer-focus-visible:bg-highlight peer-checked:bg-surface!",
  "after:absolute after:top-0 after:left-[5px] after:box-content after:hidden after:h-3 after:w-1 after:rotate-45",
  "after:border-0 after:border-r-2 after:border-b-2 after:border-solid after:border-primary peer-checked:after:block",
].join(" ");
const ICON_BTN =
  "flex size-6 shrink-0 items-center justify-center opacity-40 hover:opacity-100 focus-visible:opacity-100";
const SMALL_BTN = "bevel-btn border-2 border-primary bg-surface px-1.5 py-0.5 text-xs text-ink disabled:opacity-40";
const DRAG_TYPE = "application/x-studylofi-task";

export type TodoItemProps = {
  todo: TodoType;
  index: number;
  count: number;
  focused: boolean;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, task: string) => void;
  onMove: (id: string, to: number) => void;
  onDue: (id: string, due: string | null) => void;
  onFocus: (id: string) => void;
};

export function TodoItem(props: TodoItemProps) {
  const { todo, index, focused, onToggle, onRemove, onMove } = props;
  const { id, task, completed, due } = todo;
  const [editing, setEditing] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dragged = e.dataTransfer.getData(DRAG_TYPE);
    if (dragged && dragged !== id) onMove(dragged, index);
  };

  return (
    <li
      className={`flex items-start justify-between gap-1 ${dragOver ? "border-t-2 border-dashed border-primary" : "border-t-2 border-transparent"}`}
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, id);
        e.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={drop}
    >
      {editing ? (
        <EditPanel {...props} onClose={() => setEditing(false)} />
      ) : (
        <label
          className="group relative mb-2 flex flex-1 cursor-pointer flex-wrap items-baseline gap-x-2 pt-0.5 pl-8"
          onDoubleClick={() => setEditing(true)}
        >
          <input
            className="peer absolute -z-10 opacity-0"
            type="checkbox"
            checked={completed}
            onChange={() => onToggle(id)}
          />
          <p className="text-ink peer-checked:text-muted peer-checked:line-through">
            {focused && (
              <span aria-label="focusing on this" title="focusing on this" className="mr-1 text-primary">
                ◎
              </span>
            )}
            {task}
          </p>
          {due && !completed && (
            <span className={`text-[0.7em] ${dueLabel(due) === "overdue" ? "font-bold text-primary" : "opacity-70"}`}>
              {dueLabel(due)}
            </span>
          )}
          <div className={INDICATOR}></div>
        </label>
      )}
      {!editing && (
        <button
          type="button"
          className={ICON_BTN}
          aria-label={`Edit "${task}"`}
          title="Edit"
          onClick={() => setEditing(true)}
        >
          <MaskIcon src={editIcon} className="size-4 text-ink" />
        </button>
      )}
      <button type="button" className={ICON_BTN} aria-label={`Delete "${task}"`} onClick={() => onRemove(id)}>
        <CustomIcon name="close" />
      </button>
    </li>
  );
}

/** Text (Enter or clicking away saves, Escape cancels) plus due date, move up/down and focus. */
function EditPanel({
  todo,
  index,
  count,
  focused,
  onEdit,
  onDue,
  onMove,
  onFocus,
  onClose,
}: TodoItemProps & { onClose: () => void }) {
  const [value, setValue] = useState(todo.task);
  const done = useRef(false);
  const finish = (text: string | null) => {
    if (done.current) return;
    done.current = true;
    if (text !== null) onEdit(todo.id, text);
    onClose();
  };
  return (
    <div
      className="mb-2 flex min-w-0 flex-1 flex-col gap-1"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) finish(value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          finish(null);
        }
      }}
    >
      <input
        autoFocus
        aria-label="Edit task"
        className="field min-w-0 border-2 border-primary bg-surface px-2 py-0.5 text-ink"
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && finish(value)}
      />
      <div className="flex flex-wrap items-center gap-1 text-xs">
        <input
          type="date"
          aria-label="Due date"
          className="field border-2 border-primary bg-surface px-1 py-0.5 text-ink"
          value={todo.due ?? ""}
          onChange={(e) => onDue(todo.id, e.target.value || null)}
        />
        <button
          type="button"
          className={SMALL_BTN}
          aria-label="Move up"
          disabled={index === 0}
          onClick={() => onMove(todo.id, index - 1)}
        >
          ↑
        </button>
        <button
          type="button"
          className={SMALL_BTN}
          aria-label="Move down"
          disabled={index === count - 1}
          onClick={() => onMove(todo.id, index + 1)}
        >
          ↓
        </button>
        {!todo.completed && (
          <button type="button" className={SMALL_BTN} onClick={() => onFocus(todo.id)} aria-pressed={focused}>
            {focused ? "focusing ◎" : "focus on this"}
          </button>
        )}
      </div>
    </div>
  );
}
