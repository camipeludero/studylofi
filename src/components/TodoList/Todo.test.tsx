import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Todo, { HIDE_PROGRESS_KEY } from "./Todo";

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

  describe("progress", () => {
    const seed = () =>
      localStorage.setItem(
        KEY,
        JSON.stringify([
          { id: "1", task: "a", completed: true },
          { id: "2", task: "b", completed: false },
          { id: "3", task: "c", completed: false },
        ]),
      );

    it("shows done / total", async () => {
      seed();
      render(<Todo />);
      const bar = screen.getByRole("progressbar", { name: "Tasks done" });
      expect(bar).toHaveAttribute("aria-valuenow", "1");
      expect(bar).toHaveAttribute("aria-valuemax", "3");
      expect(screen.getByText("1/3")).toBeInTheDocument();
      await userEvent.click(screen.getAllByRole("checkbox")[1]!);
      expect(screen.getByText("2/3")).toBeInTheDocument();
    });

    it("is hidden with no tasks", () => {
      localStorage.setItem(KEY, "[]");
      render(<Todo />);
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("Todo options")).not.toBeInTheDocument();
    });

    it("can be hidden and shown again, remembered", async () => {
      seed();
      const { unmount } = render(<Todo />);
      await userEvent.click(screen.getByLabelText("Todo options"));
      await userEvent.click(screen.getByRole("menuitem", { name: "hide progress" }));
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
      expect(localStorage.getItem(HIDE_PROGRESS_KEY)).toBe("true");
      unmount();

      render(<Todo />);
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
      await userEvent.click(screen.getByLabelText("Todo options"));
      await userEvent.click(screen.getByRole("menuitem", { name: "show progress" }));
      expect(screen.getByRole("progressbar")).toBeInTheDocument();
    });

    it("delete all needs a second click to confirm", async () => {
      seed();
      render(<Todo />);
      await userEvent.click(screen.getByLabelText("Todo options"));
      await userEvent.click(screen.getByRole("menuitem", { name: "delete all tasks" }));
      expect(screen.getByText("a")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("menuitem", { name: /sure\? click to delete all/ }));
      expect(screen.getByText("Nothing to do yet")).toBeInTheDocument();
      expect(localStorage.getItem(KEY)).toBe("[]");
    });

    it("Escape closes the menu without changes", async () => {
      seed();
      render(<Todo />);
      await userEvent.click(screen.getByLabelText("Todo options"));
      await userEvent.keyboard("{Escape}");
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });
});
