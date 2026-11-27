import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import GameSettings from "../Settings/GameSettings";
import BlockDrop from "./blocks/BlockDrop";
import { BLOCKS_OPTIONS_KEY, SNAKE_OPTIONS_KEY } from "./gameOptions";
import Snake from "./snake/Snake";

const snakeCells = () => screen.getByRole("application", { name: "Snake board" }).children.length;

describe("Settings > games options", () => {
  afterEach(() => localStorage.clear());

  it("snake board size and wrap apply to the open game", async () => {
    render(
      <>
        <GameSettings />
        <Snake random={() => 0} />
      </>,
    );
    expect(snakeCells()).toBe(16 * 16);
    await userEvent.click(within(screen.getByRole("radiogroup", { name: "Snake board size" })).getByRole("radio", { name: /small/ }));
    expect(snakeCells()).toBe(12 * 12);
    await userEvent.click(screen.getByRole("checkbox", { name: "walls wrap around" }));
    expect(JSON.parse(localStorage.getItem(SNAKE_OPTIONS_KEY)!)).toEqual({ size: "small", pace: "normal", wrap: true });
  });

  it("speed choices are saved per game", async () => {
    render(<GameSettings />);
    await userEvent.click(within(screen.getByRole("radiogroup", { name: "Snake speed" })).getByRole("radio", { name: "relaxed" }));
    await userEvent.click(within(screen.getByRole("radiogroup", { name: "Block Drop speed" })).getByRole("radio", { name: "fast" }));
    expect(JSON.parse(localStorage.getItem(SNAKE_OPTIONS_KEY)!).pace).toBe("relaxed");
    expect(JSON.parse(localStorage.getItem(BLOCKS_OPTIONS_KEY)!).pace).toBe("fast");
  });

  it("the landing outline can be turned off", async () => {
    render(
      <>
        <GameSettings />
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
