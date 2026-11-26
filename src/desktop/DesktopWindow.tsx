import Window from "@/components/Basic/Window";
import { useWindowManager } from "./WindowManager";
import { clampPosition, type Size } from "./windowsReducer";
import type { Widget } from "./widgets";

const TASKBAR_HEIGHT = 44;

/** Sizes saved before a widget grew (or by an older layout) are enlarged to its current minimum. */
const fitMin = (size: Size, min: { width: number; height: number }): Size => ({
  width: Math.max(size.width, min.width),
  ...(size.height !== undefined && { height: Math.max(size.height, min.height) }),
});

export default function DesktopWindow({ widget, floating }: { widget: Widget; floating: boolean }) {
  const { state, dispatch } = useWindowManager();
  const { id, title, width, minSize, defaultPosition, Component } = widget;
  const win = state.windows[id];
  const area = { width: window.innerWidth, height: window.innerHeight - TASKBAR_HEIGHT };

  return (
    <Window
      title={title}
      size={fitMin(win.size ?? { width }, minSize)}
      minSize={minSize}
      position={clampPosition(win.position ?? defaultPosition(area), area)}
      zIndex={10 + state.order.indexOf(id)}
      minimized={win.minimized}
      maximized={win.maximized}
      floating={floating}
      onFocus={() => dispatch({ type: "focus", id })}
      onMinimize={() => dispatch({ type: "minimize", id })}
      onToggleMaximize={() => dispatch({ type: "toggleMaximize", id })}
      onClose={() => dispatch({ type: "close", id })}
      onMove={(position) => dispatch({ type: "move", id, position })}
      onResize={(size) => dispatch({ type: "resize", id, size })}
    >
      <Component />
    </Window>
  );
}
