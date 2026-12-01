import Draggable from "react-draggable";
import { useRef, type ReactNode } from "react";
import CustomIcon from "./CustomIcon";
import { useResize } from "./useResize";
import type { Point, ResizeEdge, Size } from "@/desktop/windowsReducer";

export const BAR = "flex h-8 shrink-0 items-center justify-between bg-bar px-[0.8125rem] text-sm text-on-bar";
const HEADER_BTN =
  "win-btn ml-[2px] inline-flex size-[22px] items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5";
const HEADER_ICON = "var(--color-border)";
const HANDLES: Record<ResizeEdge, string> = {
  e: "top-0 right-0 h-full w-2 cursor-ew-resize",
  s: "bottom-0 left-0 h-2 w-full cursor-ns-resize",
  se: "right-0 bottom-0 size-4 cursor-nwse-resize",
};

/** Windows always fit their content; a dragged height is a cap (content shrinks/scrolls past it). */
const sizeStyle = ({ width, height }: Size) => ({
  width,
  maxHeight: height === undefined ? undefined : `min(${height}px, 100%)`,
});

type WindowProps = {
  title: string;
  children: ReactNode;
  size?: Size;
  minSize: { width: number; height: number };
  position: Point;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  /** false on small screens: windows stack instead of floating */
  floating: boolean;
  onFocus: () => void;
  /** shows ⚙ in the title bar (the widget has its own settings) */
  onSettings?: () => void;
  settingsOpen?: boolean;
  /** left out for helper windows (a widget's settings): no minimize / maximize buttons */
  onMinimize?: () => void;
  onToggleMaximize?: () => void;
  onClose: () => void;
  onMove: (position: Point) => void;
  onResize: (size: Size) => void;
};

export default function Window({
  title,
  children,
  size: savedSize,
  minSize,
  position,
  zIndex,
  minimized,
  maximized,
  floating,
  onFocus,
  onSettings,
  settingsOpen,
  onMinimize,
  onToggleMaximize,
  onClose,
  onMove,
  onResize,
}: WindowProps) {
  // nodeRef avoids react-draggable's findDOMNode fallback, removed in React 19
  const nodeRef = useRef<HTMLElement>(null);
  const { size, start } = useResize({ node: nodeRef, size: savedSize, minSize, onResize });
  const free = floating && !maximized;
  const layout = !floating
    ? "relative w-full shrink-0"
    : maximized
      ? "absolute inset-0"
      : "absolute top-0 left-0 max-h-full";

  return (
    <Draggable
      handle=".window-header"
      cancel="button"
      nodeRef={nodeRef}
      bounds="parent"
      disabled={!free}
      position={free ? position : { x: 0, y: 0 }}
      onStop={(_, d) => onMove({ x: d.x, y: d.y })}
    >
      <section
        ref={nodeRef}
        hidden={minimized}
        onPointerDown={onFocus}
        style={{ zIndex, ...(free && size && sizeStyle(size)) }}
        className={`win flex flex-col overflow-hidden rounded-[10px] border-3 border-border bg-surface text-primary ${layout}`}
        aria-label={title}
      >
        <div
          className={`window-header win-header ${free ? "cursor-grab" : ""} ${BAR}`}
          onDoubleClick={floating ? onToggleMaximize : undefined}
        >
          <p className="truncate">{title}</p>
          <div className="flex shrink-0">
            {onSettings && (
              <button
                type="button"
                className={HEADER_BTN}
                aria-label={`${title} settings`}
                aria-pressed={settingsOpen}
                onClick={onSettings}
              >
                <CustomIcon name="gear" color={HEADER_ICON} />
              </button>
            )}
            {onMinimize && (
              <button type="button" className={HEADER_BTN} aria-label={`Minimize ${title}`} onClick={onMinimize}>
                <CustomIcon name="min" color={HEADER_ICON} />
              </button>
            )}
            {floating && onToggleMaximize && (
              <button
                type="button"
                className={HEADER_BTN}
                aria-label={`${maximized ? "Restore" : "Maximize"} ${title}`}
                onClick={onToggleMaximize}
              >
                <CustomIcon name="max" color={HEADER_ICON} />
              </button>
            )}
            <button type="button" className={HEADER_BTN} aria-label={`Close ${title}`} onClick={onClose}>
              <CustomIcon name="close" color={HEADER_ICON} />
            </button>
          </div>
        </div>
        {/* container: widgets scale with the window (cqmin units). Maximized windows have a height, so they're a
            size container and content scales to fit both ways; floating windows size to their content (inline-size).
            overflow-hidden: widgets scroll their own content (a scrolling body + cq sizing can loop into a stray scrollbar) */}
        <div
          className={`${maximized ? "[container-type:size]" : "@container"} flex min-h-0 flex-1 flex-col overflow-hidden`}
        >
          {children}
        </div>
        {free &&
          (Object.keys(HANDLES) as ResizeEdge[]).map((edge) => (
            <div
              key={edge}
              data-resize={edge}
              aria-hidden="true"
              onPointerDown={start(edge)}
              className={`absolute z-10 touch-none ${HANDLES[edge]}`}
            />
          ))}
      </section>
    </Draggable>
  );
}

export function WindowFooter({ children }: { children?: ReactNode }) {
  return <div className={`win-footer mt-auto lowercase ${BAR}`}>{children}</div>;
}
