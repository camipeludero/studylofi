import { useState } from "react";
import Window from "@/components/Basic/Window";
import { APP_SETTINGS } from "@/components/Settings/sections";
import { AppSettingsContext } from "@/phone/phone.context";
import SettingsWindow from "./SettingsWindow";
import { useWindowManager } from "./WindowManager";
import { clampPosition, type Size } from "./windowsReducer";
import type { Widget } from "./widgets";

const TASKBAR_HEIGHT = 44;

/**
 * Stacking: windows by focus order (2 apart, so a window's settings sit right above it); a maximized
 * window above every other window and above the desktop pets (z 900), still under the taskbar (z 1000).
 */
const zIndexOf = (maximized: boolean, order: number) => (maximized ? 950 : 10) + order * 2;

/** Sizes saved before a widget grew (or by an older layout) are raised to its current minimum. */
const fitMin = (size: Size, min: { width: number; height: number }): Size => ({
  width: Math.max(size.width, min.width),
  ...(size.height !== undefined && { height: Math.max(size.height, min.height) }),
});

export default function DesktopWindow({ widget, floating }: { widget: Widget; floating: boolean }) {
  const { state, dispatch } = useWindowManager();
  const [showSettings, setShowSettings] = useState(false);
  const { id, title, width, minSize, defaultPosition, Component } = widget;
  const settings = APP_SETTINGS[id];
  const win = state.windows[id];
  const area = { width: window.innerWidth, height: window.innerHeight - TASKBAR_HEIGHT };
  const size = fitMin(win.size ?? { width }, minSize);
  const position = clampPosition(win.position ?? defaultPosition(area), area);
  const zIndex = zIndexOf(win.maximized, state.order.indexOf(id));
  const focus = () => dispatch({ type: "focus", id });

  return (
    <>
      <Window
        title={title}
        size={size}
        minSize={minSize}
        position={position}
        zIndex={zIndex}
        minimized={win.minimized}
        maximized={win.maximized}
        floating={floating}
        onFocus={focus}
        onSettings={settings ? () => setShowSettings((s) => !s) : undefined}
        settingsOpen={showSettings}
        onMinimize={() => dispatch({ type: "minimize", id })}
        onToggleMaximize={() => dispatch({ type: "toggleMaximize", id })}
        onClose={() => dispatch({ type: "close", id })}
        onMove={(p) => dispatch({ type: "move", id, position: p })}
        onResize={(s) => dispatch({ type: "resize", id, size: s })}
      >
        <AppSettingsContext value={settings ? () => setShowSettings(true) : null}>
          <Component />
        </AppSettingsContext>
      </Window>
      {settings && showSettings && (
        <SettingsWindow
          title={title}
          anchor={{ position, width: size.width }}
          area={area}
          zIndex={zIndex + 1}
          hidden={win.minimized}
          floating={floating}
          onFocus={focus}
          onClose={() => setShowSettings(false)}
        >
          {settings}
        </SettingsWindow>
      )}
    </>
  );
}
