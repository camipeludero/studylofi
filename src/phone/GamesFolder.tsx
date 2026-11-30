import { WIDGETS } from "@/desktop/widgets";
import type { WidgetId } from "@/desktop/windowsReducer";
import AppIcon from "./AppIcon";

/** The games, as icons. */
export default function GamesFolder({ onOpen }: { onOpen: (id: WidgetId) => void }) {
  return (
    <nav aria-label="Games" className="grid grid-cols-4 content-start gap-x-2 gap-y-4 overflow-y-auto p-4">
      {WIDGETS.filter((w) => w.menu === "games").map((w) => (
        <AppIcon key={w.id} label={w.label} icon={w.icon} onOpen={() => onOpen(w.id)} />
      ))}
    </nav>
  );
}
