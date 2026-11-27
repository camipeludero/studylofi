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

/** A sticky note on the desktop; x/y = top-left in px. Later notes sit on top. */
export type Note = { id: string; text: string; color: NoteColor; x: number; y: number };

export const MAX_NOTE = 2000;
export const NOTE_SIZE = { width: 180, height: 170 };

const isColor = (v: unknown): v is NoteColor => NOTE_COLORS.includes(v as NoteColor);
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

/** Saved notes, dropping anything malformed. */
export function cleanNotes(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((n, i) =>
    n && typeof n.id === "string" && typeof n.text === "string"
      ? [
          {
            id: n.id,
            text: n.text.slice(0, MAX_NOTE),
            color: isColor(n.color) ? n.color : "butter",
            x: num(n.x, 40 + i * 24),
            y: num(n.y, 40 + i * 24),
          },
        ]
      : [],
  );
}

/** A new note on top, cascading from the top-left, in the next color round the palette. */
export function addNote(notes: Note[], id: string): Note[] {
  const n = notes.length;
  const color = NOTE_COLORS[n % NOTE_COLORS.length]!;
  return [...notes, { id, text: "", color, x: 40 + (n % 8) * 28, y: 40 + (n % 8) * 28 }];
}

const patch = (notes: Note[], id: string, p: Partial<Note>) => notes.map((n) => (n.id === id ? { ...n, ...p } : n));

export const editNote = (notes: Note[], id: string, text: string) => patch(notes, id, { text: text.slice(0, MAX_NOTE) });
export const recolorNote = (notes: Note[], id: string, color: NoteColor) => patch(notes, id, { color });
export const moveNote = (notes: Note[], id: string, x: number, y: number) =>
  patch(notes, id, { x: Math.round(x), y: Math.round(y) });
export const removeNote = (notes: Note[], id: string) => notes.filter((n) => n.id !== id);

/** Bring a note to the front (last = on top); unchanged if it already is. */
export function raiseNote(notes: Note[], id: string) {
  const note = notes.find((n) => n.id === id);
  if (!note || notes.at(-1)?.id === id) return notes;
  return [...notes.filter((n) => n.id !== id), note];
}

/** Keep a note on screen when the desktop is smaller than where it was left. */
export function clampNote(n: Note, area: { width: number; height: number }) {
  return {
    x: Math.max(0, Math.min(n.x, area.width - NOTE_SIZE.width)),
    y: Math.max(0, Math.min(n.y, area.height - NOTE_SIZE.height)),
  };
}
