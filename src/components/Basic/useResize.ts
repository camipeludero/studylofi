import { useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { resizeBy, type ResizeEdge, type Size } from "@/desktop/windowsReducer";

type Options = {
  node: RefObject<HTMLElement | null>;
  size: Size | undefined;
  minSize: { width: number; height: number };
  onResize: (size: Size) => void;
};

/** Pointer-driven resizing. Shows the live size while dragging and commits once on release. */
export function useResize({ node, size, minSize, onResize }: Options) {
  const [live, setLive] = useState<Size | null>(null);
  const liveRef = useRef<Size | null>(null);

  const start = (edge: ResizeEdge) => (e: ReactPointerEvent) => {
    const el = node.current;
    const area = el?.parentElement?.getBoundingClientRect();
    if (!el || !area) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = el.getBoundingClientRect();
    const origin = { x: e.clientX, y: e.clientY };
    const from = { width: rect.width, height: rect.height, fixedHeight: size?.height };
    const max = { width: area.right - rect.left, height: area.bottom - rect.top };

    const onMove = (ev: PointerEvent) => {
      liveRef.current = resizeBy(from, { dx: ev.clientX - origin.x, dy: ev.clientY - origin.y }, edge, minSize, max);
      setLive(liveRef.current);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (liveRef.current) onResize(liveRef.current);
      liveRef.current = null;
      setLive(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return { size: live ?? size, start };
}
