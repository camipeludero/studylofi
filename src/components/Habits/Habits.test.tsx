import { render, screen, within } from "@testing-library/react";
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
  it("suggests habits when empty and adds one in a click", async () => {
    render(<Habits />);
    expect(screen.getByText("No habits yet")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "+ drink water" }));
    expect(screen.getByText("drink water")).toBeInTheDocument();
    expect(stored()[0]).toMatchObject({ name: "drink water", start: "2026-11-30" });
  });

  it("adds a habit from the field", async () => {
    render(<Habits />);
    await userEvent.type(screen.getByLabelText("New habit"), "journal{Enter}");
    expect(screen.getByText("journal")).toBeInTheDocument();
    expect(screen.getByLabelText("New habit")).toHaveValue("");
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

  it("fixes a past day up to 6 days back and shows the streak", async () => {
    seed({ name: "water", ticks: { "2026-11-28": { done: true, t: 1 } } });
    render(<Habits />);
    const week = screen.getByRole("group", { name: "water, last 7 days" });
    const days = within(week).getAllByRole("button");
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveAccessibleName("Tue 11-24");
    expect(days[0]).toBeEnabled();

    await userEvent.click(within(week).getByRole("button", { name: "Sun 11-29" }));
    expect(within(week).getByRole("button", { name: "Sun 11-29" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2d streak")).toBeInTheDocument();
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

    await userEvent.click(screen.getByRole("button", { name: 'Move "read" up' }));
    expect(within(screen.getByRole("list", { name: "Habits" })).getAllByRole("textbox")[0]).toHaveValue("read");

    const item = (n: string) => screen.getByLabelText(`Name of "${n}"`).closest("li")!;
    await userEvent.click(within(item("tea")).getByRole("button", { name: "archive" }));
    expect(stored().find((h) => h.name === "tea")!.archived).toBe(true);

    await userEvent.click(within(item("read")).getByRole("button", { name: "delete" }));
    await userEvent.click(within(item("read")).getByRole("button", { name: "sure? click to delete" }));
    expect(screen.queryByLabelText('Name of "read"')).not.toBeInTheDocument();
    expect(stored().find((h) => h.name === "read")!.deleted).toBe(true);
  });

  it("adds a habit", async () => {
    render(<HabitSettings />);
    await userEvent.type(screen.getByLabelText("Add a habit"), "stretch{Enter}");
    expect(stored()[0]).toMatchObject({ name: "stretch" });
  });
});
