import { useEffect, useRef, useState, type PointerEvent } from "react";
import refreshIcon from "@/assets/icons/refresh.svg";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import MaskIcon from "../../Basic/MaskIcon";
import { WindowFooter } from "../../Basic/Window";
import { isComplete, paintableCount, paintCell, remaining, sanitize, type Painted } from "./paint";
import { PATTERNS } from "./patterns";
import Thumbnail from "./Thumbnail";

export const PICTURE_KEY = "studylofi.paint.picture";
export const PAINT_PROGRESS_KEY = "studylofi.paint.progress";

const SMALL_BTN = "bevel-btn flex h-7 items-center justify-center border-2 border-primary bg-surface px-2 text-xs text-ink";

/** Readable text on a swatch */
const textOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 150 ? "#2b2b2b" : "#ffffff";
};

/** pixel_paint.exe: colour-by-number pixel art. Pick a colour, then click or drag over its numbers. */
export default function PixelPaint() {
  const [pictureId, setPictureId] = useLocalStorage<string>(PICTURE_KEY, PATTERNS[0]!.id);
  const [progress, setProgress] = useLocalStorage<Record<string, Painted>>(PAINT_PROGRESS_KEY, {});
  const pattern = PATTERNS.find((p) => p.id === pictureId) ?? PATTERNS[0]!;
  const painted = sanitize(pattern, progress[pattern.id]);
  const paintedSet = new Set(painted);
  const [code, setCode] = useState(1);
  const dragging = useRef(false);
  const done = isComplete(pattern, painted);
  const total = paintableCount(pattern);

  // stop drag-painting wherever the pointer is released
  useEffect(() => {
    const stop = () => (dragging.current = false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const paintAt = (index: number) =>
    setProgress((all) => {
      const current = sanitize(pattern, all[pattern.id]);
      const next = paintCell(pattern, current, index, code);
      return next === current ? all : { ...all, [pattern.id]: next };
    });

  const cellFromPoint = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-cell]");
    return el ? Number(el.dataset.cell) : null;
  };

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-auto p-3 text-ink">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 gap-1" role="radiogroup" aria-label="Picture">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={p.id === pattern.id}
                aria-label={p.label}
                title={p.label}
                className={`bevel-btn aspect-square max-w-9 min-w-0 flex-1 border-2 border-primary p-0.5 text-ink ${p.id === pattern.id ? "bg-highlight" : "bg-surface"}`}
                onClick={() => {
                  setPictureId(p.id);
                  setCode(1);
                }}
              >
                <Thumbnail pattern={p} saved={progress[p.id]} />
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`${SMALL_BTN} shrink-0`}
            aria-label="Clear picture"
            title="Start this picture over"
            onClick={() => setProgress((all) => ({ ...all, [pattern.id]: [] }))}
          >
            <MaskIcon src={refreshIcon} className="size-4" />
          </button>
        </div>

        <div
          role="group"
          aria-label={`${pattern.label} canvas`}
          className="sunken fit-board grid touch-none border-2 border-primary select-none"
          style={{
            gridTemplateColumns: `repeat(${pattern.width}, minmax(0, 1fr))`,
            // numbers shrink with the cells: bigger pictures have smaller ones
            fontSize: `clamp(0.4rem, ${42 / pattern.width}cqmin, 1rem)`,
            ["--reserve" as string]: "10rem",
            ["--ratio" as string]: pattern.width / pattern.height,
          }}
          onPointerDown={(e) => {
            const i = cellFromPoint(e);
            if (i === null) return;
            dragging.current = true;
            paintAt(i);
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return;
            const i = cellFromPoint(e);
            if (i !== null) paintAt(i);
          }}
        >
          {pattern.grid.map((c, i) => {
            if (c === 0) {
              // outside the picture: checkerboard, like a bead chart
              return <span key={i} aria-hidden="true" className={`aspect-square ${(i + Math.floor(i / pattern.width)) % 2 ? "bg-black/5" : ""}`} />;
            }
            const isPainted = paintedSet.has(i);
            const active = !isPainted && c === code;
            return (
              <button
                key={i}
                type="button"
                data-cell={i}
                aria-label={`cell ${i + 1}: colour ${c}${isPainted ? ", painted" : ""}`}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), paintAt(i))}
                className={`flex aspect-square min-w-0 items-center justify-center border border-primary/15 leading-none ${
                  isPainted ? "" : active ? "bg-highlight text-ink" : "bg-surface text-ink/50"
                }`}
                style={isPainted ? { background: pattern.palette[c - 1] } : undefined}
              >
                {isPainted ? "" : c}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Colours">
          {pattern.palette.map((color, idx) => {
            const n = idx + 1;
            const left = remaining(pattern, painted, n);
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={code === n}
                aria-label={`colour ${n}, ${left} left`}
                onClick={() => setCode(n)}
                className={`flex items-center gap-1 border-2 px-1.5 py-0.5 text-[0.625rem] tabular-nums ${
                  code === n ? "border-ink outline-2 outline-primary" : "border-primary/40"
                } ${left === 0 ? "opacity-50" : ""}`}
                style={{ background: color, color: textOn(color) }}
              >
                <span className="font-bold">{n}</span>
                <span>({left === 0 ? "✓" : left})</span>
              </button>
            );
          })}
        </div>
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {done
            ? `you finished the ${pattern.label}!`
            : `${Math.round((painted.length / total) * 100)}% · ${painted.length}/${total}`}
        </span>
      </WindowFooter>
    </>
  );
}
