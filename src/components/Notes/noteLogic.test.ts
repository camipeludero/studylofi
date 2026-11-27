import { describe, expect, it } from "vitest";
import { addNote, clampNote, cleanNotes, editNote, MAX_NOTE, moveNote, raiseNote, recolorNote, removeNote } from "./noteLogic";

describe("sticky notes", () => {
  it("adds new notes on top, cascading, cycling colors", () => {
    const n = addNote(addNote([], "a"), "b");
    expect(n.map((x) => x.id)).toEqual(["a", "b"]);
    expect(n.map((x) => x.color)).toEqual(["butter", "peach"]);
    expect(n[1]!.x).toBeGreaterThan(n[0]!.x);
  });

  it("edits, recolors, moves and removes one note", () => {
    let n = addNote(addNote([], "a"), "b");
    n = editNote(n, "a", "buy milk");
    n = recolorNote(n, "a", "sky");
    n = moveNote(n, "a", 300.4, 120.6);
    expect(n.find((x) => x.id === "a")).toMatchObject({ text: "buy milk", color: "sky", x: 300, y: 121 });
    expect(removeNote(n, "a").map((x) => x.id)).toEqual(["b"]);
  });

  it("raises a note to the front only when needed", () => {
    const n = addNote(addNote([], "a"), "b");
    expect(raiseNote(n, "a").map((x) => x.id)).toEqual(["b", "a"]);
    expect(raiseNote(n, "b")).toBe(n);
  });

  it("caps note length", () => {
    expect(editNote(addNote([], "a"), "a", "x".repeat(MAX_NOTE + 5))[0]!.text).toHaveLength(MAX_NOTE);
  });

  it("keeps notes on a smaller screen", () => {
    const [note] = moveNote(addNote([], "a"), "a", 1500, 900);
    expect(clampNote(note!, { width: 800, height: 600 })).toEqual({ x: 620, y: 430 });
  });

  it("drops malformed saved notes and fills in missing fields", () => {
    expect(cleanNotes([{ id: "a", text: "hi", color: "neon" }, { id: 3 }, null, "x"])).toEqual([
      { id: "a", text: "hi", color: "butter", x: 40, y: 40 },
    ]);
    expect(cleanNotes("nope")).toEqual([]);
  });
});
