import CustomIcon from "../Basic/CustomIcon";
import type { TodoType } from "./todos";

type TodoItemProps = {
  todo: TodoType;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
};

export function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  const { id, task, completed } = todo;
  return (
    <li className="todo-item">
      <label className="control control-checkbox">
        <input type="checkbox" checked={completed} onChange={() => onToggle(id)} />
        <p>{task}</p>
        <div className="control_indicator"></div>
      </label>
      <button type="button" className="remove-todo" aria-label={`Delete "${task}"`} onClick={() => onRemove(id)}>
        <CustomIcon name="close" />
      </button>
    </li>
  );
}
