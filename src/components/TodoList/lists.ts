import type { TodoType } from "./todos";

export type TodoListType = { id: string; name: string; todos: TodoType[] };

export const LISTS_KEY = "studylofi.todo.lists";
export const ACTIVE_LIST_KEY = "studylofi.todo.activeList";
/** single-list storage from before lists existed; migrated into the first list */
export const LEGACY_KEY = "todoTodo.todos";
const DEMO_TASKS: TodoType[] = [{ id: "demo", task: "I'm a task!", completed: false }];

/** First run: today's list, holding any todos saved before lists existed. */
export function initialLists(): TodoListType[] {
  let todos = DEMO_TASKS;
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (raw) todos = JSON.parse(raw) as TodoType[];
  } catch {
    // unreadable legacy data: start fresh
  }
  return [{ id: "today", name: "today", todos: Array.isArray(todos) ? todos : [] }];
}

export const MAX_NAME = 24;
const clean = (name: string) => name.trim().slice(0, MAX_NAME);

/** "list 2", "list 3"… whichever number is free */
export function nextName(lists: TodoListType[]) {
  const names = new Set(lists.map((l) => l.name));
  let n = lists.length + 1;
  while (names.has(`list ${n}`)) n++;
  return `list ${n}`;
}

export const addList = (lists: TodoListType[], id: string): TodoListType[] => [...lists, { id, name: nextName(lists), todos: [] }];

export const renameList = (lists: TodoListType[], id: string, name: string) =>
  clean(name) ? lists.map((l) => (l.id === id ? { ...l, name: clean(name) } : l)) : lists;

/** the last list can't be removed */
export const removeList = (lists: TodoListType[], id: string) => (lists.length > 1 ? lists.filter((l) => l.id !== id) : lists);

export const updateTodos = (lists: TodoListType[], id: string, fn: (todos: TodoType[]) => TodoType[]) =>
  lists.map((l) => (l.id === id ? { ...l, todos: fn(l.todos) } : l));
