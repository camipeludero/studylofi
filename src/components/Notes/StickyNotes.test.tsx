import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { NOTES_KEY } from "./noteLogic";

vi.mock("@/components/Player/youtube", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/Player/youtube")>()),
  loadYouTubeApi: () => new Promise(() => {}),
}));

const saved = () => JSON.parse(localStorage.getItem(NOTES_KEY) ?? "[]");
const addFromStart = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Widgets/ }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Sticky Note" }));
};

afterEach(() => localStorage.clear());

describe("sticky notes", () => {
  it("Start > Widgets > Sticky Note puts a note on the desktop (not a window)", async () => {
    render(<App />);
    await addFromStart();
    expect(screen.getByRole("group", { name: "Sticky note 1" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /notes/ })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Note 1"), "call mom");
    expect(saved()[0].text).toBe("call mom");
  });

  it("the ⋯ menu changes the color and deletes the note", async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify([{ id: "a", text: "hi", color: "butter", x: 40, y: 40 }]));
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Note 1 options" }));
    await userEvent.click(screen.getByRole("radio", { name: "mint" }));
    expect(saved()[0].color).toBe("mint");
    await userEvent.click(screen.getByRole("menuitem", { name: "delete note" }));
    expect(saved()).toEqual([]);
    expect(screen.queryByRole("group", { name: /Sticky note/ })).not.toBeInTheDocument();
  });

  it("clicking a note brings it to the front", async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify([
        { id: "a", text: "one", color: "butter", x: 40, y: 40 },
        { id: "b", text: "two", color: "sky", x: 60, y: 60 },
      ]),
    );
    render(<App />);
    await userEvent.click(screen.getByDisplayValue("one"));
    expect(saved().map((n: { id: string }) => n.id)).toEqual(["b", "a"]);
  });
});
