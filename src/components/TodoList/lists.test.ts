import { describe, expect, it } from "vitest";
import { addList, initialLists, LEGACY_KEY, nextName, removeList, renameList, updateTodos } from "./lists";

const two = () => addList(initialLists(), "b");

describe("todo lists", () => {
  it("first run gets a demo task; legacy todos migrate", () => {
    expect(initialLists()[0]!.todos[0]!.task).toBe("I'm a task!");
    localStorage.setItem(LEGACY_KEY, JSON.stringify([{ id: "1", task: "old", completed: true }]));
    expect(initialLists()[0]!.todos).toEqual([{ id: "1", task: "old", completed: true }]);
    localStorage.setItem(LEGACY_KEY, "{broken");
    expect(initialLists()[0]!.todos[0]!.task).toBe("I'm a task!");
  });

  it("names new lists with the next free number", () => {
    const lists = two();
    expect(lists[1]!.name).toBe("list 2");
    expect(nextName(renameList(lists, "today", "list 3"))).toBe("list 4");
  });

  it("renames with trimming, ignores blank names", () => {
    expect(renameList(two(), "b", "  work  ")[1]!.name).toBe("work");
    expect(renameList(two(), "b", "   ")[1]!.name).toBe("list 2");
  });

  it("never removes the last list", () => {
    expect(removeList(two(), "b")).toHaveLength(1);
    const one = initialLists();
    expect(removeList(one, "today")).toBe(one);
  });

  it("updates only the chosen list's todos", () => {
    const lists = updateTodos(two(), "b", () => [{ id: "x", task: "x", completed: false }]);
    expect(lists[1]!.todos).toHaveLength(1);
    expect(lists[0]!.todos[0]!.task).toBe("I'm a task!");
  });
});
