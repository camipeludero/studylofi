import { TodoItem } from "./TodoItem";
import type { TodoType } from "./todos";

type TodoListProps = {
  todos: TodoType[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, task: string) => void;
};

export function TodoList({ todos, onToggle, onRemove, onEdit }: TodoListProps) {
  return (
    <div className="min-h-0 flex-auto overflow-y-auto p-4">
      <ul>
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onRemove={onRemove} onEdit={onEdit} />
        ))}
      </ul>
    </div>
  );
}
