import { useState, type KeyboardEvent } from "react";
import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { earn, REWARDS } from "@/components/Games/pet/wallet";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useStoredRaw } from "@/hooks/useStoredValue";
import { FOCUS_KEY, parseFocus, setFocus } from "./focus";
import ListTabs from "./ListTabs";
import { ACTIVE_LIST_KEY, addList, initialLists, LISTS_KEY, removeList, renameList, updateTodos, type TodoListType } from "./lists";
import TodoMenu, { type MenuEntry } from "./TodoMenu";
import { TodoList } from "./TodoList";
import TodoProgress from "./TodoProgress";
import { addTodo, clearCompleted, editTodo, moveTodo, removeTodo, setDue, toggleTodo, type TodoType } from "./todos";

const SQUARE_BTN = "bevel-btn mr-0.5 flex size-8 items-center justify-center rounded-[2px]";
export const HIDE_PROGRESS_KEY = "studylofi.todo.hideProgress";

export default function Todo() {
  const [fallback] = useState(initialLists);
  const [lists, setLists] = useLocalStorage<TodoListType[]>(LISTS_KEY, fallback);
  const [activeStored, setActiveId] = useLocalStorage<string>(ACTIVE_LIST_KEY, fallback[0]!.id);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [hideProgress, setHideProgress] = useLocalStorage(HIDE_PROGRESS_KEY, false);

  const active = lists.find((l) => l.id === activeStored) ?? lists[0]!;
  const focusRaw = useStoredRaw(FOCUS_KEY);
  const focus = parseFocus(focusRaw);
  const focusedId = focus?.listId === active.id ? focus.todoId : null;
  const todos = active.todos;
  const setTodos = (fn: (todos: TodoType[]) => TodoType[]) => setLists((prev) => updateTodos(prev, active.id, fn));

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

  const newList = () => {
    const id = crypto.randomUUID();
    setLists((prev) => addList(prev, id));
    setActiveId(id);
    setEditingId(id);
  };

  const deleteList = () => {
    const rest = removeList(lists, active.id);
    setLists(rest);
    setActiveId(rest[0]!.id);
  };

  const todosLeft = todos.filter((t) => !t.completed).length;
  const footer =
    todos.length === 0
      ? "A fresh start ♥"
      : todosLeft === 0
        ? "Congrats! You nailed it today!"
        : `You can do it! Only ${todosLeft} more ♥`;

  const menu: MenuEntry[] = [
    { label: hideProgress ? "show progress" : "hide progress", onSelect: () => setHideProgress((h) => !h) },
    { label: "rename list", onSelect: () => setEditingId(active.id) },
    ...(todos.length ? [{ label: "delete all tasks", confirm: "sure? click to delete all", onSelect: () => setTodos(() => []) }] : []),
    ...(lists.length > 1 ? [{ label: "delete list", confirm: `sure? delete "${active.name}"`, onSelect: deleteList }] : []),
  ];

  return (
    <>
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-auto flex-col text-[clamp(0.875rem,1.6cqmin,1.25rem)]">
        <ListTabs
          lists={lists}
          activeId={active.id}
          editingId={editingId}
          onSelect={setActiveId}
          onAdd={newList}
          onEdit={setEditingId}
          onRename={(id, name) => {
            setLists((prev) => renameList(prev, id, name));
            setEditingId(null);
          }}
        />
        <div role="tabpanel" aria-label={active.name} className="flex min-h-0 flex-auto flex-col">
          {todos.length === 0 ? (
            // fills the space, so the new-task box sits at the bottom (also when maximized)
            <div className="flex flex-auto flex-col items-center justify-center gap-1 px-4 pt-6 pb-4 text-center">
              <p className="font-bold">Nothing to do yet</p>
              <p className="text-xs opacity-70">Add your first task below</p>
            </div>
          ) : (
            <TodoList
              todos={todos}
              onToggle={(id) => {
                if (todos.find((t) => t.id === id)?.completed === false) earn(REWARDS.todo, `todo:${id}`);
                setTodos((prev) => toggleTodo(prev, id));
              }}
              onRemove={(id) => setTodos((prev) => removeTodo(prev, id))}
              onEdit={(id, task) => setTodos((prev) => editTodo(prev, id, task))}
              onMove={(id, to) => setTodos((prev) => moveTodo(prev, id, to))}
              onDue={(id, due) => setTodos((prev) => setDue(prev, id, due))}
              onFocus={(id) => setFocus(focusedId === id ? null : { listId: active.id, todoId: id })}
              focusedId={focusedId}
            />
          )}
          <div className="flex items-center gap-2 px-4 pt-1 text-xs text-ink">
            {todos.length > 0 && !hideProgress && <TodoProgress done={todos.length - todosLeft} total={todos.length} />}
            <TodoMenu entries={menu} />
          </div>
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
      </div>
      <WindowFooter>{footer}</WindowFooter>
    </>
  );
}
