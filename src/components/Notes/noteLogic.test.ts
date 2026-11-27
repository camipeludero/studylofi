import { describe, expect, it } from "vitest";
import { addNote, cleanNotes, editNote, MAX_NOTE, recolorNote, removeNote } from "./noteLogic";

describe("notes", () => {
  it("adds new notes first, cycling colors", () => {
    let n = addNote([], "a");
    n = addNote(n, "b");
    expect(n.map((x) => x.id)).toEqual(["b", "a"]);
    expect(n.map((x) => x.color)).toEqual(["peach", "butter"]);
  });

  it("edits, recolors and removes one note", () => {
    let n = addNote(addNote([], "a"), "b");
    n = editNote(n, "a", "buy milk");
    n = recolorNote(n, "a", "sky");
    expect(n.find((x) => x.id === "a")).toEqual({ id: "a", text: "buy milk", color: "sky" });
    expect(removeNote(n, "a").map((x) => x.id)).toEqual(["b"]);
  });

  it("caps note length", () => {
    expect(editNote(addNote([], "a"), "a", "x".repeat(MAX_NOTE + 5))[0]!.text).toHaveLength(MAX_NOTE);
  });

  it("drops malformed saved notes and fixes unknown colors", () => {
    expect(cleanNotes([{ id: "a", text: "hi", color: "neon" }, { id: 3 }, null, "x"])).toEqual([
      { id: "a", text: "hi", color: "butter" },
    ]);
    expect(cleanNotes("nope")).toEqual([]);
  });
});
