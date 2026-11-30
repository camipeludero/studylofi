import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_WALLET, REWARDS, WALLET_KEY } from "@/components/Games/pet/wallet";
import HabitSettings from "@/components/Settings/HabitSettings";
import { cleanHabits, HABITS_KEY, type Habit } from "./habitLogic";
import Habits from "./Habits";

// Monday 2026-11-30, noon
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 30, 12));
});
afterEach(() => vi.useRealTimers());

const stored = () => cleanHabits(JSON.parse(localStorage.getItem(HABITS_KEY) ?? "[]"));
const coins = () => (JSON.parse(localStorage.getItem(WALLET_KEY) ?? "null")?.coins as number | undefined) ?? EMPTY_WALLET.coins;
const seed = (...habits: Partial<Habit>[]) =>
  localStorage.setItem(
    HABITS_KEY,
    JSON.stringify(habits.map((h, i) => ({ id: `h${i}`, name: `habit ${i}`, days: [], start: "2026-11-01", order: i, t: 1, ticks: {}, ...h }))),
  );

describe("<Habits />", () => {
  it("points to Settings when empty; no add field in the window", () => {
    render(<Habits />);
    expect(screen.getByText("No habits yet")).toBeInTheDocument();
    expect(screen.getByText("Add them in Settings > habits")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("shows today's progress below the habits", () => {
    seed({ name: "water", ticks: { "2026-11-30": { done: true, t: 1 } } }, { name: "read" });
    render(<Habits />);
    const bar = screen.getByRole("progressbar", { name: "Habits done today" });
    expect(bar).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByRole("list", { name: "Today" }).compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("ticks today, pays coins once, and a bonus when all are done", async () => {
    seed({ name: "water" }, { name: "read" });
    render(<Habits />);
    const start = coins();
    expect(screen.getByText("2 to go today")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: /water/ }));
    expect(coins()).toBe(start + REWARDS.habit);
    await userEvent.click(screen.getByRole("checkbox", { name: /water/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /water/ }));
    expect(coins()).toBe(start + REWARDS.habit);

    await userEvent.click(screen.getByRole("checkbox", { name: /read/ }));
    expect(screen.getByText("All done today ♥")).toBeInTheDocument();
    expect(coins()).toBe(start + 2 * REWARDS.habit + REWARDS.allHabits);
    expect(stored()[1]!.ticks["2026-11-30"]).toMatchObject({ done: true });
  });

  it("shows this week Monday first; fixes past days, not future ones; shows the streak", async () => {
    vi.setSystemTime(new Date(2026, 11, 3, 12)); // Thursday
    seed({ name: "water", ticks: { "2026-12-01": { done: true, t: 1 } } });
    render(<Habits />);
    const week = screen.getByRole("group", { name: "water, this week" });
    const days = within(week).getAllByRole("button");
    expect(days.map((d) => d.textContent)).toEqual(["M", "T", "W", "T", "F", "S", "S"]);
    expect(days[0]).toHaveAccessibleName("Mon 11-30");
    expect(days[0]).toBeEnabled();
    expect(days[4]).toBeDisabled(); // Friday, still ahead

    await userEvent.click(within(week).getByRole("button", { name: "Wed 12-02" }));
    expect(within(week).getByRole("button", { name: "Wed 12-02" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2d streak")).toBeInTheDocument();
  });

  it("a habit added today can log earlier days this week", async () => {
    vi.setSystemTime(new Date(2026, 11, 3, 12)); // Thursday
    seed({ name: "steps", start: "2026-12-03" });
    render(<Habits />);
    const monday = within(screen.getByRole("group", { name: "steps, this week" })).getByRole("button", { name: "Mon 11-30" });
    expect(monday).toBeEnabled();
    await userEvent.click(monday);
    expect(stored()[0]!.start).toBe("2026-11-30");
  });

  it("habits not due today sit apart, without a checkbox", () => {
    seed({ name: "gym", days: [2, 4] }, { name: "water" });
    render(<Habits />);
    const notToday = screen.getByRole("list", { name: "Not today" });
    expect(within(notToday).getByText("gym")).toBeInTheDocument();
    expect(within(notToday).queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByText("1 to go today")).toBeInTheDocument();
  });

  it("archived and deleted habits are hidden", () => {
    seed({ name: "old", archived: true }, { name: "gone", deleted: true });
    render(<Habits />);
    expect(screen.queryByText("old")).not.toBeInTheDocument();
    expect(screen.queryByText("gone")).not.toBeInTheDocument();
  });
});

describe("<HabitSettings />", () => {
  it("renames, picks weekdays, reorders, archives and deletes", async () => {
    seed({ name: "water" }, { name: "read" });
    render(
      <>
        <HabitSettings />
        <Habits />
      </>,
    );

    const name = screen.getByLabelText('Name of "water"');
    await userEvent.clear(name);
    await userEvent.type(name, "tea{Enter}");
    expect(stored()[0]!.name).toBe("tea");

    // every day → drop Monday (today) → it moves to "not today" in the window
    await userEvent.click(within(screen.getByRole("group", { name: 'Days for "tea"' })).getByRole("button", { name: "Monday" }));
    expect(stored()[0]!.days).toEqual([0, 2, 3, 4, 5, 6]);
    expect(within(screen.getByRole("list", { name: "Not today" })).getByText("tea")).toBeInTheDocument();

    // keyboard on the grip (drag and drop is covered below)
    screen.getByRole("button", { name: 'Reorder "read" (drag, or arrow keys)' }).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(within(screen.getByRole("list", { name: "Habits" })).getAllByRole("textbox")[0]).toHaveValue("read");

    const item = (n: string) => screen.getByLabelText(`Name of "${n}"`).closest("li")!;
    await userEvent.click(within(item("tea")).getByRole("button", { name: "archive" }));
    expect(stored().find((h) => h.name === "tea")!.archived).toBe(true);

    await userEvent.click(within(item("read")).getByRole("button", { name: "delete" }));
    await userEvent.click(within(item("read")).getByRole("button", { name: "sure? click to delete" }));
    expect(screen.queryByLabelText('Name of "read"')).not.toBeInTheDocument();
    expect(stored().find((h) => h.name === "read")!.deleted).toBe(true);
  });

  it("suggests habits when empty and adds one in a click", async () => {
    render(<HabitSettings />);
    await userEvent.click(screen.getByRole("button", { name: "+ drink water" }));
    expect(stored()[0]).toMatchObject({ name: "drink water", start: "2026-11-30" });
  });

  it("reorders by dragging a habit onto another", () => {
    seed({ name: "a" }, { name: "b" }, { name: "c" });
    render(<HabitSettings />);
    const data = new Map<string, string>();
    const dataTransfer = {
      setData: (k: string, v: string) => data.set(k, v),
      getData: (k: string) => data.get(k) ?? "",
      get types() {
        return [...data.keys()];
      },
      effectAllowed: "",
    };
    fireEvent.dragStart(screen.getByRole("button", { name: 'Reorder "c" (drag, or arrow keys)' }), { dataTransfer });
    const target = screen.getByLabelText('Name of "a"').closest("li")!;
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });
    expect(within(screen.getByRole("list", { name: "Habits" })).getAllByRole("textbox").map((i) => (i as HTMLInputElement).value)).toEqual(["c", "a", "b"]);
  });

  it("adds a habit", async () => {
    render(<HabitSettings />);
    await userEvent.type(screen.getByLabelText("Add a habit"), "stretch{Enter}");
    expect(stored()[0]).toMatchObject({ name: "stretch" });
  });
});
