import { useState, type KeyboardEvent } from "react";
import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { TodoList } from "./TodoList";
import TodoProgress from "./TodoProgress";
import { addTodo, clearCompleted, removeTodo, toggleTodo, type TodoType } from "./todos";

// keep the original key so existing users keep their todos
const LS_KEY = "todoTodo.todos";
const SQUARE_BTN = "bevel-btn mr-0.5 flex size-8 items-center justify-center rounded-[2px]";
const DEMO_TASKS: TodoType[] = [{ id: "demo", task: "I'm a task!", completed: false }];
export const HIDE_PROGRESS_KEY = "studylofi.todo.hideProgress";

export default function Todo() {
  const [todos, setTodos] = useLocalStorage<TodoType[]>(LS_KEY, DEMO_TASKS);
  const [draft, setDraft] = useState("");
  const [hideProgress, setHideProgress] = useLocalStorage(HIDE_PROGRESS_KEY, false);

  const handleAdd = () => {
    setTodos((prev) => addTodo(prev, draft));
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAdd();
    }
  };

  const todosLeft = todos.filter((t) => !t.completed).length;
  const footer =
    todos.length === 0
      ? "A fresh start ♥"
      : todosLeft === 0
        ? "Congrats! You nailed it today!"
        : `You can do it! Only ${todosLeft} more ♥`;

  return (
    <>
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-auto flex-col text-[clamp(0.875rem,1.6cqi,1.25rem)]">
        {todos.length === 0 ? (
          <div className="flex flex-col items-center gap-1 px-4 pt-6 pb-4 text-center">
            <p className="font-bold">Nothing to do yet</p>
            <p className="text-xs opacity-70">Add your first task below</p>
          </div>
        ) : (
          <TodoList
            todos={todos}
            onToggle={(id) => setTodos((prev) => toggleTodo(prev, id))}
            onRemove={(id) => setTodos((prev) => removeTodo(prev, id))}
          />
        )}
        {todos.length > 0 && (
          <TodoProgress
            done={todos.length - todosLeft}
            total={todos.length}
            hidden={hideProgress}
            onToggleHidden={() => setHideProgress((h) => !h)}
            onDeleteAll={() => setTodos([])}
          />
        )}
        <div className="flex justify-between p-2">
          <textarea
            className="field mr-1 w-[90%] resize-y border-2 border-primary bg-surface px-4 py-2 text-ink placeholder:text-primary focus:outline-2 focus:outline-border"
            aria-label="New task"
            placeholder="New task..."
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div>
            <button type="button" className={`mb-1 bg-primary ${SQUARE_BTN}`} aria-label="Add task" onClick={handleAdd}>
              <CustomIcon name="plus" color="var(--color-surface)" />
            </button>
            <button
              type="button"
              className={`border-2 border-primary bg-surface disabled:opacity-40 ${SQUARE_BTN}`}
              aria-label="Clear completed tasks"
              title="Clear completed tasks"
              disabled={todosLeft === todos.length}
              onClick={() => setTodos(clearCompleted)}
            >
              <CustomIcon name="trash" />
            </button>
          </div>
        </div>
      </div>
      <WindowFooter>{footer}</WindowFooter>
    </>
  );
}
