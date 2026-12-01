import { useState, type ReactNode } from "react";
import Window from "@/components/Basic/Window";
import { beside, clampPosition, type Point, type Size } from "./windowsReducer";

const WIDTH = 300;
const MIN_SIZE = { width: 240, height: 140 };

type SettingsWindowProps = {
  /** the widget's window title, e.g. music.exe */
  title: string;
  /** the widget's window: the settings open next to it */
  anchor: { position: Point; width: number };
  area: { width: number; height: number };
  zIndex: number;
  hidden: boolean;
  floating: boolean;
  onFocus: () => void;
  onClose: () => void;
  children: ReactNode;
};

/** A widget's own settings, in a small window next to it. Follows the widget until it's dragged somewhere. */
export default function SettingsWindow({ title, anchor, area, zIndex, hidden, floating, onFocus, onClose, children }: SettingsWindowProps) {
  const [moved, setMoved] = useState<Point | null>(null);
  const [size, setSize] = useState<Size>({ width: WIDTH });

  return (
    <Window
      title={`${title} · settings`}
      size={size}
      minSize={MIN_SIZE}
      position={clampPosition(moved ?? beside(anchor.position, anchor.width, size.width, area), area)}
      zIndex={zIndex}
      minimized={hidden}
      maximized={false}
      floating={floating}
      onFocus={onFocus}
      onClose={onClose}
      onMove={setMoved}
      onResize={setSize}
    >
      <div className="flex min-h-0 flex-auto flex-col gap-3 overflow-y-auto p-4 text-sm text-ink">{children}</div>
    </Window>
  );
}
