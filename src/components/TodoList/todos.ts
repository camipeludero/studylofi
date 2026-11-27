export type TodoType = {
  id: string;
  task: string;
  completed: boolean;
  /** due date, YYYY-MM-DD */
  due?: string;
};

export const addTodo = (todos: TodoType[], task: string): TodoType[] => {
  const trimmed = task.trim();
  return trimmed ? [...todos, { id: crypto.randomUUID(), task: trimmed, completed: false }] : todos;
};

export const toggleTodo = (todos: TodoType[], id: string) =>
  todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));

export const removeTodo = (todos: TodoType[], id: string) => todos.filter((t) => t.id !== id);

export const clearCompleted = (todos: TodoType[]) => todos.filter((t) => !t.completed);

/** Rename a task; blank text keeps the old one. */
export const editTodo = (todos: TodoType[], id: string, task: string) => {
  const trimmed = task.trim();
  return trimmed ? todos.map((t) => (t.id === id ? { ...t, task: trimmed } : t)) : todos;
};

/** Move a task to another position (drag, or the up/down buttons). */
export function moveTodo(todos: TodoType[], id: string, to: number) {
  const from = todos.findIndex((t) => t.id === id);
  if (from < 0) return todos;
  const target = Math.max(0, Math.min(todos.length - 1, to));
  if (target === from) return todos;
  const next = todos.filter((t) => t.id !== id);
  next.splice(target, 0, todos[from]!);
  return next;
}

/** Set or clear (null) a task's due date. */
export const setDue = (todos: TodoType[], id: string, due: string | null) =>
  todos.map((t) => {
    if (t.id !== id) return t;
    const next = { ...t, due: due ?? undefined };
    if (!due) delete next.due;
    return next;
  });

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** "overdue" · "today" · "tomorrow" · "Nov 30" */
export function dueLabel(due: string, now = new Date()) {
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  if (due < today) return "overdue";
  if (due === today) return "today";
  if (due === tomorrow) return "tomorrow";
  const [y, m, d] = due.split("-").map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
