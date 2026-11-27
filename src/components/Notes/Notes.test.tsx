import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import Notes from "./Notes";
import { NOTES_KEY } from "./noteLogic";

const saved = () => JSON.parse(localStorage.getItem(NOTES_KEY) ?? "[]");

afterEach(() => localStorage.clear());

describe("<Notes />", () => {
  it("starts empty and adds a note you can type in", async () => {
    render(<Notes />);
    expect(screen.getByText(/No notes yet/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "+ new note" }));
    await userEvent.type(screen.getByLabelText("Note 1"), "call mom");
    expect(saved()[0].text).toBe("call mom");
    expect(screen.getByText("1 note")).toBeInTheDocument();
  });

  it("changes a note's color and deletes it", async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify([{ id: "a", text: "hi", color: "butter" }]));
    render(<Notes />);
    await userEvent.click(screen.getByRole("radio", { name: "mint" }));
    expect(saved()[0].color).toBe("mint");
    expect(screen.getByRole("radio", { name: "mint" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("button", { name: "Delete note 1" }));
    expect(saved()).toEqual([]);
  });
});
