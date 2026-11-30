import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EMPTY_WALLET, WALLET_KEY } from "@/components/Games/pet/wallet";
import { LISTS_KEY } from "./lists";
import Pomodoro from "@/components/Pomodoro/Pomodoro";
import { PomodoroProvider } from "@/components/Pomodoro/PomodoroContext";
import { FOCUS_KEY } from "./focus";
import Todo, { HIDE_PROGRESS_KEY } from "./Todo";

const KEY = "todoTodo.todos";
const storedTodos = () => JSON.parse(localStorage.getItem(LISTS_KEY)!)[0].todos;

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
    expect(storedTodos()).toEqual([]);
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
      // the options menu stays for list actions
      expect(screen.getByLabelText("Todo options")).toBeInTheDocument();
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
      expect(storedTodos()).toEqual([]);
    });

    it("Escape closes the menu without changes", async () => {
      seed();
      render(<Todo />);
      await userEvent.click(screen.getByLabelText("Todo options"));
      await userEvent.keyboard("{Escape}");
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  describe("lists", () => {
    const tabs = () => screen.getAllByRole("tab").map((t) => t.textContent);

    it("starts with a 'today' list holding the old todos", () => {
      localStorage.setItem(KEY, JSON.stringify([{ id: "1", task: "saved", completed: false }]));
      render(<Todo />);
      expect(tabs()).toEqual(["today"]);
      expect(screen.getByRole("tab", { name: "today" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("saved")).toBeInTheDocument();
    });

    it("adds a list, names it, and keeps tasks separate per list", async () => {
      const user = userEvent.setup();
      render(<Todo />);
      await user.click(screen.getByLabelText("New list"));
      const name = screen.getByLabelText("List name");
      expect(name).toHaveFocus();
      await user.keyboard("groceries{Enter}");
      expect(tabs()).toEqual(["today", "groceries"]);
      expect(screen.getByRole("tab", { name: "groceries" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("Nothing to do yet")).toBeInTheDocument();

      await user.type(screen.getByLabelText("New task"), "milk{Enter}");
      await user.click(screen.getByRole("tab", { name: "today" }));
      expect(screen.getByText("I'm a task!")).toBeInTheDocument();
      expect(screen.queryByText("milk")).not.toBeInTheDocument();
      await user.click(screen.getByRole("tab", { name: "groceries" }));
      expect(screen.getByText("milk")).toBeInTheDocument();
    });

    it("renames with a double-click; Escape cancels; empty names are ignored", async () => {
      const user = userEvent.setup();
      render(<Todo />);
      await user.dblClick(screen.getByRole("tab", { name: "today" }));
      await user.keyboard("{Escape}");
      expect(tabs()).toEqual(["today"]);

      await user.dblClick(screen.getByRole("tab", { name: "today" }));
      await user.clear(screen.getByLabelText("List name"));
      await user.keyboard("{Enter}");
      expect(tabs()).toEqual(["today"]);

      await user.click(screen.getByLabelText("Todo options"));
      await user.click(screen.getByRole("menuitem", { name: "rename list" }));
      await user.keyboard("work{Enter}");
      expect(tabs()).toEqual(["work"]);
    });

    it("deletes a list after confirming; the last list can't be deleted", async () => {
      const user = userEvent.setup();
      render(<Todo />);
      await user.click(screen.getByLabelText("Todo options"));
      expect(screen.queryByRole("menuitem", { name: "delete list" })).not.toBeInTheDocument();
      await user.keyboard("{Escape}");

      await user.click(screen.getByLabelText("New list"));
      await user.keyboard("{Enter}");
      expect(tabs()).toEqual(["today", "list 2"]);
      await user.click(screen.getByLabelText("Todo options"));
      await user.click(screen.getByRole("menuitem", { name: "delete list" }));
      expect(tabs()).toHaveLength(2);
      await user.click(screen.getByRole("menuitem", { name: 'sure? delete "list 2"' }));
      expect(tabs()).toEqual(["today"]);
      expect(screen.getByRole("tab", { name: "today" })).toHaveAttribute("aria-selected", "true");
    });

    it("remembers lists and the open list", async () => {
      const user = userEvent.setup();
      const { unmount } = render(<Todo />);
      await user.click(screen.getByLabelText("New list"));
      await user.keyboard("later{Enter}");
      unmount();
      render(<Todo />);
      expect(tabs()).toEqual(["today", "later"]);
      expect(screen.getByRole("tab", { name: "later" })).toHaveAttribute("aria-selected", "true");
    });
  });

  it("finishing a task pays the pet 2 coins, once per task", async () => {
    render(<Todo />);
    const box = screen.getByRole("checkbox");
    await userEvent.click(box);
    await userEvent.click(box);
    await userEvent.click(box);
    expect(JSON.parse(localStorage.getItem(WALLET_KEY)!).coins).toBe(EMPTY_WALLET.coins + 2);
  });

  describe("editing", () => {
    it("the pencil edits a task; Enter saves and it's remembered", async () => {
      const user = userEvent.setup();
      render(<Todo />);
      await user.click(screen.getByLabelText(`Edit "I'm a task!"`));
      const field = screen.getByLabelText("Edit task");
      expect(field).toHaveFocus();
      await user.clear(field);
      await user.keyboard("water the plants{Enter}");
      expect(screen.getByText("water the plants")).toBeInTheDocument();
      expect(storedTodos()[0].task).toBe("water the plants");
    });

    it("double-clicking the text edits too; Escape cancels", async () => {
      const user = userEvent.setup();
      render(<Todo />);
      await user.dblClick(screen.getByText("I'm a task!"));
      await user.keyboard("{Control>}a{/Control}nope{Escape}");
      expect(screen.getByText("I'm a task!")).toBeInTheDocument();
      expect(screen.queryByLabelText("Edit task")).not.toBeInTheDocument();
    });

    it("clicking away saves; a blank edit keeps the old text", async () => {
      const user = userEvent.setup();
      render(<Todo />);
      await user.click(screen.getByLabelText(`Edit "I'm a task!"`));
      await user.clear(screen.getByLabelText("Edit task"));
      await user.click(document.body);
      expect(screen.getByText("I'm a task!")).toBeInTheDocument();

      await user.click(screen.getByLabelText(`Edit "I'm a task!"`));
      await user.clear(screen.getByLabelText("Edit task"));
      await user.type(screen.getByLabelText("Edit task"), "renamed");
      await user.click(document.body);
      expect(screen.getByText("renamed")).toBeInTheDocument();
    });
  });

  describe("order, due dates and focus", () => {
    const seed = () =>
      localStorage.setItem(
        KEY,
        JSON.stringify([
          { id: "a", task: "first", completed: false },
          { id: "b", task: "second", completed: false },
        ]),
      );

    it("move up / down reorders tasks and remembers it", async () => {
      seed();
      const user = userEvent.setup();
      render(<Todo />);
      await user.click(screen.getByLabelText('Edit "second"'));
      expect(screen.getByRole("button", { name: "Move down" })).toBeDisabled();
      await user.click(screen.getByRole("button", { name: "Move up" }));
      expect(storedTodos().map((t: { id: string }) => t.id)).toEqual(["b", "a"]);
      // the editor stays open on the moved task, so you can keep moving it
      expect(within(screen.getAllByRole("listitem")[0]!).getByLabelText("Edit task")).toHaveValue("second");
      expect(screen.getByRole("button", { name: "Move up" })).toBeDisabled();
    });

    it("dragging a task onto another moves it there", () => {
      seed();
      render(<Todo />);
      const [first, second] = screen.getAllByRole("listitem");
      const data = new Map<string, string>();
      const dataTransfer = {
        setData: (t: string, v: string) => data.set(t, v),
        getData: (t: string) => data.get(t) ?? "",
        get types() {
          return [...data.keys()];
        },
        effectAllowed: "",
      };
      fireEvent.dragStart(second!, { dataTransfer });
      fireEvent.dragOver(first!, { dataTransfer });
      fireEvent.drop(first!, { dataTransfer });
      expect(storedTodos().map((t: { id: string }) => t.id)).toEqual(["b", "a"]);
    });

    it("a due date shows next to the task", async () => {
      seed();
      const user = userEvent.setup();
      render(<Todo />);
      await user.click(screen.getByLabelText('Edit "first"'));
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      fireEvent.change(screen.getByLabelText("Due date"), { target: { value: today } });
      await user.keyboard("{Enter}");
      expect(storedTodos()[0].due).toBe(today);
      expect(within(screen.getAllByRole("listitem")[0]!).getByText("today")).toBeInTheDocument();
    });

    it("focus on this shows the task in the pomodoro; done there checks it off", async () => {
      seed();
      const user = userEvent.setup();
      render(
        <>
          <Todo />
          <Pomodoro />
        </>,
        { wrapper: PomodoroProvider },
      );
      await user.click(screen.getByLabelText('Edit "second"'));
      await user.click(screen.getByRole("button", { name: "focus on this" }));
      await user.keyboard("{Escape}");
      expect(screen.getByRole("group", { name: "Focus task" })).toHaveTextContent("second");
      expect(screen.getByLabelText("focusing on this")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: 'Mark "second" done' }));
      expect(storedTodos()[1].completed).toBe(true);
      expect(screen.queryByRole("group", { name: "Focus task" })).not.toBeInTheDocument();
      expect(localStorage.getItem(FOCUS_KEY)).toBe("null");
    });
  });
});
