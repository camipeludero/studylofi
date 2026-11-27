import { TodoItem, type TodoItemProps } from "./TodoItem";
import type { TodoType } from "./todos";

type TodoListProps = Omit<TodoItemProps, "todo" | "index" | "count" | "focused"> & {
  todos: TodoType[];
  focusedId: string | null;
};

export function TodoList({ todos, focusedId, ...handlers }: TodoListProps) {
  return (
    <div className="min-h-0 flex-auto overflow-y-auto p-4">
      <ul>
        {todos.map((todo, i) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            index={i}
            count={todos.length}
            focused={todo.id === focusedId}
            {...handlers}
          />
        ))}
      </ul>
    </div>
  );
}
