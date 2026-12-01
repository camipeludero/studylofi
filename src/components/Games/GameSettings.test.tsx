import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { BlocksSettings, SnakeSettings } from "../Settings/GameSettings";
import BlockDrop from "./blocks/BlockDrop";
import { BLOCKS_OPTIONS_KEY, SNAKE_OPTIONS_KEY } from "./gameOptions";
import Snake from "./snake/Snake";

/** Choose an option from a settings dropdown. */
async function pick(label: string, option: string | RegExp) {
  await userEvent.click(screen.getByRole("button", { name: label }));
  await userEvent.click(screen.getByRole("option", { name: option }));
}

const snakeCells = () => screen.getByRole("application", { name: "Snake board" }).children.length;

describe("game ⚙ settings", () => {
  afterEach(() => localStorage.clear());

  it("snake board size and wrap apply to the open game", async () => {
    render(
      <>
        <SnakeSettings />
        <Snake random={() => 0} />
      </>,
    );
    expect(snakeCells()).toBe(16 * 16);
    await pick("Snake board size", /small/);
    expect(snakeCells()).toBe(12 * 12);
    await userEvent.click(screen.getByRole("checkbox", { name: "walls wrap around" }));
    expect(JSON.parse(localStorage.getItem(SNAKE_OPTIONS_KEY)!)).toEqual({ size: "small", pace: "normal", wrap: true });
  });

  it("speed choices are saved per game", async () => {
    render(
      <>
        <SnakeSettings />
        <BlocksSettings />
      </>,
    );
    await pick("Snake speed", "relaxed");
    await pick("Block Drop speed", "fast");
    expect(JSON.parse(localStorage.getItem(SNAKE_OPTIONS_KEY)!).pace).toBe("relaxed");
    expect(JSON.parse(localStorage.getItem(BLOCKS_OPTIONS_KEY)!).pace).toBe("fast");
  });

  it("the landing outline can be turned off", async () => {
    render(
      <>
        <BlocksSettings />
        <BlockDrop random={() => 0} />
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    const dashed = () => document.querySelectorAll(".border-dashed").length;
    expect(dashed()).toBe(4);
    await userEvent.click(screen.getByRole("checkbox", { name: "show where pieces land" }));
    expect(dashed()).toBe(0);
    // toggling the outline keeps the current game going
    expect(screen.queryByRole("button", { name: "start" })).not.toBeInTheDocument();
  });
});
