import { useRef, useState } from "react";
import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { at, blank, copy, decode, ellipse, encode, fill, grow, line, rect, stamp, type Paper } from "./sketchLogic";

/** The drawing stays on this device (like your images). */
export const SKETCH_KEY = "studylofi.sketch";
export type Tool = "pencil" | "brush" | "eraser" | "fill" | "line" | "rect" | "ellipse" | "picker";
const UNDO_LIMIT = 15;
const SHAPES: Tool[] = ["line", "rect", "ellipse"];

/** Drawing state + tools. `version` bumps on every change so the canvas redraws. */
export function useSketch() {
  const [initial] = useState(() => decode(readStorage<unknown>(SKETCH_KEY, "")));
  const paper = useRef<Paper>(initial);
  const undo = useRef<Paper[]>([]);
  const redo = useRef<Paper[]>([]);
  const stroke = useRef<{ x: number; y: number; base: Paper; start: [number, number] } | null>(null);
  /** the part of the sheet the window shows */
  const [view, setViewState] = useState({ w: initial.w, h: initial.h });
  /** the whole sheet's size (bigger than the view after the window shrinks) */
  const [sheet, setSheet] = useState({ w: initial.w, h: initial.h });
  const replace = (next: Paper) => {
    paper.current = next;
    setSheet((s) => (s.w === next.w && s.h === next.h ? s : { w: next.w, h: next.h }));
  };
  const [version, setVersion] = useState(0);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState(1);
  const [size, setSize] = useState(2);
  const [lastTool, setLastTool] = useState<Tool>("pencil");
  const [history, setHistory] = useState({ undo: 0, redo: 0 });

  const counted = () => setHistory({ undo: undo.current.length, redo: redo.current.length });
  const bump = () => setVersion((v) => v + 1);
  const save = () => writeStorage(SKETCH_KEY, encode(paper.current));
  const snapshot = () => {
    undo.current = [...undo.current.slice(-(UNDO_LIMIT - 1)), copy(paper.current)];
    redo.current = [];
    counted();
  };
  const width = (t: Tool) => (t === "pencil" ? 1 : t === "eraser" ? Math.max(4, size * 2) : size);
  const paint = (t: Tool) => (t === "eraser" ? 0 : color);

  /** The window resized: the sheet grows to fill it (it never shrinks, so nothing is lost). */
  const setView = (w: number, h: number) => {
    if (w <= 0 || h <= 0) return;
    const grown = grow(paper.current, w, h);
    if (grown !== paper.current) {
      replace(grown);
      save();
    }
    setViewState((v) => (v.w === w && v.h === h ? v : { w, h }));
    bump();
  };

  const down = (x: number, y: number) => {
    if (tool === "picker") {
      setColor(at(paper.current, x, y));
      setTool(lastTool);
      return;
    }
    snapshot();
    if (tool === "fill") {
      fill(paper.current, x, y, color, view.w, view.h);
      save();
      return bump();
    }
    stroke.current = { x, y, base: copy(paper.current), start: [x, y] };
    if (!SHAPES.includes(tool)) stamp(paper.current, x, y, width(tool), paint(tool));
    bump();
  };

  const move = (x: number, y: number) => {
    const s = stroke.current;
    if (!s) return;
    if (SHAPES.includes(tool)) {
      // shapes preview from the picture as it was when the drag started
      paper.current = copy(s.base);
      const draw = tool === "line" ? line : tool === "rect" ? rect : ellipse;
      draw(paper.current, s.start[0], s.start[1], x, y, size, color);
    } else {
      line(paper.current, s.x, s.y, x, y, width(tool), paint(tool));
    }
    stroke.current = { ...s, x, y };
    bump();
  };

  const up = () => {
    if (!stroke.current) return;
    stroke.current = null;
    save();
  };

  const step = (from: { current: Paper[] }, to: { current: Paper[] }) => {
    const prev = from.current.at(-1);
    if (!prev) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, copy(paper.current)];
    replace(grow(prev, view.w, view.h));
    counted();
    save();
    bump();
  };

  return {
    paper,
    view,
    sheet,
    setView,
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
      replace(blank(paper.current.w, paper.current.h));
      save();
      bump();
    },
  };
}
