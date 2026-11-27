import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import brushIcon from "@/assets/icons/sketch/brush.svg";
import ellipseIcon from "@/assets/icons/sketch/ellipse.svg";
import eraserIcon from "@/assets/icons/sketch/eraser.svg";
import fillIcon from "@/assets/icons/sketch/fill.svg";
import lineIcon from "@/assets/icons/sketch/line.svg";
import pencilIcon from "@/assets/icons/sketch/pencil.svg";
import pickerIcon from "@/assets/icons/sketch/picker.svg";
import rectIcon from "@/assets/icons/sketch/rect.svg";
import redoIcon from "@/assets/icons/sketch/redo.svg";
import undoIcon from "@/assets/icons/sketch/undo.svg";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import { PALETTE } from "./sketchLogic";
import { useSketch, type Tool } from "./useSketch";

const TOOLS: { id: Tool; label: string; icon: string }[] = [
  { id: "pencil", label: "pencil", icon: pencilIcon },
  { id: "brush", label: "brush", icon: brushIcon },
  { id: "eraser", label: "eraser", icon: eraserIcon },
  { id: "fill", label: "fill", icon: fillIcon },
  { id: "line", label: "line", icon: lineIcon },
  { id: "rect", label: "rectangle", icon: rectIcon },
  { id: "ellipse", label: "ellipse", icon: ellipseIcon },
  { id: "picker", label: "pick a color", icon: pickerIcon },
];
const SIZES = [1, 2, 4, 8];
/** screen px per drawing px */
const ZOOM = 2;
const BTN = "bevel-btn grid size-8 place-items-center border-2 border-primary text-ink disabled:opacity-30";
const RGBA = PALETTE.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

/** sketch.exe: free-hand pixel drawing with a classic paint-program layout. */
export default function Sketch() {
  const s = useSketch();
  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const { setView } = s;
  // the visible part of the sheet, never bigger than the sheet itself (it stops growing at its max)
  const vw = Math.min(s.view.w, s.sheet.w);
  const vh = Math.min(s.view.h, s.sheet.h);

  // the paper fills the drawing area, at ZOOM screen px per drawing px
  useEffect(() => {
    const el = area.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setView(Math.floor(e!.contentRect.width / ZOOM), Math.floor(e!.contentRect.height / ZOOM)));
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // redraw the visible part of the sheet
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const p = s.paper.current;
    const img = ctx.createImageData(vw, vh);
    for (let y = 0; y < vh; y++)
      for (let x = 0; x < vw; x++) {
        const [r, g, b] = RGBA[p.px[y * p.w + x]!] ?? RGBA[0]!;
        img.data.set([r!, g!, b!, 255], (y * vw + x) * 4);
      }
    ctx.putImageData(img, 0, 0);
  }, [s.version, s.paper, vw, vh]);

  const cell = (e: PointerEvent): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / ZOOM);
    const y = Math.floor((e.clientY - r.top) / ZOOM);
    return [Math.max(0, Math.min(vw - 1, x)), Math.max(0, Math.min(vh - 1, y))];
  };

  const savePng = () =>
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "sketch.png";
      a.click();
      URL.revokeObjectURL(a.href);
    });

  const onKeyDown = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key === "z" && e.shiftKey) s.redo();
    else if (key === "z") s.undo();
    else if (key === "y") s.redo();
    else return;
    e.preventDefault();
  };

  const toolLabel = TOOLS.find((t) => t.id === s.tool)!.label;

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 p-2 text-ink" onKeyDown={onKeyDown}>
        <div className="flex min-h-0 flex-auto gap-2">
          <div className="grid shrink-0 grid-cols-2 content-start gap-1" role="radiogroup" aria-label="Tools">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={s.tool === t.id}
                aria-label={t.label}
                title={t.label}
                className={`${BTN} ${s.tool === t.id ? "bg-highlight" : "bg-surface"}`}
                onClick={() => s.setTool(t.id)}
              >
                <MaskIcon src={t.icon} className="size-4" />
              </button>
            ))}
          </div>
          {/* the canvas is positioned, so the area's size comes from the window, not from the drawing */}
          <div ref={area} className="sunken relative min-h-56 min-w-0 flex-auto overflow-hidden border-2 border-primary bg-white">
            <canvas
              ref={canvas}
              width={vw}
              height={vh}
              style={{ width: vw * ZOOM, height: vh * ZOOM }}
              role="img"
              aria-label={`Drawing canvas, ${toolLabel}`}
              className="absolute top-0 left-0 block cursor-crosshair touch-none [image-rendering:pixelated]"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                s.down(...cell(e));
              }}
              onPointerMove={(e) => s.move(...cell(e))}
              onPointerUp={s.up}
              onPointerCancel={s.up}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <div className="flex gap-1" role="radiogroup" aria-label="Brush size">
            {SIZES.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={s.size === n}
                aria-label={`size ${n}`}
                className={`${BTN} ${s.size === n ? "bg-highlight" : "bg-surface"}`}
                onClick={() => s.setSize(n)}
              >
                <span className="bg-current" style={{ width: 2 + n * 1.5, height: 2 + n * 1.5 }} />
              </button>
            ))}
          </div>
          <span className="flex-1" />
          <button
            type="button"
            aria-label="Undo"
            title="undo (ctrl+z)"
            className={`${BTN} bg-surface`}
            disabled={!s.canUndo}
            onClick={s.undo}
          >
            <MaskIcon src={undoIcon} className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Redo"
            title="redo (ctrl+shift+z)"
            className={`${BTN} bg-surface`}
            disabled={!s.canRedo}
            onClick={s.redo}
          >
            <MaskIcon src={redoIcon} className="size-4" />
          </button>
          <button
            type="button"
            className="bevel-btn h-8 border-2 border-primary bg-surface px-2 text-xs"
            onClick={s.clear}
          >
            clear
          </button>
          <button
            type="button"
            className="bevel-btn h-8 border-2 border-primary bg-surface px-2 text-xs"
            onClick={savePng}
          >
            save png
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span
            aria-label="Current color"
            className="size-7 shrink-0 border-2 border-primary"
            style={{ background: PALETTE[s.color] }}
          />
          {/* fixed-size swatches: they don't grow with the window */}
          <div className="grid grid-cols-[repeat(12,1.25rem)] gap-0.5" role="radiogroup" aria-label="Colors">
            {PALETTE.map((hex, i) => (
              <button
                key={hex}
                type="button"
                role="radio"
                aria-checked={s.color === i}
                aria-label={`color ${hex}`}
                className={`size-5 border-2 ${s.color === i ? "border-primary outline-2 outline-offset-1 outline-primary" : "border-primary/40"}`}
                style={{ background: hex }}
                onClick={() => s.setColor(i)}
              />
            ))}
          </div>
        </div>
      </div>
      <WindowFooter>
        <span>
          {toolLabel} · size {s.size}
        </span>
      </WindowFooter>
    </>
  );
}
