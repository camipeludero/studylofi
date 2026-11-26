import Draggable from "react-draggable";
import { useRef, type ReactNode } from "react";
import CustomIcon from "./CustomIcon";
import type { Point } from "@/desktop/windowsReducer";

export const BAR = "flex h-8 shrink-0 items-center justify-between bg-lilac px-[1.125rem] text-[.8rem] text-white";
const HEADER_BTN =
  "ml-[3px] inline-flex size-6 items-center justify-center rounded-[2px] border-2 border-border bg-[ButtonFace] p-0.5";

type WindowProps = {
  title: string;
  children: ReactNode;
  width?: number;
  position: Point;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  /** false on small screens: windows stack instead of floating */
  floating: boolean;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onMove: (position: Point) => void;
};

export default function Window({
  title,
  children,
  width,
  position,
  zIndex,
  minimized,
  maximized,
  floating,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onMove,
}: WindowProps) {
  // nodeRef avoids react-draggable's findDOMNode fallback, removed in React 19
  const nodeRef = useRef<HTMLElement>(null);
  const free = floating && !maximized;
  const layout = !floating ? "relative w-full shrink-0" : maximized ? "absolute inset-0" : "absolute top-0 left-0";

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
        style={{ zIndex, width: free ? width : undefined }}
        className={`flex flex-col overflow-hidden rounded-[10px] border-3 border-border bg-white text-primary ${layout}`}
        aria-label={title}
      >
        <div className={`window-header uppercase ${free ? "cursor-grab" : ""} ${BAR}`}>
          <p className="truncate">{title}</p>
          <div className="flex shrink-0">
            <button type="button" className={HEADER_BTN} aria-label={`Minimize ${title}`} onClick={onMinimize}>
              <CustomIcon name="min" />
            </button>
            {floating && (
              <button
                type="button"
                className={HEADER_BTN}
                aria-label={`${maximized ? "Restore" : "Maximize"} ${title}`}
                onClick={onToggleMaximize}
              >
                <CustomIcon name="max" />
              </button>
            )}
            <button type="button" className={HEADER_BTN} aria-label={`Close ${title}`} onClick={onClose}>
              <CustomIcon name="close" />
            </button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-auto">{children}</div>
      </section>
    </Draggable>
  );
}

export function WindowFooter({ children }: { children?: ReactNode }) {
  return <div className={`mt-auto lowercase ${BAR}`}>{children}</div>;
}
