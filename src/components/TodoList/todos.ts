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
