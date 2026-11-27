import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { addNote, cleanNotes, NOTES_KEY } from "./noteLogic";

/** Start > Widgets > Sticky Note: a fresh note on the desktop. */
export function newNote() {
  writeStorage(NOTES_KEY, addNote(cleanNotes(readStorage<unknown>(NOTES_KEY, [])), crypto.randomUUID()));
}
