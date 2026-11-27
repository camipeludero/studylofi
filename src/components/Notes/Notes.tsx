import { useLocalStorage } from "@/hooks/useLocalStorage";
import { WindowFooter } from "../Basic/Window";
import { addNote, cleanNotes, editNote, NOTE_COLORS, NOTES_KEY, PAPER, recolorNote, removeNote, type Note } from "./noteLogic";

const BTN = "bevel-btn border-2 border-primary bg-surface px-2 py-1 text-xs text-ink";

function NoteCard({ note, n, onText, onColor, onRemove }: {
  note: Note;
  n: number;
  onText: (text: string) => void;
  onColor: (color: Note["color"]) => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex flex-col border-2 border-border text-[#2b2b2b]" style={{ background: PAPER[note.color] }}>
      <textarea
        aria-label={`Note ${n}`}
        placeholder="write something…"
        className="min-h-24 flex-auto resize-none bg-transparent p-2 text-xs leading-relaxed placeholder:text-[#2b2b2b]/50 focus:outline-none"
        value={note.text}
        onChange={(e) => onText(e.target.value)}
      />
      <div className="flex items-center gap-1 px-2 pb-1.5" role="radiogroup" aria-label={`Note ${n} color`}>
        {NOTE_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={note.color === c}
            aria-label={c}
            title={c}
            onClick={() => onColor(c)}
            className={`size-3.5 border-2 border-[#2b2b2b] ${note.color === c ? "outline-2 outline-offset-1 outline-[#2b2b2b]" : ""}`}
            style={{ background: PAPER[c] }}
          />
        ))}
        <button type="button" aria-label={`Delete note ${n}`} title="delete" onClick={onRemove} className="ml-auto px-1 text-xs">
          ✕
        </button>
      </div>
    </li>
  );
}

/** notes.exe: quick sticky notes, saved (and synced) as you type. */
export default function Notes() {
  const [stored, setNotes] = useLocalStorage<Note[]>(NOTES_KEY, []);
  const notes = cleanNotes(stored);

  return (
    <>
      <div className="min-h-0 flex-auto overflow-y-auto p-3">
        {notes.length === 0 ? (
          <p className="py-6 text-center text-xs opacity-70">No notes yet. Add one for anything you don't want to forget.</p>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
            {notes.map((note, i) => (
              <NoteCard
                key={note.id}
                note={note}
                n={i + 1}
                onText={(text) => setNotes(editNote(notes, note.id, text))}
                onColor={(color) => setNotes(recolorNote(notes, note.id, color))}
                onRemove={() => setNotes(removeNote(notes, note.id))}
              />
            ))}
          </ul>
        )}
      </div>
      <WindowFooter>
        <span>{notes.length === 1 ? "1 note" : `${notes.length} notes`}</span>
        <button type="button" className={`${BTN} ml-auto`} onClick={() => setNotes(addNote(notes, crypto.randomUUID()))}>
          + new note
        </button>
      </WindowFooter>
    </>
  );
}
