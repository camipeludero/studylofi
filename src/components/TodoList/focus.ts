import { earn, REWARDS } from "@/components/Games/pet/wallet";
import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { LISTS_KEY, updateTodos, type TodoListType } from "./lists";
import { toggleTodo } from "./todos";

/** The task picked with "focus on this", shown in the pomodoro. */
export const FOCUS_KEY = "studylofi.todo.focus";
export type Focus = { listId: string; todoId: string } | null;

export function parseFocus(raw: string | null): Focus {
  try {
    const f = raw ? (JSON.parse(raw) as Focus) : null;
    return f && typeof f.listId === "string" && typeof f.todoId === "string" ? f : null;
  } catch {
    return null;
  }
}

export function readLists(raw: string | null): TodoListType[] {
  try {
    const lists = raw ? (JSON.parse(raw) as unknown) : null;
    return Array.isArray(lists) ? (lists as TodoListType[]) : [];
  } catch {
    return [];
  }
}

/** The focused task if it still exists and isn't done. */
export function focusedTask(lists: TodoListType[], focus: Focus) {
  if (!focus) return null;
  const todo = lists.find((l) => l.id === focus.listId)?.todos.find((t) => t.id === focus.todoId);
  return todo && !todo.completed ? todo : null;
}

export const setFocus = (focus: Focus) => writeStorage(FOCUS_KEY, focus);

/** Check the focused task off from the pomodoro (same coins as in the list). */
export function completeFocused(focus: NonNullable<Focus>) {
  const lists = readStorage<TodoListType[]>(LISTS_KEY, []);
  writeStorage(
    LISTS_KEY,
    updateTodos(lists, focus.listId, (todos) => toggleTodo(todos, focus.todoId)),
  );
  earn(REWARDS.todo, `todo:${focus.todoId}`);
  setFocus(null);
}
