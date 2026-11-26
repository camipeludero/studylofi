import { describe, expect, it } from "vitest";
import { addTodo, clearCompleted, removeTodo, toggleTodo, type TodoType } from "./todos";

const a: TodoType = { id: "a", task: "A", completed: false };
const b: TodoType = { id: "b", task: "B", completed: true };

describe("todos", () => {
  it("adds a trimmed task with a unique id", () => {
    const [first, second] = addTodo(addTodo([], " read "), "write");
    expect(first?.task).toBe("read");
    expect(first?.completed).toBe(false);
    expect(first?.id).not.toBe(second?.id);
  });

  it("ignores blank tasks", () => {
    const list = [a];
    expect(addTodo(list, "   \n")).toBe(list);
  });

  it("toggles without mutating the original", () => {
    const list = [a, b];
    const next = toggleTodo(list, "a");
    expect(next[0]?.completed).toBe(true);
    expect(a.completed).toBe(false);
  });

  it("removes one todo", () => {
    expect(removeTodo([a, b], "a")).toEqual([b]);
  });

  it("clears completed todos", () => {
    expect(clearCompleted([a, b])).toEqual([a]);
  });
});
