export type TodoType = {
  id: string;
  task: string;
  completed: boolean;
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
