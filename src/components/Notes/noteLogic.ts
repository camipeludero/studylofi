export const NOTES_KEY = "studylofi.notes";

export const NOTE_COLORS = ["butter", "peach", "mint", "sky", "lilac"] as const;
export type NoteColor = (typeof NOTE_COLORS)[number];

/** Paper colors (fixed so notes look like notes in every theme; text stays dark on them). */
export const PAPER: Record<NoteColor, string> = {
  butter: "#f7e9a0",
  peach: "#f6c6a8",
  mint: "#c4e6c1",
  sky: "#bcd9ef",
  lilac: "#d9c8ef",
};

export type Note = { id: string; text: string; color: NoteColor };

export const MAX_NOTE = 2000;

const isColor = (v: unknown): v is NoteColor => NOTE_COLORS.includes(v as NoteColor);

/** Saved notes, dropping anything malformed. */
export function cleanNotes(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((n) =>
    n && typeof n.id === "string" && typeof n.text === "string"
      ? [{ id: n.id, text: n.text.slice(0, MAX_NOTE), color: isColor(n.color) ? n.color : "butter" }]
      : [],
  );
}

/** New notes go first, in the next color round the palette. */
export function addNote(notes: Note[], id: string): Note[] {
  const color = NOTE_COLORS[notes.length % NOTE_COLORS.length]!;
  return [{ id, text: "", color }, ...notes];
}

export const editNote = (notes: Note[], id: string, text: string) =>
  notes.map((n) => (n.id === id ? { ...n, text: text.slice(0, MAX_NOTE) } : n));

export const recolorNote = (notes: Note[], id: string, color: NoteColor) =>
  notes.map((n) => (n.id === id ? { ...n, color } : n));

export const removeNote = (notes: Note[], id: string) => notes.filter((n) => n.id !== id);
