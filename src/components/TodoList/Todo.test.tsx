import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Todo from "./Todo";

const KEY = "todoTodo.todos";

describe("<Todo />", () => {
  it("shows the demo task for new users", () => {
    render(<Todo />);
    expect(screen.getByText("I'm a task!")).toBeInTheDocument();
  });

  it("keeps existing stored todos", () => {
    localStorage.setItem(KEY, JSON.stringify([{ id: "1", task: "saved", completed: false }]));
    render(<Todo />);
    expect(screen.getByText("saved")).toBeInTheDocument();
    expect(screen.queryByText("I'm a task!")).not.toBeInTheDocument();
  });

  it("adds with Enter, toggles, clears completed and persists", async () => {
    localStorage.setItem(KEY, "[]");
    const user = userEvent.setup();
    render(<Todo />);

    await user.type(screen.getByLabelText("New task"), "read docs{Enter}");
    expect(screen.getByText("read docs")).toBeInTheDocument();
    expect(screen.getByText("You can do it! Only 1 more ♥")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox"));
    expect(screen.getByText("Congrats! You nailed it today!")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Clear completed tasks"));
    expect(screen.queryByText("read docs")).not.toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBe("[]");
  });

  it("deletes a single todo", async () => {
    render(<Todo />);
    await userEvent.click(screen.getByLabelText(`Delete "I'm a task!"`));
    expect(screen.queryByText("I'm a task!")).not.toBeInTheDocument();
  });

  it("clear button shows an icon, not a placeholder", () => {
    render(<Todo />);
    expect(screen.getByLabelText("Clear completed tasks").querySelector("svg")).not.toBeNull();
  });
});
