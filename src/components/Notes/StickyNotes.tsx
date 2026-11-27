import { useEffect, useRef, useState } from "react";
import Draggable from "react-draggable";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  clampNote,
  cleanNotes,
  editNote,
  moveNote,
  NOTE_COLORS,
  NOTE_SIZE,
  NOTES_KEY,
  PAPER,
  raiseNote,
  recolorNote,
  removeNote,
  type Note,
} from "./noteLogic";

const TASKBAR_HEIGHT = 44;
const INK = "#2b2b2b";

type NoteProps = {
  note: Note;
  n: number;
  z: number;
  floating: boolean;
  onChange: (fn: (notes: Note[]) => Note[]) => void;
};

/** The ⋯ menu: paper color and delete. */
function NoteMenu({ note, n, onChange, onClose }: Omit<NoteProps, "z" | "floating"> & { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => !ref.current?.parentElement?.contains(e.target as Node) && onClose();
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [onClose]);
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={`Note ${n} options`}
      className="absolute top-6 right-1 z-10 flex flex-col gap-2 border-2 bg-[#fffdf5] p-2 text-xs"
      style={{ borderColor: INK, color: INK }}
    >
      <div className="flex gap-1" role="radiogroup" aria-label={`Note ${n} color`}>
        {NOTE_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={note.color === c}
            aria-label={c}
            title={c}
            onClick={() => onChange((all) => recolorNote(all, note.id, c))}
            className={`size-4 border-2 ${note.color === c ? "outline-2 outline-offset-1" : ""}`}
            style={{ background: PAPER[c], borderColor: INK, outlineColor: INK }}
          />
        ))}
      </div>
      <button
        type="button"
        role="menuitem"
        className="text-left underline underline-offset-2"
        onClick={() => onChange((all) => removeNote(all, note.id))}
      >
        delete note
      </button>
    </div>
  );
}

function StickyNote({ note, n, z, floating, onChange }: NoteProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const area = { width: window.innerWidth, height: window.innerHeight - TASKBAR_HEIGHT };
  const raise = () => onChange((all) => raiseNote(all, note.id));

  return (
    <Draggable
      handle=".note-grip"
      cancel="button"
      nodeRef={ref}
      bounds="parent"
      disabled={!floating}
      position={floating ? clampNote(note, area) : { x: 0, y: 0 }}
      onStop={(_, d) => onChange((all) => moveNote(all, note.id, d.x, d.y))}
    >
      <div
        ref={ref}
        role="group"
        aria-label={`Sticky note ${n}`}
        onPointerDown={raise}
        className={`flex flex-col border-2 shadow-[3px_3px_0_rgb(0_0_0/0.25)] ${floating ? "absolute top-0 left-0" : "relative w-full"}`}
        style={{
          zIndex: z,
          background: PAPER[note.color],
          borderColor: INK,
          color: INK,
          ...(floating ? NOTE_SIZE : { height: NOTE_SIZE.height }),
        }}
      >
        <div
          className={`note-grip flex h-6 shrink-0 items-center justify-end px-1 ${floating ? "cursor-grab" : ""}`}
          style={{ background: "rgb(0 0 0 / 0.07)" }}
        >
          <button
            type="button"
            aria-label={`Note ${n} options`}
            aria-haspopup="menu"
            aria-expanded={menu}
            title="options"
            className="px-1 leading-none font-bold"
            onClick={() => setMenu((m) => !m)}
          >
            ⋯
          </button>
        </div>
        {menu && <NoteMenu note={note} n={n} onChange={onChange} onClose={() => setMenu(false)} />}
        <textarea
          aria-label={`Note ${n}`}
          placeholder="write something…"
          className="min-h-0 flex-auto resize-none bg-transparent p-2 text-xs leading-relaxed placeholder:opacity-50 focus:outline-none"
          value={note.text}
          onChange={(e) => onChange((all) => editNote(all, note.id, e.target.value))}
        />
      </div>
    </Draggable>
  );
}

/** Sticky notes on the desktop, under the windows. Add one from Start > Widgets > Sticky Note. */
export default function StickyNotes({ floating }: { floating: boolean }) {
  const [stored, setNotes] = useLocalStorage<Note[]>(NOTES_KEY, []);
  const notes = cleanNotes(stored);
  const onChange = (fn: (notes: Note[]) => Note[]) => setNotes((prev) => fn(cleanNotes(prev)));
  // stable DOM order (so dragging never reorders nodes); stacking comes from the array order
  const byId = [...notes].sort((a, b) => a.id.localeCompare(b.id));
  return byId.map((note) => {
    const i = notes.indexOf(note);
    return <StickyNote key={note.id} note={note} n={i + 1} z={1 + i} floating={floating} onChange={onChange} />;
  });
}
