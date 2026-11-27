import { useRef, useState } from "react";
import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { blank, decode, ellipse, encode, fill, line, rect, stamp, W, type Pixels } from "./sketchLogic";

/** The drawing stays on this device (like your images). */
export const SKETCH_KEY = "studylofi.sketch";
export type Tool = "pencil" | "brush" | "eraser" | "fill" | "line" | "rect" | "ellipse" | "picker";
const UNDO_LIMIT = 30;
const SHAPES: Tool[] = ["line", "rect", "ellipse"];

/** Drawing state + tools. `version` bumps on every change so the canvas redraws. */
export function useSketch() {
  const px = useRef<Pixels>(decode(readStorage<unknown>(SKETCH_KEY, "")));
  const undo = useRef<Pixels[]>([]);
  const redo = useRef<Pixels[]>([]);
  const stroke = useRef<{ x: number; y: number; base: Pixels; start: [number, number] } | null>(null);
  const [version, setVersion] = useState(0);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState(1);
  const [size, setSize] = useState(2);
  const [lastTool, setLastTool] = useState<Tool>("pencil");
  const [history, setHistory] = useState({ undo: 0, redo: 0 });
  const counted = () => setHistory({ undo: undo.current.length, redo: redo.current.length });

  const bump = () => setVersion((v) => v + 1);
  const save = () => writeStorage(SKETCH_KEY, encode(px.current));
  const snapshot = () => {
    undo.current = [...undo.current.slice(-(UNDO_LIMIT - 1)), px.current.slice()];
    redo.current = [];
    counted();
  };
  const width = (t: Tool) => (t === "pencil" ? 1 : t === "eraser" ? Math.max(4, size * 2) : size);
  const paint = (t: Tool) => (t === "eraser" ? 0 : color);

  const down = (x: number, y: number) => {
    if (tool === "picker") {
      setColor(px.current[y * W + x] ?? 1);
      setTool(lastTool);
      return;
    }
    snapshot();
    if (tool === "fill") {
      fill(px.current, x, y, color);
      save();
      return bump();
    }
    stroke.current = { x, y, base: px.current.slice(), start: [x, y] };
    if (!SHAPES.includes(tool)) stamp(px.current, x, y, width(tool), paint(tool));
    bump();
  };

  const move = (x: number, y: number) => {
    const s = stroke.current;
    if (!s) return;
    if (SHAPES.includes(tool)) {
      // shapes preview from the picture as it was when the drag started
      px.current = s.base.slice();
      const draw = tool === "line" ? line : tool === "rect" ? rect : ellipse;
      draw(px.current, s.start[0], s.start[1], x, y, size, color);
    } else {
      line(px.current, s.x, s.y, x, y, width(tool), paint(tool));
    }
    stroke.current = { ...s, x, y };
    bump();
  };

  const up = () => {
    if (!stroke.current) return;
    stroke.current = null;
    save();
  };

  const step = (from: { current: Pixels[] }, to: { current: Pixels[] }) => {
    const prev = from.current.at(-1);
    if (!prev) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, px.current.slice()];
    px.current = prev;
    counted();
    save();
    bump();
  };

  return {
    pixels: px,
    version,
    tool,
    setTool: (t: Tool) => {
      if (t !== "picker") setLastTool(t);
      setTool(t);
    },
    color,
    setColor,
    size,
    setSize,
    down,
    move,
    up,
    canUndo: history.undo > 0,
    canRedo: history.redo > 0,
    undo: () => step(undo, redo),
    redo: () => step(redo, undo),
    clear: () => {
      snapshot();
      px.current = blank();
      save();
      bump();
    },
  };
}
