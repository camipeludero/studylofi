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
    expect(screen.getByText("Nothing to do yet")).toBeInTheDocument();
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

  it("shows an empty state instead of congrats when there are no tasks", () => {
    localStorage.setItem(KEY, "[]");
    render(<Todo />);
    expect(screen.getByText("Nothing to do yet")).toBeInTheDocument();
    expect(screen.getByText("A fresh start ♥")).toBeInTheDocument();
    expect(screen.queryByText("Congrats! You nailed it today!")).not.toBeInTheDocument();
  });

  it("clear button is disabled until a task is completed", async () => {
    render(<Todo />);
    const clear = screen.getByLabelText("Clear completed tasks");
    expect(clear).toBeDisabled();
    await userEvent.click(screen.getByRole("checkbox"));
    expect(clear).toBeEnabled();
  });
});
