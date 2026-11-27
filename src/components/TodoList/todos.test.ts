import { describe, expect, it } from "vitest";
import { addTodo, clearCompleted, dueLabel, editTodo, moveTodo, removeTodo, setDue, toggleTodo, type TodoType } from "./todos";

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

  it("edits a task's text, trimming; blank keeps the old text", () => {
    const list = [{ id: "1", task: "a", completed: false }];
    expect(editTodo(list, "1", "  b  ")[0]!.task).toBe("b");
    expect(editTodo(list, "1", "   ")).toBe(list);
  });
});

describe("ordering and due dates", () => {
  const three = [
    { id: "a", task: "a", completed: false },
    { id: "b", task: "b", completed: false },
    { id: "c", task: "c", completed: false },
  ];

  it("moves a task, clamping to the ends", () => {
    expect(moveTodo(three, "c", 0).map((t) => t.id)).toEqual(["c", "a", "b"]);
    expect(moveTodo(three, "a", 1).map((t) => t.id)).toEqual(["b", "a", "c"]);
    expect(moveTodo(three, "a", 99).map((t) => t.id)).toEqual(["b", "c", "a"]);
    expect(moveTodo(three, "missing", 0)).toBe(three);
  });

  it("sets and clears a due date", () => {
    const withDue = setDue(three, "b", "2026-12-01");
    expect(withDue[1]).toEqual({ id: "b", task: "b", completed: false, due: "2026-12-01" });
    expect(setDue(withDue, "b", null)[1]).toEqual({ id: "b", task: "b", completed: false });
  });

  it("labels due dates relative to today", () => {
    const now = new Date(2026, 10, 27, 15);
    expect(dueLabel("2026-11-26", now)).toBe("overdue");
    expect(dueLabel("2026-11-27", now)).toBe("today");
    expect(dueLabel("2026-11-28", now)).toBe("tomorrow");
    expect(dueLabel("2026-12-24", now)).toMatch(/Dec|24/);
  });
});
