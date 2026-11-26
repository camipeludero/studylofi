import CustomIcon from "../Basic/CustomIcon";
import type { TodoType } from "./todos";

const INDICATOR = [
  "check-box absolute top-0.5 left-0 size-5 rounded-[2px] border-2 border-primary bg-surface",
  "group-hover:bg-highlight peer-focus-visible:bg-highlight peer-checked:bg-surface!",
  "after:absolute after:top-0 after:left-[5px] after:box-content after:hidden after:h-3 after:w-1 after:rotate-45",
  "after:border-0 after:border-r-2 after:border-b-2 after:border-solid after:border-primary peer-checked:after:block",
].join(" ");

type TodoItemProps = {
  todo: TodoType;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
};

export function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  const { id, task, completed } = todo;
  return (
    <li className="flex items-start justify-between gap-2">
      <label className="group relative mb-2 flex flex-1 cursor-pointer pt-0.5 pl-8">
        <input className="peer absolute -z-10 opacity-0" type="checkbox" checked={completed} onChange={() => onToggle(id)} />
        <p className="text-ink peer-checked:text-muted peer-checked:line-through">{task}</p>
        <div className={INDICATOR}></div>
      </label>
      <button type="button" className="flex size-6 shrink-0 items-center justify-center opacity-40 hover:opacity-100 focus-visible:opacity-100" aria-label={`Delete "${task}"`} onClick={() => onRemove(id)}>
        <CustomIcon name="close" />
      </button>
    </li>
  );
}
