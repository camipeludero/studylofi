import { useState, type KeyboardEvent } from "react";
import "../css/Todo.css";
import CustomIcon from "../Basic/CustomIcon";
import Window from "../Basic/Window";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { TodoList } from "./TodoList";
import { addTodo, clearCompleted, removeTodo, toggleTodo, type TodoType } from "./todos";

// keep the original key so existing users keep their todos
const LS_KEY = "todoTodo.todos";
const DEMO_TASKS: TodoType[] = [{ id: "demo", task: "I'm a task!", completed: false }];

export default function Todo() {
  const [todos, setTodos] = useLocalStorage<TodoType[]>(LS_KEY, DEMO_TASKS);
  const [draft, setDraft] = useState("");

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

  return (
    <Window
      className="todo"
      title="things to do"
      footer={
        <div id="todosLeft">
          {todosLeft === 0 ? "Congrats! You nailed it today!" : `You can do it! Only ${todosLeft} more ♥`}
        </div>
      }
    >
      <TodoList
        todos={todos}
        onToggle={(id) => setTodos((prev) => toggleTodo(prev, id))}
        onRemove={(id) => setTodos((prev) => removeTodo(prev, id))}
      />
      <div className="todo-new">
        <textarea
          aria-label="New task"
          placeholder="New task..."
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="todo-btns">
          <button type="button" className="new-todo" aria-label="Add task" onClick={handleAdd}>
            <CustomIcon name="plus" color="#fff" />
          </button>
          <button
            type="button"
            className="delete-todo"
            aria-label="Clear completed tasks"
            onClick={() => setTodos(clearCompleted)}
          >
            <CustomIcon name="trash" />
          </button>
        </div>
      </div>
    </Window>
  );
}
